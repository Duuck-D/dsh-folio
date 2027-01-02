// 静态服务器：按真实 URL 形态把插件目录喂给浏览器（/plugin、/dsh-folio/vendor、/dsh-folio/fonts）。
// 附一个 /__delay 控制端点：用来模拟「VCPColorEngine.js 晚到」的时序（场景 B）。
import http from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PLUGIN = path.resolve(HERE, '../..')
const PORT = Number(process.env.PORT || 7699)

const TYPES = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

const ROUTES = [
  ['/plugin/', PLUGIN],
  ['/dsh-folio/vendor/', path.join(PLUGIN, 'assets/vendor')],
  ['/dsh-folio/fonts/', path.join(PLUGIN, 'assets/fonts')],
  ['/nx/', path.join(HERE, 'node_modules')],
  ['/h/', HERE],
]

function resolveFile(urlPath) {
  let p
  try { p = decodeURIComponent(urlPath) } catch { return null }
  if (p.includes('\0') || p.includes('\\') || p.split('/').includes('..')) return null
  for (const [prefix, root] of ROUTES) {
    if (p.startsWith(prefix)) return path.join(root, p.slice(prefix.length))
  }
  return null
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Each browser owns its failure injection, cache delays and server. Keep the
// original single-fixture API for tests that never run concurrent browsers.
export function createFixture() {
  /** 当前生效的「配色引擎延迟」（ms），由 /__delay 改动。 */
  let colorDelay = Number(process.env.COLOR_DELAY_MS || 0)

  let failNextEngine = false
  let failNextThemes = false
  let failNextComparison = false
  let failNextDirectory = false
  let failNextReuse = false
  let failNextCollection = false
  let failNextRevision = false
  let waitForRevision

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1')
    if (url.pathname === '/__delay') {
      colorDelay = Number(url.searchParams.get('ms') || 0)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ colorDelay }))
      return
    }
    if (url.pathname === '/__fail-themes-once') {
      failNextThemes = true
      res.writeHead(204).end()
      return
    }
    if (url.pathname === '/__fail-directory-once') {
      failNextDirectory = true
      res.writeHead(204).end()
      return
    }
    if (url.pathname === '/__fail-reuse-once') {
      failNextReuse = true
      res.writeHead(204).end()
      return
    }
    // A serialized loader would wait for the collection before starting the
    // editor. Hold that response until the editor request has reached us.
    if (url.pathname === '/__parallel-revision') {
      waitForRevision = Promise.withResolvers()
      res.writeHead(204).end()
      return
    }
    if (waitForRevision && url.pathname === '/dsh-folio/vendor/folio-revision.js')
      waitForRevision.resolve(true)
    if (waitForRevision && url.pathname === '/dsh-folio/vendor/folio-collection.js') {
      const parallel = await Promise.race([waitForRevision.promise, sleep(1500)])
      waitForRevision = undefined
      if (!parallel) {
        res.writeHead(503).end('editor request not started')
        return
      }
    }
    if (url.pathname === '/__fail-revision-once') {
      failNextRevision = true
      res.writeHead(204).end()
      return
    }
    if (failNextRevision && url.pathname === '/dsh-folio/vendor/folio-revision.js') {
      failNextRevision = false
      res.writeHead(503).end('test failure')
      return
    }
    if (url.pathname === '/__fail-collection-once') {
      failNextCollection = true
      res.writeHead(204).end()
      return
    }
    if (failNextCollection && url.pathname === '/dsh-folio/vendor/folio-collection.js') {
      failNextCollection = false
      res.writeHead(503).end('test failure')
      return
    }
    if (failNextReuse && url.pathname === '/dsh-folio/vendor/folio-reuse.js') {
      failNextReuse = false
      res.writeHead(503).end('test failure')
      return
    }
    if (failNextDirectory && url.pathname === '/dsh-folio/vendor/folio-directory.js') {
      failNextDirectory = false
      res.writeHead(503).end('test failure')
      return
    }
    if (url.pathname === '/__fail-compare-once') {
      failNextComparison = true
      res.writeHead(204).end()
      return
    }
    if (failNextComparison && url.pathname === '/dsh-folio/vendor/folio-compare.js') {
      failNextComparison = false
      res.writeHead(503).end('test failure')
      return
    }
    if (failNextThemes && url.pathname === '/dsh-folio/vendor/vcp-themes.js') {
      failNextThemes = false
      res.writeHead(503).end('test failure')
      return
    }
    if (url.pathname === '/__fail-engine-once') {
      failNextEngine = true
      res.writeHead(204).end()
      return
    }
    if (failNextEngine && url.pathname === '/dsh-folio/vendor/folio-render.js') {
      failNextEngine = false
      res.writeHead(503).end('test failure')
      return
    }
    // Reuse a verified font for a mounted file. Never read local font directories.
    const personal = url.pathname === '/dsh-folio/fonts/private/sample.woff2'
    const file = personal
      ? path.join(PLUGIN, 'assets/fonts/GreatVibes-Regular-Subset.woff2')
      : resolveFile(url.pathname)
    if (!file) {
      res.writeHead(404)
      res.end('no route')
      return
    }
    // 只对配色引擎脚本延迟——复现「卡片先挂载、引擎后到」
    if (colorDelay > 0 && file.endsWith('VCPColorEngine.js')) await sleep(colorDelay)
    try {
      const buf = await readFile(file)
      res.writeHead(200, {
        ...(!personal && url.pathname.startsWith('/dsh-folio/fonts/')?{'X-Folio-Bundled':'1'}:{}),
        'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      })
      res.end(buf)
    } catch {
      res.writeHead(404)
      res.end('missing file')
    }
  })
  async function closeFixture() {
    if (!server.listening) return
    const closed = once(server, 'close')
    server.close()
    server.closeAllConnections()
    await closed
  }

  // Storage events and locks can outlive a closed target. Separate scenarios
  // by origin, but let the tabs in each scenario share real browser storage.
  const origins = new Set()
  async function freshOrigin(ms = 0) {
    await closeFixture()
    // A previous scenario may have failed before consuming its injected fault.
    failNextEngine = failNextThemes = failNextComparison = false
    failNextDirectory = failNextReuse = failNextCollection = failNextRevision = false
    waitForRevision = undefined
    for (let attempt = 0; attempt < 16; attempt++) {
      server.listen(0, '127.0.0.1')
      await once(server, 'listening')
      const origin = 'http://127.0.0.1:' + server.address().port
      if (!origins.has(origin)) {
        try {
          const response = await fetch(origin + '/__delay?ms=' + ms)
          if (!response.ok || (await response.json()).colorDelay !== ms)
            throw new Error('测试服务器初始化失败 ' + origin)
          origins.add(origin)
          return origin
        } catch (error) {
          // Some Windows ephemeral ranges include ports blocked by Fetch.
          // Retry only that allocation, never a failed scenario or HTTP error.
          if (error.cause?.message !== 'bad port') {
            await closeFixture()
            throw error
          }
        }
      }
      await closeFixture()
    }
    throw new Error('无法为新场景分配可用的独立端口')
  }

  return { server, freshOrigin, close: closeFixture }
}

export const { server, freshOrigin } = createFixture()

if (import.meta.main || path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  server.listen(PORT, '127.0.0.1', () => console.log('[serve] http://127.0.0.1:' + server.address().port + '/h/index.html'))
}
