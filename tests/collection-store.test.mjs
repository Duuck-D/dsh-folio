import assert from 'node:assert/strict'
import test from 'node:test'
import { setImmediate as turn } from 'node:timers/promises'
import { CollectionStore, VaultConflict, workReference } from '../lib/core.js'
import { createVault } from './browser/vault.mjs'

const sample = (n = 1) => ({
  id: n.toString(16).padStart(32, '0'),
  key: 'edition-' + n,
  created: 1700000000000 + n,
  updated: 1700000000000 + n,
  revision: 1,
  title: '小鲸来信',
  tags: ['鲸'],
  category: '周报',
  summary: '本期记录',
  metrics: ['投递量'],
  sourceName: '邮局',
  origin: { scope: 'opaque', node: 'msg', edition: 'entry-' + n },
  series: 'whale',
  issue: 12 + n,
  branch: 1,
  parent: 'edition-' + (n - 1),
})
const card = (source = '<p>独立副本</p>') => ({
  source,
  override: 'ink',
  personal: { label: '靛青', css: '.tag{color:navy}' },
  page: false,
  streaming: false,
  catalog: { secret: '临时授权' },
})
const libraryId = 'sample-instance'
const noop = async () => {}
function store(
  host,
  {
    scope = 'first',
    authorize = noop,
    job = new AbortController(),
    call = host.call(libraryId),
    id = libraryId,
  } = {},
) {
  return new CollectionStore(call, { scope, libraryId: id, blocked: false }, authorize, job.signal)
}
function fixture() {
  const host = createVault()
  const entries = namespace => host.entries(namespace, libraryId)
  return {
    host,
    entries,
    a: store(host),
    b: store(host, { scope: 'second' }),
    counts: () => ['works', 'frames'].map(namespace => entries(namespace).length),
    put: entry => host.put(entry, libraryId),
    remove: entry => host.remove(entry, libraryId),
    revision: () => host.revision(libraryId),
  }
}
async function race(jobs, expected) {
  const outcomes = await Promise.allSettled(jobs)
  assert.equal(outcomes.filter(x => x.status === 'fulfilled').length, 1, JSON.stringify(outcomes))
  assert.match(outcomes.find(x => x.status === 'rejected').reason.message, expected)
}
const stale = /已被修改或删除/
const duplicate = /已在作品库中/

test('多个设备共享作品库，并发收录去重，编辑、解除来源及删除受版本保护', async () => {
  const { a, b, counts } = fixture()
  const save = (db, n) => db.add({ ...sample(), id: sample(n).id }, card())
  await race([save(a, 1), save(b, 2)], duplicate)
  assert.deepEqual(counts(), [1, 1])
  const [saved] = await a.list()
  const edit = (db, title) => db.update({ ...saved, title, category: '月报', tags: ['鲸', '岛'] })
  await race([edit(a, '甲'), edit(b, '乙')], stale)
  const [updated] = await b.list()
  assert.equal(updated.revision, 2)
  assert.ok(updated.updated > saved.updated)
  assert.ok(['甲', '乙'].includes(updated.title))
  assert.deepEqual(updated.tags, ['鲸', '岛'])
  await assert.rejects(a.read(saved), stale)
  await assert.rejects(b.remove(saved), stale)
  const detached = await a.update({
    ...updated,
    key: 'local-' + updated.id,
    origin: undefined,
    series: undefined,
    parent: undefined,
    branch: undefined,
    sourceName: '',
  })
  assert.equal(detached.issue, saved.issue)
  assert.equal(detached.revision, 3)
  assert.ok(!detached.origin && !detached.series && !detached.parent && !detached.branch)
  assert.equal((await b.read(detached)).source, '<p>独立副本</p>')
  await b.remove(await save(a, 3))
  await a.remove(detached)
  assert.deepEqual(counts(), [0, 0])

  const unnumbered = await a.add(
    {
      ...sample(4),
      issue: undefined,
      series: undefined,
      branch: undefined,
      parent: undefined,
      origin: { scope: 'opaque', node: 'msg' },
    },
    card(),
  )
  const view = { ...unnumbered, issue: 12, series: unnumbered.key }
  assert.equal((await b.read(view)).source, '<p>独立副本</p>')
  assert.deepEqual(await b.list(), [unnumbered])
  await assert.rejects(b.update(view), /核对/)
  await a.remove(view)
})

