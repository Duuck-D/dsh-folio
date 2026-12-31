import type { IncomingMessage, ServerResponse } from 'node:http'
// PeerScope is passed by the authenticated DSH host, never by the JSON envelope.
export interface Peer {
  readonly principal: { readonly kind: string }
  readonly signal: AbortSignal
}
export function ownerPeer(peer?: Peer): peer is Peer {
  return peer?.principal?.kind === 'owner' && peer.signal instanceof AbortSignal && !peer.signal.aborted
}

type Types = Readonly<Record<string, string>>
export type WebRoute = {
  kind: 'prefix'
  path: string
  auth: 'required'
  handler(req: IncomingMessage, res: ServerResponse, peer?: Peer): Promise<void>
}
export type Dispatch = (
  key: string,
  payload: unknown,
  transport?: AbortSignal,
  peer?: Peer,
  bodyBytes?: number,
) => Promise<unknown>
import { promises as fs } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import path from 'node:path'
import { validFilename } from './files.ts'

export const fontTypes: Types = {
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttc': 'font/collection',
}
export const vendorTypes: Types = {
  ...fontTypes,
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

// Only expose regular files below an explicitly configured root, even across symlinks.
function validPath(rel: string) {
  return (
    rel &&
    !/[\\:\0]/.test(rel) &&
    rel.split('/').every(part => part && part !== '.' && part !== '..' && validFilename(part))
  )
}

export async function findAsset(roots: string[], rel: string) {
  if (!validPath(rel)) return null
  for (const root of roots) {
    if (!root) continue
    try {
      const base = await fs.realpath(root)
      const file = await fs.realpath(path.join(base, rel))
      // A junction can lead to a different drive or a case-sensitive sibling.
      // Compare canonical names before Windows path.relative folds their case.
      const prefix = path.join(base, path.sep)
      if (!file.startsWith(prefix)) continue
      const relative = file.slice(prefix.length)
      if (path.extname(file).toLowerCase() !== path.extname(rel).toLowerCase()) continue
      const stat = await fs.stat(file)
      if (stat.isFile()) return { file, stat, root, relative }
    } catch {
      /* a configured font root can be offline */
    }
  }
  return null
}

export function assetRoute(prefix: string, getRoots: () => string[], types: Types, bundled?: string): WebRoute {
  return {
    kind: 'prefix',
    auth: 'required',
    path: prefix,
    async handler(req, res, peer) {
      const fail = (code: number) => {
        res.writeHead(code, { 'Cache-Control': 'no-store' })
        res.end()
      }
      if (!ownerPeer(peer)) return fail(403)
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD')
        return fail(405)
      }
      const pathname = (req.url || '').split('?')[0]
      if (!pathname.startsWith(prefix + '/')) return fail(404)
      let rel
      try {
        rel = decodeURIComponent(pathname.slice(prefix.length + 1))
      } catch {
        return fail(400)
      }
      if (!validPath(rel)) return fail(403)
      const type = types[path.extname(rel).toLowerCase()]
      if (!type) return fail(404)
      const asset = await findAsset(getRoots(), rel)
      if (!asset) return fail(404)
      // Recheck access after an asynchronous lookup and before sending bytes.
      if (!getRoots().includes(asset.root) || !ownerPeer(peer)) return fail(403)
      const { stat, file } = asset
      const privateFont = !!bundled && asset.root !== bundled
      if (privateFont && stat.nlink !== 1) return fail(403)
      const etag = 'W/"' + stat.ino + '-' + stat.size + '-' + stat.mtimeMs + '"'
      const headers = {
        // A personal directory can override the name of a bundled font.
        // Tell the exporter which bytes can be embedded. Never expose a path.
        ...(asset.root === bundled && asset.relative === rel.split('/').join(path.sep)
          ? { 'X-Folio-Bundled': '1' }
          : {}),
        'Content-Type': type,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': privateFont ? 'private, no-store' : 'private, no-cache',
        ...(!privateFont ? { ETag: etag } : {}),
      }
      const tags = (req.headers['if-none-match'] || '').split(/\s*,\s*/)
      if (!privateFont && (tags.includes(etag) || tags.includes('*'))) {
        res.writeHead(304, headers)
        res.end()
        return
      }
      if (req.method === 'HEAD') {
        res.writeHead(200, { ...headers, 'Content-Length': stat.size })
        res.end()
        return
      }
      try {
        const handle = await fs.open(file, 'r')
        res.writeHead(200, { ...headers, 'Content-Length': stat.size })
        await pipeline(handle.createReadStream(), res, { signal: peer.signal })
      } catch {
        if (!res.headersSent) fail(404)
        else if (!res.destroyed) res.destroy()
      }
    },
  }
}

// Only a commit can carry an expanded backup. A 64 MiB JSON archive can
// produce two writes per work plus metadata and the DSH request envelope.
export function requestLimit(method: string) {
  return method === 'vault-commit' ? 80 * 1024 * 1024 : 256 * 1024
}

function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin
  if (req.headers['sec-fetch-site'] === 'cross-site' || origin === 'null') return false
  if (!origin) return true
  try {
    const url = new URL(origin)
    return ['http:', 'https:'].includes(url.protocol) && url.host === req.headers.host
  } catch {
    return false
  }
}

// DSH's web transport sends a client-request envelope to <channel>/<method>.
export function rpcRoute(channel: string, dispatch: Dispatch): WebRoute {
  return {
    kind: 'prefix',
    auth: 'required',
    path: channel,
    async handler(req, res, peer) {
      const finish = (code: number, data: unknown = '') => {
        if (res.destroyed || res.writableEnded) return
        const body = data ? JSON.stringify(data) : ''
        res.writeHead(code, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(body),
          'Cache-Control': 'no-store',
        })
        res.end(body)
      }
      if (!ownerPeer(peer)) return finish(403)
      if (req.method !== 'POST') return finish(405)
      if (!sameOrigin(req)) return finish(403)
      if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return finish(415)
      const route = (req.url || '').split('?')[0]
      const commit = route === channel + '/vault-commit'
      const bodyLimit = requestLimit(commit ? 'vault-commit' : '')
      if (Number(req.headers['content-length']) > bodyLimit) {
        req.resume()
        return finish(413)
      }
      let size = 0
      const chunks = []
      let msg
      try {
        for await (const chunk of req.iterator({ destroyOnReturn: false })) {
          const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
          size += bytes.length
          if (!ownerPeer(peer)) {
            req.resume()
            return finish(403)
          }
          if (size > bodyLimit) {
            req.resume()
            return finish(413)
          }
          chunks.push(bytes)
        }
        msg = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      } catch {
        return finish(400)
      }
      if (
        msg?.type !== 'client-request' ||
        typeof msg.rpcId !== 'string' ||
        !msg.rpcId ||
        msg.rpcId.length > 512 ||
        typeof msg.method !== 'string' ||
        !/^[a-z][a-z-]*$/.test(msg.method)
      )
        return finish(400)
      if (route !== channel && route !== channel + '/' + msg.method) return finish(400)
      // A fully read IncomingMessage also closes normally. Only response
      // closure while dispatch is pending means the caller disconnected.
      if (res.destroyed || res.writableEnded) return
      const transport = new AbortController()
      const disconnect = () => transport.abort()
      res.once('close', disconnect)
      try {
        const result = await dispatch(msg.method, msg.payload, transport.signal, peer, size)
        finish(200, { type: 'server-response', rpcId: msg.rpcId, result })
      } catch {
        finish(500)
      } finally {
        res.off('close', disconnect)
      }
    },
  }
}
