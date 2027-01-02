import assert from 'node:assert/strict'
import { mkdtemp, realpath, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

const list = { op: 'list', namespace: 'templates', values: true }
const template = { namespace: 'templates', id: 'shared' }
const star = { namespace: 'stars', scope: 'c-d', id: 'a-b' }
const empty = { revision: 0, entries: [] }

function put(name, id = template.id) {
  return {
    ...template,
    id,
    op: 'put',
    value: { id, name, category: '', created: 1, source: '<div>' + name + '</div>' },
  }
}
function saved(name, revision = 1) {
  return { revision, entries: [{ ...template, value: put(name).value }] }
}
function forbidden(result) {
  assert.equal(result.error?.code, 'forbidden')
  assert.deepEqual(Object.keys(result), ['error'])
}

// Only the DSH services are simulated. Load a fresh copy of the installed host
// on each start, keeping the same private DSH_HOME and on-disk database.
let instance = 0
async function device(t) {
  const home = await realpath(await mkdtemp(path.join(tmpdir(), 'folio-vault-')))
  const running = new Set()
  t.after(async () => {
    for (const close of running) close()
    await rm(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  })
  return async function start() {
    const old = process.env.DSH_HOME
    process.env.DSH_HOME = home
    const stops = []
    let dispatch, assemble
    let accountQueries = 0
    const services = {
      settings: {},
      systemPrompt: { section: () => () => {} },
      webServer: { register: () => () => {} },
      agents: {
        get(id) {
          if (!['chat', 'another', 'bot'].includes(id)) return
          return { session: { id, header: { id, agentPreset: id === 'bot' ? 'aurabot-private' : 'standard' } } }
        },
      },
    }
    function close() {
      for (const stop of stops.splice(0).reverse()) stop()
      running.delete(close)
    }
    running.add(close)
    try {
      const { apply } = await import('../lib/index.js?vault=' + ++instance)
      apply({
        get(name) {
          if (name === 'deepseekAccount') accountQueries++
          return services[name]
        },
        effect: setup => stops.push(setup()),
        on(event, fn) {
          assert.equal(event, 'system-prompt/assemble')
          assemble = fn
          return () => {
            assemble = undefined
          }
        },
        inject: (_, setup) =>
          setup({
            connection: {
              rpc: {
                handle: (name, call) => {
                  assert.equal(name, '/dsh-folio')
                  dispatch = call
                },
              },
            },
          }),
      })
    } finally {
      if (old === undefined) delete process.env.DSH_HOME
      else process.env.DSH_HOME = old
    }
    function connect(peer = { principal: { kind: 'owner' }, signal: new AbortController().signal }) {
      async function rpc(method, payload = {}, signal = new AbortController().signal) {
        const result = await dispatch(method, payload, signal, peer)
        assert.equal(result.ok, true)
        return result.value
      }
      async function access(sessionId = 'chat') {
        const result = await rpc('reuse-access', { sessionId })
        assert.deepEqual(result, { blocked: false, libraryId: result.libraryId })
        assert.match(result.libraryId, /^[a-f0-9]{64}$/)
        return { sessionId, expectedLibraryId: result.libraryId }
      }
      return {
        rpc,
        access,
        read: (auth, request = list) => rpc('vault-read', { ...auth, request }),
        commit: (auth, revision, ...changes) =>
          rpc('vault-commit', { ...auth, request: { revision, changes } }),
      }
    }
    return { ...connect(), assemble, connect, services, close, home, accountQueries: () => accountQueries }
  }
}

test('同一 DSH 实例的两个所有者连接共享同一库，切换平台账号、退出或缺少账号服务均可读写', async t => {
  const start = await device(t)
  const host = await start()
  const second = host.connect()
  const a = await host.access()
  const b = await second.access('another')
  assert.equal(a.expectedLibraryId, b.expectedLibraryId)
  assert.deepEqual(await host.commit(a, 0, put('初稿'), { ...star, op: 'put', value: true }), {
    revision: 1,
    conflict: false,
  })
  assert.deepEqual(await second.read(b, { op: 'get', keys: [star] }), {
    revision: 1,
    entries: [{ ...star, value: true }],
  })
  assert.deepEqual(await second.read(b, { op: 'list', namespace: 'templates' }), {
    revision: 1,
    entries: [template],
  })
  let previous = '初稿'
  let revision = 1
  for (const [userId, title] of [
    ['alice', '甲编辑'],
    ['bob', '乙编辑'],
    [null, '退出后'],
    [undefined, '无账号服务'],
  ]) {
    if (userId === undefined) delete host.services.deepseekAccount
    else
      host.services.deepseekAccount = {
        getState: async () => ({ status: userId ? 'credential-stored' : 'signed-out', attempt: null }),
        getPlatformSession: async () => userId && { origin: 'https://platform.example', userId },
      }
    assert.deepEqual(await second.access('another'), b)
    assert.deepEqual(await second.read(b), saved(previous, revision))
    assert.deepEqual(await second.commit(b, revision, put(title)), { revision: revision + 1, conflict: false })
    revision++
    assert.deepEqual(await host.read(a), saved(title, revision))
    previous = title
  }
  assert.equal(host.accountQueries(), 0)
})

test('不同 DSH_HOME 的资料、设置和风格相互隔离，旧页面携带另一库的标识时拒绝读写', async t => {
  const start = await device(t)
  const first = await start()
  const other = await device(t)
  const second = await other()
  const a = await first.access()
  const b = await second.access()
  assert.notEqual(a.expectedLibraryId, b.expectedLibraryId)
  await first.commit(a, 0, put('第一库'))
  assert.equal((await first.rpc('create-style', { name: '本机风格', slug: 'local-style' })).slug, 'local-style')
  assert.equal((await first.rpc('set-style', { style: 'local-style' })).preferredStyle, 'local-style')
  const peer = first.connect()
  assert.equal((await peer.rpc('get-state')).preferredStyle, 'local-style')
  assert.deepEqual(await peer.rpc('add-fonts-root', { path: 'personal' }), { extraFonts: ['personal'] })
  const guest = first.connect({ principal: { kind: 'guest' }, signal: new AbortController().signal })
  forbidden(await guest.rpc('list-styles'))
  forbidden(await guest.rpc('remove-fonts-root', { path: 'personal' }))
  assert.deepEqual((await first.rpc('get-state')).extraFonts, ['personal'])
  const root = path.join(first.home, 'storages', 'dsh-folio')
  assert.ok((await stat(path.join(root, 'fonts'))).isDirectory())
  for (const file of ['folio.sqlite3', 'settings.json', 'styles/local-style.md'])
    assert.ok((await stat(path.join(root, file))).isFile(), file)
  assert.deepEqual(await second.read(b), empty)
  const fresh = await second.rpc('get-state')
  assert.equal(fresh.preferredStyle, '')
  assert.deepEqual(fresh.extraFonts, [])
  assert.equal(
    (await second.rpc('list-styles')).styles.some(style => style.slug === 'local-style'),
    false,
  )
  forbidden(await second.read(a))
  forbidden(await second.commit(a, 0, put('旧页面')))
  assert.deepEqual(await second.commit(b, 0, put('第二库')), { revision: 1, conflict: false })
  forbidden(await first.commit(b, 1, { ...template, op: 'delete' }))
  first.close()
  const reopened = await start()
  assert.deepEqual(await reopened.access(), a)
  assert.deepEqual(await reopened.read(a), saved('第一库'))
  const restored = await reopened.rpc('get-state')
  assert.equal(restored.preferredStyle, 'local-style')
  assert.deepEqual(restored.extraFonts, ['personal'])
  assert.deepEqual(await second.read(b), saved('第二库'))
})

test('库标识不授予访问权，缺少所有者权限、未知会话、AuraBot 和伪造请求均不能读取或删除记录', async t => {
  const start = await device(t)
  const { access, read, commit, rpc, connect } = await start()
  const auth = await access()
  await commit(auth, 0, put('保留'))
  const remove = { revision: 1, changes: [{ ...template, op: 'delete' }] }
  for (const [method, request] of [
    ['vault-read', list],
    ['vault-commit', remove],
  ]) {
    for (const peer of [
      null,
      { principal: { kind: 'guest' }, signal: new AbortController().signal },
      { principal: { kind: 'owner' }, signal: AbortSignal.abort() },
    ])
      forbidden(await connect(peer).rpc(method, { ...auth, request }))
    forbidden(await rpc(method, { ...auth, request }, AbortSignal.abort()))
    for (const stale of [
      { sessionId: 'chat' },
      { ...auth, sessionId: 'missing' },
      { ...auth, sessionId: 'bot' },
    ])
      forbidden(await rpc(method, { ...stale, request }))
    for (const extra of [{ libraryId: auth.expectedLibraryId }, { owner: 'client' }])
      assert.equal((await rpc(method, { ...auth, ...extra, request })).error?.code, 'bad-request')
    assert.equal(
      (await rpc(method, { ...auth, request: { ...request, libraryId: auth.expectedLibraryId } })).error?.code,
      'invalid',
    )
  }
  assert.deepEqual(await read(auth), saved('保留'))
})

test('等待历史会话校验时连接被撤销，不交付读取结果，不提交修改，释放会话快照', async t => {
  const start = await device(t)
  const host = await start()
  const auth = await host.access()
  await host.commit(auth, 0, put('保留'))
  const archived = { ...auth, sessionId: 'archived' }
  for (const action of [peer => peer.read(archived), peer => peer.commit(archived, 1, put('已撤销'))]) {
    const revoked = new AbortController()
    let disposed = 0
    host.services.sessionQuery = {
      async observeSession(id) {
        revoked.abort()
        return {
          header: { id, agentPreset: 'standard' },
          [Symbol.dispose]() {
            disposed++
          },
        }
      },
    }
    const peer = host.connect({ principal: { kind: 'owner' }, signal: revoked.signal })
    forbidden(await action(peer))
    assert.equal(disposed, 1)
  }
  assert.deepEqual(await host.read(auth), saved('保留'))
})

test('两个服务实例争抢同一版本时整批只提交一次，重启后保留胜出版本与删除状态', async t => {
  const start = await device(t)
  const first = await start()
  const second = await start()
  const a = await first.access()
  const b = await second.access('another')
  assert.deepEqual(await first.read(a), empty)
  assert.deepEqual(await second.read(b), empty)
  const results = await Promise.all([
    first.commit(a, 0, put('左'), put('左', 'left')),
    second.commit(b, 0, put('右'), put('右', 'right')),
  ])
  const winner = results.findIndex(result => result.conflict === false)
  assert.notEqual(winner, -1)
  assert.deepEqual(results[winner], { revision: 1, conflict: false })
  assert.deepEqual(results[1 - winner], { revision: 1, conflict: true })
  const name = ['左', '右'][winner]
  const key = { ...template, id: ['left', 'right'][winner] }
  const snapshot = await first.read(a)
  assert.deepEqual(snapshot, await second.read(b))
  assert.equal(snapshot.revision, 1)
  assert.deepEqual(snapshot.entries.map(entry => entry.id).sort(), [key.id, template.id].sort())
  assert.ok(snapshot.entries.every(entry => entry.value.name === name))
  const remove = { ...key, op: 'delete' }
  // The frame is valid by itself. Its missing work is detected only after
  // both SQL mutations, so a rejected commit must also roll back the delete.
  const orphan = {
    namespace: 'frames',
    id: 'f'.repeat(32),
    op: 'put',
    value: { source: '<div>孤立卡面</div>', page: false, streaming: false, override: '' },
  }
  assert.equal((await second.commit(b, 1, remove, orphan)).error?.code, 'invalid')
  assert.deepEqual(await first.read(a, { op: 'list', namespace: 'frames' }), { revision: 1, entries: [] })
  assert.deepEqual(await first.read(a), snapshot)
  assert.deepEqual(await first.commit(a, 1, remove), { revision: 2, conflict: false })
  first.close()
  second.close()

  const restarted = await start()
  const current = await restarted.access()
  assert.deepEqual(current, a)
  assert.deepEqual(await restarted.read(current), saved(name, 2))
  assert.deepEqual(await restarted.commit(current, 1, put('过期')), { revision: 2, conflict: true })
  assert.deepEqual(await restarted.read(current), saved(name, 2))
})

test('自定义托管会话在主机重启和冷历史中仍受限，其他实例不受影响，正常组装后恢复', async t => {
  const start = await device(t)
  const host = await start()
  const sessionId = 'custom-private-session'
  const context = { session: { id: sessionId, header: { agentPreset: 'standard' } } }
  await host.assemble({}, context, async () => ({ sections: [], contexts: [{ name: 'aurabot-context' }] }))
  host.close()

  const cold = async open => {
    const instance = await open()
    instance.services.sessionQuery = {
      observeSession: async id => ({ header: { id, agentPreset: 'standard' }, [Symbol.dispose]() {} }),
    }
    return instance
  }
  const other = await cold(await device(t))
  await other.access(sessionId)
  const next = await cold(start)
  assert.deepEqual(await next.rpc('reuse-access', { sessionId }), { blocked: true })
  const auth = await next.access()
  assert.deepEqual(await next.read(auth), empty)
  forbidden(await next.read({ ...auth, sessionId }))
  await next.assemble({}, context, async () => ({ sections: [], contexts: [] }))
  await next.access(sessionId)
  assert.deepEqual(await next.read(auth), empty)
  next.close()
  const reopened = await cold(start)
  await reopened.access(sessionId)
})
