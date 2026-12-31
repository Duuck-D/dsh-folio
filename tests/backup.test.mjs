import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { openVault } from '../lib/index.js'
import {
  CollectionStore,
  checkSelection,
  createBackup,
  inventory,
  payloadSize,
  planRestore,
  restore,
} from '../lib/core.js'
import { createVault } from './browser/vault.mjs'

const signal = new AbortController().signal
const source = '<p>一张卡</p>'
const frame = { source, override: '', page: false, streaming: false }
const template = { id: 't1', name: '样式', created: 1, category: '', source }
const edition = {
  id: 'e1',
  title: '第 2 期',
  created: 2,
  series: 's1',
  issue: 2,
  parent: 'e0',
  parentIssue: 1,
  branch: 1,
  summary: '',
  override: '',
  source,
}
const star = { scope: 'a-b', id: 'm-n' }
const records = { templates: [template], editions: [{ scope: star.scope, record: edition }], stars: [star] }
const empty = { templates: [], editions: [], stars: [] }
const work = (i = 1) => ({
  id: i.toString(16).padStart(32, '0'),
  key: 'work-' + i,
  created: i,
  updated: i,
  revision: 1,
  title: '标题 ' + i,
  tags: [],
  category: '',
  summary: '',
  metrics: [],
  sourceName: '周刊',
  origin: { scope: 'a-b', edition: 'e' + i },
})
const file = data => new File([JSON.stringify(data)], 'backup.json')
const data = {
  format: 'dsh-folio-backup',
  version: 2,
  created: 1,
  works: [{ work: work(), frame }],
  ...records,
}
// The real HTML sanitizer runs in the browser scenarios. These tests cover
// serialization, scope, conflicts and the transaction boundary independently.
const engine = {
  staticCard(source) {
    return {
      outerHTML: source,
      textContent: source,
      querySelectorAll: () => [],
      getAttributeNames: () => [],
      cloneNode() {
        return this
      },
    }
  },
}
function fixture(libraryId = 'library-a') {
  const host = createVault()
  const store = new CollectionStore(
    host.call(libraryId),
    { scope: 'private-session-id', libraryId, blocked: false },
    async () => {},
    new AbortController().signal,
  )
  const preview = input => planRestore(store, input, engine, signal)
  const commits = () => host.calls.filter(call => call.method === 'vault-commit')
  return { store, host, preview, commits }
}

test('备份能跨实例恢复四类记录，预览只读，确认后一次提交，不带会话或库身份', async () => {
  const { store, host } = fixture()
  await store.add(work(), frame)
  host.put({ namespace: 'templates', id: template.id, value: template })
  host.put({ namespace: 'editions', scope: star.scope, id: edition.id, value: edition })
  host.put({ namespace: 'stars', ...star, value: true })
  const saved = await inventory(store, signal)
  assert.equal(saved.damaged, 0)
  const { parts } = await createBackup(store, await store.list(), saved.records, true, signal)
  assert.equal(parts.length, 1)
  assert.equal(parts[0].count, 4)
  const raw = await parts[0].blob.text()
  assert.doesNotMatch(raw, /private-session-id|library-a|account|libraryId/)
  const parsed = JSON.parse(raw)
  assert.deepEqual(parsed, { ...data, created: parsed.created })
  const other = fixture('another-library')
  const plan = await other.preview(parts[0].blob)
  assert.equal(other.commits().length, 0)
  assert.deepEqual(
    plan.rows.map(r => r.state),
    Array(4).fill('新增'),
  )
  await restore(other.store, plan, signal)
  assert.deepEqual(
    other.commits().map(c => c.request.changes.map(x => x.namespace)),
    [['works', 'frames', 'templates', 'editions', 'stars']],
  )
  const duplicate = await other.preview(parts[0].blob)
  assert.deepEqual(
    duplicate.rows.map(r => r.state),
    Array(4).fill('相同'),
  )
  await restore(other.store, duplicate, signal)
  assert.equal(other.commits().length, 1)
  const detached = await createBackup(store, await store.list(), empty, false, signal)
  const [row] = JSON.parse(await detached.parts[0].blob.text()).works
  assert.equal(row.work.origin, undefined)
  assert.equal(row.work.sourceName, '')
  assert.ok((await store.list())[0].origin)
})