test('相同标识和版本号的作品被回导替换后，旧窗口不可读写、删除、派生或通过导出复核', async () => {
  for (const change of ['改名', '正文']) {
    const { a, b, counts, revision } = fixture()
    const original = await a.add(sample(), card())
    const [listed] = await a.list()
    const [base] = await b.list()
    const work = change === '改名' ? { ...base, title: '另一台电脑的备份' } : base
    const frame = change === '正文' ? card('<p>回导后的正文</p>') : card()
    await b.remove(base)
    await b.addMany([{ work, frame }], undefined, { revision: revision(), changes: [] })
    for (const operation of [
      () => a.read(original),
      () => a.verifyCopies([listed], new AbortController().signal),
      () => a.add(sample(2), card(), undefined, listed),
      () => a.update({ ...listed, title: '旧窗口修改' }),
      () => a.remove(original),
    ])
      await assert.rejects(operation, stale)
    assert.deepEqual(counts(), [1, 1])
    const [current] = await b.list()
    const updated = await b.update({ ...current, category: '核对后保存' })
    assert.equal(updated.title, work.title)
    assert.equal(updated.revision, 2)
    assert.equal((await a.read(updated)).source, frame.source)
    await b.remove(updated)
    assert.deepEqual(counts(), [0, 0])
  }
})

test('批量收录仅跳过同一期的完整副本，冲突、损坏或恢复时抢写均不部分保存', async () => {
  const { a, b, counts, remove, revision } = fixture()
  const previous = await b.add(sample(2), card())
  const batch = (db, work = {}, frame = {}, restore = false) =>
    db.addMany(
      [
        { work: sample(), frame: card() },
        { work: { ...sample(2), id: sample(3).id, ...work }, frame: { ...card(), ...frame } },
      ],
      undefined,
      restore ? { revision: revision(), changes: [] } : undefined,
    )
  for (const [work, frame] of [
    [{ origin: { ...previous.origin, scope: 'other' } }, {}],
    [{ origin: { ...previous.origin, edition: 'another' } }, {}],
    [{ branch: 2 }, {}],
    [{}, { source: '<p>读数不同</p>' }],
    [{}, { override: 'night' }],
  ]) {
    await assert.rejects(batch(a, work, frame), /第 14 期.*不一致/)
    assert.deepEqual(await b.list(), [previous])
    assert.deepEqual(counts(), [1, 1])
  }
  await assert.rejects(batch(a, {}, {}, true), duplicate)
  await Promise.all([batch(a), batch(b)])
  assert.deepEqual(
    (await b.list()).map(work => work.issue),
    [14, 13],
  )
  assert.deepEqual(counts(), [2, 2])
  assert.equal(revision(), 2)
  await b.remove(sample())
  remove({ namespace: 'frames', id: sample(2).id })
  await assert.rejects(batch(a), /损坏/)
  assert.deepEqual(counts(), [1, 0])
})

