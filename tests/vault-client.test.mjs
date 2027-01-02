import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate as turn } from 'node:timers/promises'
import { VaultConflict, vaultCommit, vaultRead, watchVault } from '../lib/core.js'

const access = { libraryId: 'a'.repeat(64), scope: 'chat', blocked: false }
const key = { namespace: 'editions', scope: 'other-issue', id: 'summer' }
const entry = { ...key, metadata: { issue: 2 }, value: { source: '<p>海风</p>' } }
const changes = [
  { op: 'put', ...entry },
  { op: 'delete', namespace: 'stars', id: 'star-1' },
]
const probe = { op: 'revision' }
const get = { op: 'get', keys: [key, { ...key, id: 'not-found' }] }

test('服务端列表只读索引，批量读取只返回命中项，一次提交携带同一资料库的版本号', async () => {
  const signal = new AbortController().signal
  const requests = []
  const call = async (method, { sessionId, expectedLibraryId, request }, actual) => {
    assert.equal(sessionId, access.scope)
    assert.equal(expectedLibraryId, access.libraryId)
    assert.equal(actual, signal)
    requests.push([method, request])
    if (method === 'vault-commit') return { revision: 9, conflict: false }
    return {
      revision: 8,
      entries: request.op === 'list' && !request.values ? [{ ...key, metadata: entry.metadata }] : [entry],
    }
  }
  const list = { op: 'list', namespace: 'editions' }
  const full = { ...list, values: true }
  const { revision, entries } = await vaultRead(call, access, list, signal)
  assert.deepEqual(entries, [{ ...key, metadata: entry.metadata }])
  assert.deepEqual((await vaultRead(call, access, full, signal)).entries, [entry])
  assert.deepEqual((await vaultRead(call, access, get, signal)).entries, [entry])
  assert.equal(await vaultCommit(call, access, revision, changes, signal), 9)
  assert.deepEqual(requests, [
    ['vault-read', list],
    ['vault-read', full],
    ['vault-read', get],
    ['vault-commit', { revision: 8, changes }],
  ])
})

test('批量读取 5000 个作品正文时按主机上限拆分，跨批次版本变化时拒绝完整结果', async () => {
  const keys = Array.from({ length: 5000 }, (_, i) => ({
    namespace: 'frames',
    id: i.toString(16).padStart(32, '0'),
  }))
  const query = { op: 'get', keys }
  let calls = 0
  let changing = false
  const call = async (method, payload) => {
    const body = JSON.stringify({ method, payload, rpcId: 'query', type: 'client-request' })
    assert.ok(Buffer.byteLength(body) <= 256 * 1024)
    calls++
    return {
      revision: changing ? calls : 0,
      entries: payload.request.keys.map(item => ({ ...item, value: { source: '作品' } })),
    }
  }
  const result = await vaultRead(call, access, query)
  assert.equal(result.revision, 0)
  assert.deepEqual(
    result.entries.map(item => item.id),
    keys.map(item => item.id),
  )
  assert.ok(calls > 1)
  calls = 0
  changing = true
  await assert.rejects(vaultRead(call, access, query), VaultConflict)
  assert.equal(calls, 2)
  await assert.rejects(vaultRead(call, access, { op: 'get', keys: [...keys, keys[0]] }), /重复/)
  assert.equal(calls, 2)
})

test('不向未确认资料库、禁止的会话或已取消的操作发起资料请求', async () => {
  let calls = 0
  const call = async () => calls++
  for (const override of [
    { blocked: true },
    { blocked: undefined },
    { problem: '未确认' },
    { libraryId: '' },
    { libraryId: undefined },
    { scope: Symbol() },
    { scope: ' ' },
  ]) {
    const denied = { ...access, ...override }
    await assert.rejects(vaultRead(call, denied, probe))
    await assert.rejects(vaultCommit(call, denied, 0, changes))
  }
  const signal = AbortSignal.abort()
  await assert.rejects(vaultRead(call, access, probe, signal), { name: 'AbortError' })
  await assert.rejects(vaultCommit(call, access, 0, changes, signal), { name: 'AbortError' })
  assert.equal(calls, 0)
})

test('主机回包晚于资料库、会话切换或取消，不能向旧视图交付结果', async () => {
  for (const update of [{ libraryId: 'b'.repeat(64) }, { scope: 'new-chat' }, { blocked: true }, null]) {
    const active = { ...access }
    const job = new AbortController()
    const read = vaultRead(async () => ({ revision: 2, entries: [entry] }), active, get, job.signal)
    const write = vaultCommit(async () => ({ revision: 3, conflict: false }), active, 2, changes, job.signal)
    if (update) Object.assign(active, update)
    else job.abort()
    await Promise.all([assert.rejects(read), assert.rejects(write)])
  }
})

test('资料库版本已变化时返回冲突，断线和冲突均不会自动重放写入', async () => {
  let calls = 0
  const conflict = async () => {
    calls++
    return { conflict: true, revision: 13 }
  }
  await assert.rejects(
    vaultCommit(conflict, access, 2, changes),
    error => error instanceof VaultConflict && error.revision === 13,
  )
  assert.equal(calls, 1)
  const offline = async () => {
    calls++
    throw Error('离线')
  }
  await assert.rejects(vaultCommit(offline, access, 2, changes), /离线/)
  assert.equal(calls, 2)
})