test('只补缺失项，已存在、损坏和冲突的资料不会被覆盖，星标按原会话区分', async () => {
  const { store, host, preview, commits } = fixture()
  await store.add({ ...work(), title: '现有版本' }, frame)
  host.put({ namespace: 'templates', id: template.id, value: null })
  host.put({ namespace: 'editions', id: edition.id, scope: star.scope, value: edition })
  host.put({ namespace: 'stars', ...star, scope: 'x-y', value: true })
  assert.equal((await inventory(store, signal)).damaged, 1)
  const plan = await preview(file(data))
  assert.deepEqual(
    plan.rows.map(r => r.state),
    ['冲突', '冲突', '相同', '新增'],
  )
  await restore(store, plan, signal)
  assert.deepEqual(commits().at(-1).request.changes, [{ op: 'put', namespace: 'stars', ...star, value: true }])
  assert.equal(host.entries('templates')[0].value, null)
  assert.equal((await store.list())[0].title, '现有版本')
  assert.deepEqual(
    host
      .entries('stars')
      .map(x => x.scope)
      .sort(),
    ['a-b', 'x-y'],
  )
})

test('预览后库变化、提交时并发和容量不足都不会留下部分恢复结果', async () => {
  for (const at of ['preview', 'commit', 'quota']) {
    const { store, host, preview, commits } = fixture()
    const plan = await preview(file(data))
    const change = () => host.put({ namespace: 'stars', ...star, value: true })
    if (at === 'preview') change()
    else
      host.before = ({ method }) => {
        if (method !== 'vault-commit') return
        if (at === 'quota') throw Error('空间不足')
        change()
      }
    await assert.rejects(restore(store, plan, signal), at === 'quota' ? /空间不足/ : /变化/)
    assert.equal(commits().length, at === 'preview' ? 0 : 1)
    for (const name of ['works', 'frames', 'editions', 'templates']) assert.equal(host.entries(name).length, 0)
    assert.equal(host.entries('stars').length, at === 'quota' ? 0 : 1)
  }
})

test('拒绝错误格式、超限、伪造路径、重复主键和损坏的静态副本', async () => {
  const { preview, commits } = fixture()
  await assert.rejects(preview({ size: 64 * 1024 * 1024 + 1 }), /64 MiB/)
  await assert.rejects(preview(file({ ...data, stars: Array(5001).fill(star) })), /5000/)
  await assert.rejects(preview(file({ ...data, version: 1 })), /不支持/)
  for (const patch of [
    { libraryId: 'other' },
    { account: 'old' },
    { editions: [{ scope: '../abc', record: edition }] },
    { stars: [{ ...star, id: ['a-b'] }] },
    { stars: [{ ...star, scope: 'not.a.digest' }] },
    { stars: [star, star] },
    { templates: [template, template] },
    { works: [{ work: work(), frame: { ...frame, page: true } }] },
    { works: [{ work: work(), frame: { ...frame, override: 'x'.repeat(513) } }] },
    { editions: [{ scope: star.scope, record: { ...edition, override: 'x'.repeat(513) } }] },
  ])
    await assert.rejects(preview(file({ ...data, ...patch })), /文件有误|重复标识|损坏/)
  assert.equal(commits().length, 0)
})

test('超过 5000 条时可分份逐一恢复，模板、期次和星标完整，预览不发送大请求', async () => {
  const { store, host, preview } = fixture()
  const stars = Array.from({ length: 5001 }, (_, i) => ({ ...star, id: 'n-' + i }))
  const { parts } = await createBackup(store, [], { ...records, stars }, true, signal)
  assert.deepEqual(
    parts.map(p => p.count),
    [5000, 3],
  )
  for (const { blob, count } of parts) {
    const plan = await preview(blob)
    assert.equal(plan.rows.length, count)
    await restore(store, plan, signal)
  }
  for (const call of host.calls.filter(c => c.method === 'vault-read'))
    assert.ok(Buffer.byteLength(JSON.stringify(call)) < 256 * 1024)
  assert.equal(host.entries('templates').length, 1)
  assert.equal(host.entries('editions').length, 1)
  assert.deepEqual(
    host.entries('stars').map(({ id, scope }) => ({ id, scope })),
    stars,
  )
})

