import { existsSync } from 'node:fs'
import path from 'node:path'
import { record, type Methods } from '../core/model.ts'
import { forAuraBot, guardContext, type Audience, type Assemble } from './audience.ts'
import { accessFor, type AccessServices } from './access.ts'
import { Profile } from './profile.ts'
import { type FontConfig, included } from './fonts.ts'
import { directory, home, instance, pkg, Problem, fail } from './files.ts'
import { draftsFor } from './draft.ts'
import type { Llm } from './generation.ts'
import { revisionsFor } from './revision.ts'
import { openVault } from './vault.ts'
import {
  assetRoute,
  rpcRoute,
  ownerPeer,
  requestLimit,
  fontTypes,
  vendorTypes,
  type Dispatch,
  type WebRoute,
} from './http.ts'

export { openVault }
export const name = __FOLIO_ID__
export const inject = ['systemPrompt', 'webServer']
const channel = '/' + name
type Stop = () => void
interface Services extends AccessServices {
  systemPrompt: { section(opts: { name: string; order: number; text: (input?: Audience) => string }): Stop }
  webServer: { register(route: WebRoute): Stop }
  llm?: Llm
}
interface Host {
  get<K extends keyof Services>(key: K): Services[K]
  llm?: Llm
  effect(setup: () => Stop): void
  on?(event: 'system-prompt/assemble', handler: Assemble): Stop
  inject(
    names: string[],
    listen: (ctx: { connection?: { rpc?: { handle(key: string, callback: Dispatch): void } } }) => void,
  ): void
}

type HandlerMap = {
  [K in keyof Methods]: (
    p: Record<string, unknown>,
    transport: AbortSignal,
  ) => Methods[K][1] | Promise<Methods[K][1]>
}

function dispatchFor(
  profile: Profile,
  model: () => Llm | undefined,
  signal: AbortSignal,
  access: ReturnType<typeof accessFor>,
  vault: () => ReturnType<typeof openVault>,
): Dispatch {
  const { fonts, styles } = profile
  const drafts = draftsFor(model, () => fonts.aliases(), signal)
  const revisions = revisionsFor(model, access, () => profile.snapshot.render, signal)
  // A library ID is a stale-page guard, never authority or a database selector.
  // Session IDs are looked up on this host, including for archived sessions.
  async function authorize(p: Record<string, unknown>, transport: AbortSignal) {
    if (Object.keys(p).some(key => !['sessionId', 'expectedLibraryId', 'request'].includes(key)))
      fail('bad-request', '无法识别的作品库请求')
    if (typeof p.expectedLibraryId !== 'string' || !/^[0-9a-f]{64}$/.test(p.expectedLibraryId))
      fail('forbidden', '请重新打开作品库')
    const result = await access(p.sessionId, undefined, transport)
    if (result.blocked || result.libraryId !== p.expectedLibraryId || transport.aborted)
      fail('forbidden', '作品库或会话不可用，请重新打开画页')
  }
  const handlers: HandlerMap = {
    'get-state': () => profile.snapshot,
    'reuse-access': (p, transport) => access(p.sessionId, undefined, transport),
    'vault-read': async (p, transport) => {
      await authorize(p, transport)
      return vault().read(p.request, transport)
    },
    'vault-commit': async (p, transport) => {
      await authorize(p, transport)
      return vault().commit(p.request, transport)
    },
    'suggest-revision': revisions.suggest,
    'cancel-revision': revisions.cancel,
    'set-state': async p => {
      const next = await profile.set(p)
      if (!next.render) {
        revisions.stop()
        drafts.stop()
      }
      return next
    },
    'set-style': p => profile.select(p),
    'list-styles': async () => ({ styles: await styles.list() }),
    'personal-themes': async () => ({
      styles: (await styles.list(true))
        .filter(item => item.custom)
        .map(({ slug, name, visual, fontCats }) => ({ slug, name, visual, fontCats })),
    }),
    'create-style': p => profile.save(p, true),
    'update-style': p => profile.save(p, false),
    'delete-style': p => profile.remove(p.slug),
    'open-style-folder': p => styles.show(p.slug),
    'list-fonts': () => fonts.get(true),
    'font-aliases': () => fonts.get(false),
    'add-fonts-root': p => profile.changeFont(p.path, true),
    'remove-fonts-root': p => profile.changeFont(p.path, false),
    'ai-generate': drafts.generate,
    'cancel-draft': drafts.cancel,
  }
  const serial = new Set<keyof Methods>([
    'set-state',
    'set-style',
    'create-style',
    'update-style',
    'delete-style',
    'add-fonts-root',
    'remove-fonts-root',
  ])
  let tail = Promise.resolve()
  return async (key, input, transport, peer, bodyBytes) => {
    const task = async () => {
      if (signal.aborted) fail('closed', '画页已停止')
      if (!ownerPeer(peer)) fail('forbidden', '需要有效的 DSH 所有者连接')
      if (!Object.hasOwn(handlers, key)) fail('not-found', '未知操作')
      // DSH's generic connection has already decoded its JSON. Apply the same
      // per-method limit there as on the direct HTTP route.
      if ((bodyBytes ?? Buffer.byteLength(JSON.stringify(input ?? null))) > requestLimit(key))
        fail('too-large', '画页请求过大')
      const live = AbortSignal.any(transport ? [signal, peer.signal, transport] : [signal, peer.signal])
      const result = await handlers[key as keyof Methods](record(input), live)
      if (!ownerPeer(peer)) fail('forbidden', 'DSH 连接已失效')
      return result
    }
    try {
      const queued = serial.has(key as keyof Methods)
      const work = queued ? tail.then(task) : task()
      if (queued)
        tail = work.then(
          () => {},
          () => {},
        )
      return { ok: true, value: await work }
    } catch (e) {
      // The DSH connection expects application errors in the result envelope.
      const error =
        e instanceof Problem
          ? { code: e.code, message: e.message }
          : { code: 'internal', message: '未能完成操作，请检查本地配置和目录权限' }
      return { ok: true, value: { error } }
    }
  }
}

