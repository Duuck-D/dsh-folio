import type { Call } from '../core/model.ts'
import type { Access } from '../core/reuse.ts'
import type { VaultChange, VaultKey, VaultRead, VaultReadResult } from '../core/vault.ts'

const channelName = 'dsh.' + __FOLIO_ID__ + '.vault'
const changed = '实例或会话已切换，请重新打开。'
const invalid = '服务端资料响应不完整，请刷新后重试。'
// Bounded ASCII keys fit in a 256 KiB read request, including the RPC envelope.
const keysPerRead = 1024

export class VaultConflict extends Error {
  readonly revision: number
  constructor(revision: number) {
    super('服务端资料已变化，请刷新后重试。')
    this.name = 'VaultConflict'
    this.revision = revision
  }
}

function identity(access: Access, signal?: AbortSignal) {
  signal?.throwIfAborted()
  const { libraryId, scope, blocked, problem } = access
  if (
    blocked !== false ||
    problem ||
    typeof libraryId !== 'string' ||
    !libraryId.trim() ||
    typeof scope !== 'string' ||
    !scope.trim()
  ) {
    throw Error(problem || '无法确认实例或会话，不能访问服务端资料。')
  }
  return { sessionId: scope, expectedLibraryId: libraryId }
}

function checkIdentity(access: Access, expected: ReturnType<typeof identity>, signal?: AbortSignal) {
  const active = identity(access, signal)
  if (active.expectedLibraryId !== expected.expectedLibraryId || active.sessionId !== expected.sessionId)
    throw Error(changed)
}

function validRevision(revision: number) {
  return Number.isSafeInteger(revision) && revision >= 0
}

function key({ namespace, scope, id }: VaultKey) {
  return JSON.stringify([namespace, scope, id])
}

// A malformed response must not be interpreted as an empty collection or a
// successful write. The domain stores validate the individual JSON payloads.
function checkRead(request: VaultRead, result: VaultReadResult) {
  if (!validRevision(result?.revision) || !Array.isArray(result.entries)) throw Error(invalid)
  const keys = request.op === 'get' && new Set(request.keys.map(key))
  const seen = new Set<string>()
  for (const entry of result.entries) {
    if (
      !entry ||
      typeof entry.id !== 'string' ||
      !entry.id ||
      (entry.scope !== undefined && typeof entry.scope !== 'string')
    )
      throw Error(invalid)
    const id = key(entry)
    if (seen.has(id) || request.op === 'revision' || (keys && !keys.has(id))) throw Error(invalid)
    if (
      request.op === 'list' &&
      (entry.namespace !== request.namespace || (request.scope !== undefined && entry.scope !== request.scope))
    )
      throw Error(invalid)
    if ((request.op === 'get' || !!request.values) !== (entry.value !== undefined)) throw Error(invalid)
    seen.add(id)
  }
}

export async function vaultRead(
  call: Call,
  access: Access,
  request: VaultRead,
  signal?: AbortSignal,
): Promise<VaultReadResult> {
  const expected = identity(access, signal)
  async function read(part: VaultRead) {
    const result = await call('vault-read', { ...expected, request: part }, signal)
    checkIdentity(access, expected, signal)
    checkRead(part, result)
    if (part.op === 'revision' && result.domains) {
      const { works, templates, editions, stars } = result.domains
      if (![works, templates, editions, stars].every(n => validRevision(n) && n <= result.revision))
        return { revision: result.revision, entries: result.entries }
    }
    return result
  }
  if (request.op !== 'get' || request.keys.length <= keysPerRead) return read(request)
  const { keys } = request
  if (new Set(keys.map(key)).size !== keys.length) throw Error('资料请求包含重复记录。')
  // Never hand out a mixed snapshot or replay the read after a library switch.
  const first = await read({ op: 'get', keys: keys.slice(0, keysPerRead) })
  const entries = first.entries.slice()
  for (let i = keysPerRead; i < keys.length; i += keysPerRead) {
    checkIdentity(access, expected, signal)
    const next = await read({ op: 'get', keys: keys.slice(i, i + keysPerRead) })
    if (next.revision !== first.revision) throw new VaultConflict(next.revision)
    entries.push(...next.entries)
  }
  return { revision: first.revision, entries }
}

