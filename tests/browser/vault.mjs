// Shared by the browser fixtures and the multi-tab HTTP fixture. The host
// takes the active library from the test connection, never from the client request.
const defaultLibraryId = 'library-a'
const namespaces = ['works', 'frames', 'editions', 'templates', 'stars']
const key = ({ namespace, scope, id }) => JSON.stringify([namespace, scope, id])
const copy = value => JSON.parse(JSON.stringify(value))

export function createVault() {
  const libraries = new Map()
  function state(libraryId) {
    if (!libraryId) throw Error('缺少测试资料库标识')
    if (!libraries.has(libraryId)) libraries.set(libraryId, { revision: 0, data: new Map() })
    return libraries.get(libraryId)
  }
  function read({ data, revision }, request) {
    let entries
    if (request.op === 'revision') entries = []
    else if (request.op === 'get') entries = request.keys.map(k => data.get(key(k))).filter(Boolean)
    else if (request.op === 'list' && namespaces.includes(request.namespace)) {
      entries = [...data.values()].filter(
        row =>
          row.namespace === request.namespace && (request.scope === undefined || row.scope === request.scope),
      )
      if (!request.values) entries = entries.map(({ value, ...meta }) => meta)
    } else throw Error('无效的读取请求')
    return copy({ revision, entries })
  }
  function commit(library, { revision, changes }) {
    if (revision !== library.revision) return { conflict: true, revision: library.revision }
    if (!changes?.length) throw Error('空的提交请求')
    const data = new Map(library.data)
    for (const { op, ...row } of changes) {
      if (!namespaces.includes(row.namespace) || !row.id) throw Error('无效的测试记录')
      if (op === 'delete') data.delete(key(row))
      else if (op === 'put' && Object.hasOwn(row, 'value')) data.set(key(row), copy(row))
      else throw Error('无效的更改类型')
    }
    library.data = data
    return { conflict: false, revision: ++library.revision }
  }
  const host = {
    calls: [],
    before: null,
    revision: (libraryId = defaultLibraryId) => state(libraryId).revision,
    entries(namespace, libraryId = defaultLibraryId) {
      return read(state(libraryId), { op: 'list', namespace, values: true }).entries
    },
    // Simulate a different device which has no access to this browser's
    // BroadcastChannel, or a damaged record outside the application's control.
    put(entry, libraryId = defaultLibraryId) {
      const library = state(libraryId)
      library.data.set(key(entry), copy(entry))
      return ++library.revision
    },
    remove(entry, libraryId = defaultLibraryId) {
      const library = state(libraryId)
      library.data.delete(key(entry))
      return ++library.revision
    },
    async rpc(method, payload, identity, signal) {
      const call = copy({ method, ...payload })
      host.calls.push(call)
      signal?.throwIfAborted()
      if (host.before) await host.before(call)
      signal?.throwIfAborted()
      const { sessionId, expectedLibraryId, request } = call
      const active = { ...identity, ...identity.accessBySession?.[sessionId] }
      if (
        !sessionId ||
        active.offline ||
        active.blocked ||
        !active.libraryId ||
        active.libraryId !== expectedLibraryId
      )
        throw Error('DSH 资料库或会话不可用')
      const library = state(active.libraryId)
      if (method === 'vault-read') return { ok: true, value: read(library, request) }
      if (method === 'vault-commit') return { ok: true, value: commit(library, request) }
      throw Error('未知测试请求 ' + method)
    },
    call(libraryId = defaultLibraryId) {
      return async (method, input, signal) => {
        signal?.throwIfAborted()
        if (method === 'reuse-access') return { libraryId, blocked: false }
        return (await host.rpc(method, input, { libraryId }, signal)).value
      }
    },
  }
  return host
}