export function apply(ctx: Host, config: FontConfig = {}) {
  const server = ctx.get('webServer'),
    prompt = ctx.get('systemPrompt')
  if (!server || !prompt) return
  const profile = new Profile(config)
  const lifecycle = new AbortController()
  // Lazy opening keeps card rendering usable even when storage is offline.
  let database: ReturnType<typeof openVault> | undefined
  const vault = () => (database ??= openVault(home))
  // Retain a denial in memory if the disk is unavailable. Prompt assembly
  // must continue even when persistence fails, including for other plugins.
  const unrecorded = new Set<string>()
  function remember(id: string, bot: boolean) {
    if (lifecycle.signal.aborted) return
    try {
      // Ordinary conversations should neither create a database nor write
      // every turn. A prior restriction is lifted by a normal assembly.
      if (!bot && !database && (!directory() || !existsSync(path.join(instance, 'folio.sqlite3')))) return
      if (vault().managed(id) !== bot) vault().managed(id, bot)
      unrecorded.delete(id)
    } catch {
      if (bot) unrecorded.add(id)
    }
  }
  const call = dispatchFor(
    profile,
    () => ctx.get('llm') || ctx.llm,
    lifecycle.signal,
    accessFor(ctx, lifecycle.signal, id =>
      unrecorded.has(id) || vault().managed(id) ? undefined : vault().libraryId,
    ),
    vault,
  )
  ctx.inject(['connection'], context => {
    try {
      context.connection?.rpc?.handle(channel, (key, payload, signal, peer) => call(key, payload, signal, peer))
    } catch {
      /* web RPC remains available */
    }
  })
  ctx.effect(() => {
    const dispose: Stop[] = [() => database?.close()]
    const stop = () => {
      lifecycle.abort()
      for (const release of dispose.splice(0).reverse())
        try {
          release()
        } catch {
          /* finish the other registrations */
        }
    }
    try {
      const section = name + ':vcp'
      const presets = () => ctx.get('agentPresets')
      dispose.push(
        prompt.section({
          name: section,
          // Keep the response format together with DSH Web's presentation
          // guidance (10100), after the long tool descriptions.
          order: 10200,
          text: input => (forAuraBot(input, presets) ? '' : profile.prompt),
        }),
      )
      if (ctx.on) dispose.push(ctx.on('system-prompt/assemble', guardContext(section, remember)))
      dispose.push(
        server.register(assetRoute(channel + '/fonts', () => profile.fonts.paths, fontTypes, included)),
      )
      dispose.push(
        server.register(
          assetRoute(channel + '/vendor', () => [path.join(pkg, 'assets', 'vendor')], vendorTypes),
        ),
      )
      dispose.push(server.register(rpcRoute(channel, call)))
      return stop
    } catch (e) {
      stop()
      throw e
    }
  })
}