test('同一提交恢复作品、模板、期次和星标，没有作品也能导入，冲突后必须重新预览', async () => {
  const { a, b, host, entries, counts, revision, put } = fixture()
  const template = { op: 'put', namespace: 'templates', id: 'sample', value: { name: '底稿' } }
  const issue = { op: 'put', namespace: 'editions', scope: 'session', id: 'sample', value: { issue: 9 } }
  const star = { op: 'put', namespace: 'stars', scope: 'session', id: 'star1', value: true }
  const rows = [{ work: sample(), frame: card() }]
  const plan = { revision: 0, changes: [template, issue, star] }
  await b.add(sample(2), card())
  await assert.rejects(a.addMany(rows, undefined, plan), VaultConflict)
  assert.deepEqual(counts(), [1, 1])
  assert.equal(entries('stars').length, 0)
  const other = { ...star, id: 'unrelated' }
  let attempts = 0
  host.before = ({ method }) => {
    if (method === 'vault-commit') {
      attempts++
      put(other)
    }
  }
  await assert.rejects(a.addMany(rows, undefined, { ...plan, revision: revision() }), VaultConflict)
  assert.equal(attempts, 1)
  assert.deepEqual(counts(), [1, 1])
  assert.deepEqual(entries('templates'), [])
  host.before = null
  const snapshot = await a.restoreIndex()
  await a.addMany(rows, undefined, { ...plan, revision: snapshot.revision })
  assert.equal(revision(), snapshot.revision + 1)
  assert.deepEqual(
    host.calls.at(-1).request.changes.map(change => change.namespace),
    ['works', 'frames', 'templates', 'editions', 'stars'],
  )
  assert.deepEqual(counts(), [2, 2])
  assert.equal(entries('templates').length, 1)
  assert.equal(entries('editions').length, 1)
  assert.equal(entries('stars').length, 2)
  await b.addMany([], undefined, { revision: revision(), changes: [{ ...star, id: 'star2' }] })
  assert.equal(entries('stars').length, 3)
})

test('保存独立新版在同一版本核验原作，过期或已删除的版本不能复活', async () => {
  const { a, b, counts } = fixture()
  const base = await a.add(sample(), card())
  const add = (parent, n) => a.add(sample(n), card('<p>新版本</p>'), undefined, parent)
  const updated = await b.update({ ...base, title: '另一窗口已改名' })
  await assert.rejects(add(base, 2), stale)
  const saved = await add(updated, 2)
  assert.deepEqual(counts(), [2, 2])
  await b.remove(updated)
  await assert.rejects(add(updated, 3), stale)
  assert.deepEqual(counts(), [1, 1])
  assert.equal((await a.read(saved)).source, '<p>新版本</p>')
  await b.remove(saved)
  assert.deepEqual(counts(), [0, 0])
})

test('对话与独立阅读同时收录只写一份，允许同一时间的不同消息', async () => {
  const collect = (db, n, node) => {
    const row = sample(n)
    const original = { id: Symbol(), node, part: 'same', time: 1730000000000, frame: card() }
    return db.add({ ...row, ...workReference('scope', original, true, [], row.id, 12) }, card())
  }
  for (const [first, second] of [
    ['message', undefined],
    [undefined, 'message'],
  ]) {
    const { a, b, counts } = fixture()
    await race([collect(a, 1, first), collect(b, 2, second)], duplicate)
    assert.deepEqual(counts(), [1, 1])
  }
  const { a, b, counts } = fixture()
  await Promise.all([collect(a, 1, 'nodeA'), collect(b, 2, 'nodeB')])
  assert.deepEqual(counts(), [2, 2])
})