test('拒绝错误版本、越界响应、重复记录、正文缺失和未确认的提交回执', async () => {
  const list = { op: 'list', namespace: key.namespace, scope: key.scope }
  for (const [query, entries] of [
    [probe, [entry]],
    [get, [entry, entry]],
    [get, [{ ...entry, scope: 'unexpected' }]],
    [get, [{ ...entry, id: 'unexpected' }]],
    [get, [key]],
    [list, [entry]],
    [list, [{ ...key, namespace: 'stars' }]],
    [list, [{ ...key, scope: 'unexpected' }]],
  ]) {
    await assert.rejects(
      vaultRead(async () => ({ revision: 1, entries }), access, query),
      /响应不完整/,
    )
  }
  for (const result of [null, {}, { revision: -1, entries: [] }, { revision: 0.5, entries: [] }])
    await assert.rejects(
      vaultRead(async () => result, access, probe),
      /响应不完整/,
    )
  for (const result of [null, {}, { revision: 2 }, { revision: 3, conflict: false }])
    await assert.rejects(
      vaultCommit(async () => result, access, 1, changes),
      /响应不完整/,
    )
})

function browser(t) {
  const ports = new Set()
  const messages = []
  const timers = new Set()
  const win = Object.assign(new EventTarget(), {
    setInterval(fn) {
      timers.add(fn)
      return fn
    },
    clearInterval: fn => timers.delete(fn),
  })
  const doc = Object.assign(new EventTarget(), { hidden: false })
  class Channel {
    constructor() {
      ports.add(this)
    }
    postMessage(data) {
      messages.push(data)
      for (const port of ports) if (port !== this) port.onmessage?.({ data })
    }
    close() {
      ports.delete(this)
    }
  }
  for (const [name, value] of Object.entries({ window: win, document: doc, BroadcastChannel: Channel })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value, writable: true })
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original)
      else delete globalThis[name]
    })
  }
  return { ports, messages, timers, tick: () => timers.forEach(fn => fn()) }
}

test('跨标签信号不含资料，刷新依据来自主机，合并重叠查询并丢弃关闭后的回包', async t => {
  const { ports, messages, timers, tick } = browser(t)
  const revisions = []
  const requests = []
  const call = async (method, payload, signal) => {
    assert.equal(method, 'vault-read')
    assert.deepEqual(payload.request, probe)
    const { promise, resolve } = Promise.withResolvers()
    requests.push({ signal, reply: revision => resolve({ revision, entries: [] }) })
    return promise
  }
  const job = new AbortController()
  const stop = watchVault(call, access, 0, n => revisions.push(n), job.signal)
  const commit = async () => ({ revision: 1, conflict: false })
  await vaultCommit(commit, access, 0, changes)
  assert.deepEqual(messages, [null])
  assert.equal(requests.length, 1)
  requests[0].reply(0)
  await turn()
  assert.equal(requests.length, 2)
  requests[1].reply(3)
  await turn()
  assert.deepEqual(revisions, [3])
  tick()
  window.dispatchEvent(new Event('focus'))
  assert.equal(requests.length, 3)
  job.abort()
  assert.equal(requests[2].signal.aborted, true)
  requests[2].reply(6)
  await turn()
  stop()
  window.dispatchEvent(new Event('focus'))
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(requests.length, 3)
  assert.deepEqual(revisions, [3])
  assert.equal(ports.size, 0)
  assert.equal(timers.size, 0)
})

test('禁用跨标签消息时仍可发现其他设备的修改，隐藏页面暂停轮询，恢复连接后重读', async t => {
  const { tick } = browser(t)
  globalThis.BroadcastChannel = undefined
  const revisions = []
  const failures = []
  let revision = 0
  const call = async () => {
    if (revision === null) throw Error('暂不可用')
    return { revision, entries: [] }
  }
  const stop = watchVault(
    call,
    access,
    0,
    n => revisions.push(n),
    undefined,
    e => failures.push(e.message),
  )
  await turn()
  document.hidden = true
  revision = 1
  tick()
  await turn()
  assert.deepEqual(revisions, [])
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  await turn()
  revision = 2
  tick()
  await turn()
  revision = null
  tick()
  await turn()
  tick()
  await turn()
  assert.deepEqual(failures, ['暂不可用'])
  revision = 2
  window.dispatchEvent(new Event('focus'))
  await turn()
  stop()
  assert.deepEqual(revisions, [1, 2, 2])
})

test('写入只跳过自己的观察端，滞后探针复查后仍能识别同库版本回退', async t => {
  const { ports, messages, tick } = browser(t)
  const own = new AbortController()
  const peer = new AbortController()
  const old = Promise.withResolvers()
  let seen = 1
  let revision = 1
  const changesSeen = []
  const remote = []
  let reads = 0
  const reader = async () => ({ revision, entries: [] })
  watchVault(
    async () => (++reads === 1 ? old.promise : reader()),
    access,
    seen,
    n => changesSeen.push(n),
    own.signal,
    undefined,
    () => seen,
  )
  watchVault(reader, access, seen, n => remote.push(n), peer.signal)
  await turn()
  seen = await vaultCommit(
    async () => ({ revision: ++revision, conflict: false }),
    access,
    seen,
    changes,
    undefined,
    own.signal,
  )
  await turn()
  assert.equal(ports.size, 2)
  assert.deepEqual(messages, [null])
  assert.deepEqual(remote, [2])
  old.resolve({ revision: 1, entries: [] })
  await turn()
  assert.equal(reads, 2)
  assert.deepEqual(changesSeen, [])
  revision = 1
  tick()
  await turn()
  assert.deepEqual(changesSeen, [1])
  assert.deepEqual(remote, [2, 1])
  own.abort()
  peer.abort()
  assert.equal(ports.size, 0)
})