// A notification carries no keys, library identifiers, revisions or content.
// Recipients always ask the host for the current library revision.
function channel() {
  try {
    if (typeof window !== 'undefined') return new BroadcastChannel(channelName)
  } catch {
    // Focus, visibility and periodic probes work without cross-tab messaging.
  }
}

// The writing observer sends on its own port. BroadcastChannel excludes
// only that port, so independent observers in this tab also get the notice.
const ports = new WeakMap<AbortSignal, BroadcastChannel>()

export async function vaultCommit(
  call: Call,
  access: Access,
  revision: number,
  changes: VaultChange[],
  signal?: AbortSignal,
  owner?: AbortSignal,
): Promise<number> {
  const expected = identity(access, signal)
  if (!validRevision(revision) || !changes.length) throw Error('请先读取最新资料并确认更改。')
  const result = await call('vault-commit', { ...expected, request: { revision, changes } }, signal)
  checkIdentity(access, expected, signal)
  if (!validRevision(result?.revision)) throw Error(invalid)
  if (result.conflict === true) throw new VaultConflict(result.revision)
  if (result.conflict !== false || result.revision !== revision + 1) throw Error(invalid)
  const sender = owner && ports.get(owner)
  const notice = sender ?? channel()
  try {
    notice?.postMessage(null)
  } catch {
    // A committed write must not appear to fail if messaging is disabled.
  } finally {
    if (!sender) notice?.close()
  }
  return result.revision
}

export function watchVault(
  call: Call,
  access: Access,
  revision: number,
  onChange: (revision: number, domains?: VaultReadResult['domains']) => void,
  signal?: AbortSignal,
  onError?: (error: unknown) => void,
  latest?: () => number | undefined,
  watchVisibility = true,
): () => void {
  if (signal?.aborted || typeof window === 'undefined') return () => {}
  const expected = identity(access, signal)
  const life = new AbortController()
  const channelPort = channel()
  let busy = false
  let pending = false
  let failed = false
  async function probe() {
    if (life.signal.aborted) return
    if (busy) {
      pending = true
      return
    }
    busy = true
    try {
      checkIdentity(access, expected, life.signal)
      const before = latest ? latest() : revision
      const result = await vaultRead(call, access, { op: 'revision' }, life.signal)
      if (life.signal.aborted) return
      // A local commit or explicit refresh may have advanced the view while
      // this read was pending. Recovery must still reauthorize at equal revision.
      const seen = latest ? latest() : revision
      if (seen !== undefined && result.revision < seen && before !== seen) {
        // Recheck a stale in-flight reply. A stable lower revision (e.g.
        // after restoring a server backup) really does invalidate the view.
        pending = true
        return
      }
      if (failed || result.revision !== seen) {
        await onChange(result.revision, failed ? undefined : result.domains)
        revision = result.revision
      }
      failed = false
    } catch (error) {
      if (!life.signal.aborted && !failed) onError?.(error)
      failed = true
    } finally {
      busy = false
      if (pending) {
        pending = false
        void probe()
      }
    }
  }
  function visible() {
    if (!document.hidden) void probe()
  }
  function stop() {
    if (life.signal.aborted) return
    life.abort()
    signal?.removeEventListener('abort', stop)
    window.clearInterval(timer)
    window.removeEventListener('focus', visible)
    if (watchVisibility) document.removeEventListener('visibilitychange', visible)
    if (signal && ports.get(signal) === channelPort) ports.delete(signal)
    channelPort?.close()
  }
  const timer = window.setInterval(visible, 5000)
  window.addEventListener('focus', visible)
  if (watchVisibility) document.addEventListener('visibilitychange', visible)
  if (channelPort) {
    channelPort.onmessage = probe
    if (signal) ports.set(signal, channelPort)
  }
  signal?.addEventListener('abort', stop, { once: true })
  // Catch writes between the initial read and listener registration.
  void probe()
  return stop
}