test('跨会话读取同一实例的静态副本，大列表只读元数据，正文按需加载，删除不动星标', async () => {
  const { a, b, host, counts, put, entries } = fixture()
  put({ namespace: 'stars', scope: 'session', id: 'saved', value: true })
  await Promise.all(
    Array.from({ length: 100 }, (_, i) =>
      a.add({ ...sample(i + 1), sessionId: '原会话标识' }, card('<p>正文' + i + '</p>' + 'x'.repeat(16384))),
    ),
  )
  a.close()
  const before = host.calls.length
  const list = await b.list()
  assert.deepEqual(
    host.calls.slice(before).map(call => call.request),
    [{ op: 'list', namespace: 'works' }],
  )
  assert.equal(list.length, 100)
  assert.equal(list[0].issue, 112)
  assert.doesNotMatch(JSON.stringify(list), /正文|原会话标识/)
  const frame = await b.read(sample())
  assert.ok(frame.source.startsWith('<p>正文0</p>'))
  assert.equal(frame.page, false)
  assert.equal(frame.streaming, false)
  assert.equal(frame.personal.label, '靛青')
  assert.equal(frame.catalog, undefined)
  assert.doesNotMatch(JSON.stringify(entries('works')), /正文|原会话标识/)
  assert.doesNotMatch(JSON.stringify(entries('frames')), /临时授权/)
  await b.remove(sample())
  assert.deepEqual(counts(), [99, 99])
  assert.equal(entries('stars').length, 1)
  for (const call of host.calls) {
    assert.equal(call.expectedLibraryId, libraryId)
    assert.equal(Object.hasOwn(call, 'expectedOwner'), false)
  }
})

test('权限检查、写入和删除中途取消或存储失败，原记录保持完整', async () => {
  const { a, host, counts } = fixture()
  const original = await a.add(sample(), card())
  const denied = store(host, {
    authorize: async () => {
      throw Error('权限已撤销')
    },
  })
  await assert.rejects(denied.remove(original), /权限已撤销/)
  const pending = new AbortController()
  const closed = store(host, { job: pending, authorize: async () => pending.abort() })
  await assert.rejects(closed.update({ ...original, title: '迟到的修改' }), /切换/)
  for (const add of [true, false]) {
    for (const fail of ['abort', 'cancel', 'quota']) {
      const job = new AbortController()
      const intent = new AbortController()
      const db = store(host, { job })
      host.before = ({ method }) => {
        if (method !== 'vault-commit') return
        if (fail === 'abort') job.abort()
        else if (fail === 'cancel') intent.abort()
        else throw Error('实例空间不足')
      }
      await assert.rejects(
        add ? db.add(sample(2), card(), intent.signal) : db.remove(original, intent.signal),
        fail === 'abort' ? /切换/ : fail === 'cancel' ? /取消/ : /空间不足/,
      )
      db.close()
      assert.deepEqual(counts(), [1, 1])
      assert.deepEqual(await a.list(), [original])
      assert.equal((await a.read(original)).source, '<p>独立副本</p>')
    }
  }
  host.before = null
  await a.add(sample(2), card())
  assert.deepEqual(counts(), [2, 2])
})

test('无效字段、不允许的重写与单条损坏不污染其他作品', async () => {
  const { a, host, counts, entries, put } = fixture()
  for (const patch of [
    { title: '  ' },
    { tags: [' '] },
    { metrics: Array(33).fill('a') },
    { origin: { scope: '../private' } },
    { issue: -1 },
    { revision: 2 },
    { id: 'a' },
  ])
    await assert.rejects(a.add({ ...sample(), ...patch }, card()), /核对/)
  for (const patch of [
    { source: ' ' },
    { page: true },
    { streaming: true },
    { override: 'x'.repeat(513) },
    { personal: { label: '样'.repeat(513), css: '' } },
    { personal: { label: '样', css: 'x'.repeat(1024 * 1024 + 1) } },
    { personal: { label: '远程', css: '@import "https://invalid.test";' } },
  ])
    await assert.rejects(a.add(sample(), { ...card(), ...patch }), /损坏/)
  assert.equal(host.calls.length, 0)
  await Promise.all([1, 2, 3].map(n => a.add(sample(n), card())))
  for (const patch of [{ key: 'forged' }, { summary: '擅改' }, { issue: 14 }, { origin: { scope: 'other' } }])
    await assert.rejects(a.update({ ...sample(), ...patch }), /核对/)
  const [broken] = entries('works')
  broken.metadata.work.title = '篡改标题'
  put(broken)
  const [, body] = entries('frames')
  body.value.source = '<p>被替换</p>'
  put(body)
  assert.deepEqual(
    (await a.list()).map(w => w.issue),
    [15, 14],
  )
  assert.equal((await a.listWithStatus()).damaged, 1)
  await assert.rejects(a.read(sample(2)), /损坏/)
  assert.equal((await a.read(sample(3))).source, '<p>独立副本</p>')
  assert.deepEqual(counts(), [3, 3])
  await a.remove(sample(2))
  assert.deepEqual(counts(), [2, 2])
})