test('统计、导出和判重都按批读取正文，跨批资料变动时中断', async () => {
  const { store, host, preview } = fixture()
  const copies = Array.from({ length: 100 }, (_, i) => ({ work: work(i + 1), frame }))
  await store.addMany(copies)
  const items = await store.list()
  async function batched(action) {
    host.calls.length = 0
    const result = await action()
    const groups = host.calls.filter(c => c.request.op === 'get').map(c => c.request.keys)
    assert.ok(groups.length > 1 && groups.length <= 5)
    assert.ok(groups.every(keys => keys.length <= 100))
    assert.equal(groups.flat().filter(k => k.namespace === 'frames').length, 100)
    return result
  }
  const total = await batched(() => payloadSize(store, items, empty, signal))
  assert.equal(
    total,
    copies.reduce(
      (size, row) =>
        size + Buffer.byteLength(JSON.stringify(row.work)) + Buffer.byteLength(JSON.stringify(frame)),
      0,
    ),
  )
  const { parts } = await batched(() => createBackup(store, items, empty, true, signal))
  const plan = await batched(() => preview(parts[0].blob))
  assert.equal(plan.rows.length, 100)
  assert.ok(plan.rows.every(row => row.state === '相同'))
  let reads = 0
  host.before = ({ request }) => {
    if (request.op === 'get' && ++reads === 2) host.put({ namespace: 'stars', ...star, value: true })
  }
  await assert.rejects(createBackup(store, items, empty, true, signal), /已变化/)
  assert.equal(reads, 2)
})

test('缺失正文阻止导出，恢复只把缺失的那一条判为冲突', async () => {
  const { store, host, preview } = fixture()
  await store.addMany([1, 2, 3].map(i => ({ work: work(i), frame })))
  const items = await store.list()
  const { parts } = await createBackup(store, items, empty, true, signal)
  host.remove({ namespace: 'frames', id: items[1].id })
  await assert.rejects(createBackup(store, items, empty, true, signal), /缺失或损坏/)
  const plan = await preview(parts[0].blob)
  assert.deepEqual(
    plan.rows.map(row => row.state),
    ['相同', '冲突', '相同'],
  )
  assert.equal(plan.works.length, 0)
})

test('导出复核使用库版本，未变时不重读正文，其他人修改时只复核已选资料', async () => {
  const { store, host } = fixture()
  const item = { namespace: 'templates', id: template.id, value: template }
  host.put(item)
  const initial = await inventory(store, signal)
  const selected = { templates: initial.records.templates }
  const verify = () => checkSelection(store, [], undefined, selected, initial.revision, signal)
  const values = () => host.calls.filter(c => c.request.values).map(c => c.request.namespace)
  host.calls.length = 0
  await verify()
  assert.deepEqual(values(), [])
  host.put({ namespace: 'stars', ...star, value: true })
  await verify()
  assert.deepEqual(values(), ['templates'])
  host.put({ ...item, value: { ...template, name: '其他设备刚改名' } })
  await assert.rejects(verify(), /记录已变化/)
  await assert.rejects(
    checkSelection(store, [], undefined, { stars: [] }, initial.revision, signal),
    /记录已变化/,
  )
})

test('真实 SQLite 恢复后关闭重开，另一会话可导出同一份资料', async t => {
  const home = await mkdtemp(join(tmpdir(), 'dsh-folio-backup-'))
  t.after(async () => rm(home, { recursive: true, force: true, maxRetries: 5 }))
  function connect(scope) {
    const vault = openVault(home)
    const call = async (method, { expectedLibraryId, sessionId, request }) => {
      assert.equal(expectedLibraryId, vault.libraryId)
      assert.equal(sessionId, scope)
      const input = JSON.parse(JSON.stringify(request))
      if (method === 'vault-read') return vault.read(input)
      assert.equal(method, 'vault-commit')
      return vault.commit(input)
    }
    const store = new CollectionStore(
      call,
      { scope, libraryId: vault.libraryId, blocked: false },
      async () => {},
      new AbortController().signal,
    )
    return {
      store,
      close() {
        store.close()
        vault.close()
      },
    }
  }
  const first = connect('会话 A')
  try {
    const plan = await planRestore(first.store, file(data), engine, signal)
    await restore(first.store, plan, signal)
  } finally {
    first.close()
  }
  const next = connect('会话 B')
  try {
    const { revision, records } = await inventory(next.store, signal)
    assert.equal(revision, 1)
    const saved = await createBackup(next.store, await next.store.list(), records, true, signal)
    assert.deepEqual(JSON.parse(await saved.parts[0].blob.text()), { ...data, created: saved.created })
  } finally {
    next.close()
  }
})