test('恢复预览保留坏索引占用的标识和来源键，也保留残存的正文', async () => {
  const { a, b, host, put, remove, entries, counts } = fixture()
  await a.add(sample(), card())
  await a.add(sample(2), card())
  const [broken, orphan] = entries('works')
  broken.metadata.check = 'broken'
  put(broken)
  remove(entries('frames')[0])
  remove(orphan)
  const before = host.calls.length
  const { works, occupied } = await b.restoreIndex()
  assert.deepEqual(
    host.calls.slice(before).map(call => call.request),
    [
      { op: 'list', namespace: 'works' },
      { op: 'list', namespace: 'frames' },
    ],
  )
  assert.equal(works.length, 0)
  assert.equal(occupied({ ...sample(3), id: sample().id }), true)
  assert.equal(occupied({ ...sample(3), key: sample().key }), true)
  assert.equal(occupied(sample(2)), true)
  assert.equal(occupied(sample(3)), false)
  await assert.rejects(b.add(sample(2), card()), duplicate)
  assert.deepEqual(counts(), [1, 1])
})

test('实例离线恢复可重试，旧实例、空标识、关闭和切换后的迟到响应不可用', async () => {
  const { a, host } = fixture()
  host.before = () => {
    throw Error('服务暂不可用')
  }
  await assert.rejects(a.list(), /暂不可用/)
  host.before = null
  assert.deepEqual(await a.list(), [])
  await a.add(sample(), card())
  await assert.rejects(store(host, { id: 'previous-instance' }).list())
  await assert.rejects(store(host, { id: '' }).list(), /切换/)
  const job = new AbortController()
  const slow = store(host, { job })
  const { promise, resolve } = Promise.withResolvers()
  host.before = () => promise
  const read = slow.read(sample())
  job.abort()
  resolve()
  await assert.rejects(read, /切换/)
  a.close()
  await assert.rejects(a.remove(sample()), /切换/)
})

function browser(t) {
  const win = Object.assign(new EventTarget(), { setInterval: () => 1, clearInterval: () => {} })
  for (const [name, value] of Object.entries({
    window: win,
    document: new EventTarget(),
    BroadcastChannel: undefined,
  })) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => (old ? Object.defineProperty(globalThis, name, old) : delete globalThis[name]))
  }
  return win
}

test('其他设备写入不依赖浏览器通知，重新聚焦后刷新，关闭时停止订阅', async t => {
  const win = browser(t)
  const { a, b } = fixture()
  let notices = 0
  const unsubscribe = a.subscribe(() => notices++)
  assert.deepEqual(await a.list(), [])
  await turn()
  await b.add(sample(), card())
  win.dispatchEvent(new Event('focus'))
  await turn()
  assert.equal(notices, 1)
  assert.equal((await a.list()).length, 1)
  unsubscribe()
  await b.remove(sample())
  win.dispatchEvent(new Event('focus'))
  await turn()
  assert.equal(notices, 1)
  a.close()
  b.close()
})

test('批量复核按输入顺序配对，限制单次读取数量，遇到换版、损坏或取消立即停止', async () => {
  const { a, b, host, entries, put } = fixture()
  const copies = Array.from({ length: 53 }, (_, i) => ({ work: sample(i + 1), frame: card('正文' + (i + 1)) }))
  await a.addMany(copies)
  const list = await b.list()
  const order = [list[2], list[0], list[2], list[1]]
  const batch = await b.readBatch(order)
  assert.equal(host.calls.at(-1).request.keys.length, 6)
  assert.equal(batch.revision, 1)
  assert.deepEqual(
    batch.frames.map(frame => frame.source),
    ['正文51', '正文53', '正文51', '正文52'],
  )
  const keysSince = offset =>
    host.calls
      .slice(offset)
      .filter(call => call.request.op === 'get')
      .map(call => call.request.keys.length)
  const start = host.calls.length
  const intent = new AbortController()
  await b.verifyCopies(list, intent.signal)
  assert.deepEqual(keysSince(start), [48, 48, 10])
  const previous = host.calls.length
  await b.addMany(copies)
  assert.deepEqual(keysSince(previous), [48, 48, 10])
  let reads = 0
  host.before = ({ request }) => {
    if (request.op === 'get' && ++reads === 2)
      put({ namespace: 'stars', scope: 'session', id: 'new', value: true })
  }
  await assert.rejects(b.verifyCopies(list, intent.signal), VaultConflict)
  assert.equal(reads, 2)
  reads = 0
  host.before = ({ request }) => {
    if (request.op === 'get' && ++reads === 2) intent.abort()
  }
  await assert.rejects(b.verifyCopies(list, intent.signal), /取消/)
  assert.equal(reads, 2)
  host.before = null
  const body = entries('frames').find(item => item.id === list[1].id)
  body.value.source = '损坏副本'
  put(body)
  await assert.rejects(b.readBatch(order), /损坏/)
  assert.equal((await b.read(list[0])).source, '正文53')
})

test('同批缩略图按上限合并，逐件处理损坏、过期和关闭', async () => {
  const { a, b, host, remove } = fixture()
  await a.addMany(Array.from({ length: 36 }, (_, i) => ({ work: sample(i + 1), frame: card(String(i + 1)) })))
  const rows = await a.list()
  remove({ namespace: 'frames', id: rows[1].id })
  await b.update({ ...rows[2], title: '改名' })
  const start = host.calls.length
  const results = await Promise.allSettled(rows.map(row => a.readPreview(row)))
  assert.deepEqual(
    host.calls.slice(start).map(c => c.request.keys.length),
    [48, 24],
  )
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 34)
  assert.equal(results[0].value.source, '36')
  assert.equal(results.at(-1).value.source, '1')
  assert.match(results[1].reason.message, /损坏/)
  assert.match(results[2].reason.message, stale)
  const preview = a.readPreview(rows[0])
  a.close()
  await assert.rejects(preview, /切换/)
  assert.equal(host.calls.length, start + 2)
})

test('本页提交、无关域及显式刷新不重拉列表，离线后同版本仍重试', async t => {
  const { host, b, put } = fixture()
  const rpc = host.call(libraryId)
  const domains = { works: 0, templates: 0, stars: 0, editions: 0 }
  const a = store(host, {
    call: async (...args) => {
      const result = await rpc(...args)
      return args[1].request.op === 'revision' ? { ...result, domains: { ...domains } } : result
    },
  })
  const focus = async () => {
    win.dispatchEvent(new Event('focus'))
    await turn()
  }
  t.after(() => {
    a.close()
    b.close()
  })
  const win = browser(t)
  let notices = 0
  a.subscribe(() => notices++)
  await a.list()
  await turn()
  await a.add(sample(), card())
  domains.works = 1
  await focus()
  await a.list()
  domains.stars = put({ namespace: 'stars', scope: 'another', id: 'favor', value: true })
  await focus()
  assert.equal(notices, 0)
  await b.add(sample(2), card())
  domains.works = 3
  await a.list()
  await focus()
  assert.equal(notices, 0)
  await b.add(sample(3), card())
  domains.works = 4
  await focus()
  assert.equal(notices, 1)
  await a.list()
  host.before = () => {
    throw Error('离线')
  }
  await focus()
  assert.equal(notices, 2)
  host.before = null
  await focus()
  assert.equal(notices, 3)
})
