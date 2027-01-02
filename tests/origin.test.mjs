import assert from 'node:assert/strict'
import { createVault } from './browser/vault.mjs'
import { test } from 'node:test'
import { CardRegistry, Library, originOf } from '../lib/core.js'

const scope = 'weekly'
const card = (node, time = 1700000000000, part = '0:0', source = '同一份内容') => ({
  id: Symbol(),
  node,
  time,
  part,
  frame: { source, page: false, streaming: false, override: '' },
})

test('同批挂载与卸载只合并行通知，权限变更立即送达', async () => {
  const registry = new CardRegistry()
  let calls = 0
  registry.subscribe(() => calls++)
  const release = Array.from({ length: 150 }, () => registry.register(card(), scope, {}))
  assert.equal(registry.size(scope), 150)
  assert.equal(calls, 0)
  await Promise.resolve()
  assert.equal(calls, 1)
  for (const remove of release) remove()
  assert.equal(registry.size(scope), 0)
  await Promise.resolve()
  assert.equal(calls, 2)
  registry.register(card(), scope, {})
  registry.notify()
  assert.equal(calls, 3)
  await Promise.resolve()
  assert.equal(calls, 3)
})

test('时间回溯要求当前会话内的时间、位置、内容唯一，编辑器副本按原标识定位', () => {
  const registry = new CardRegistry()
  const current = card()
  const remove = registry.register(current, scope, {})
  const copy = { ...current, frame: { ...current.frame } }
  registry.register(card(), 'another', {})
  registry.register(card(undefined, 1700000000001), scope, {})
  registry.register(card(undefined, undefined, '0:1'), scope, {})
  registry.register(card(undefined, undefined, undefined, '另一份内容'), scope, {})
  assert.equal(registry.unambiguous(copy), true)
  const twin = card()
  registry.register(twin, scope, {})
  assert.equal(registry.unambiguous(copy), false)
  assert.equal(registry.unambiguous(twin), false)
  remove()
  assert.equal(registry.unambiguous(copy), false)
  assert.equal(registry.unambiguous(twin), true)
})

test('回溯优先采用原消息标识，不把另一个节点和一个匿名阅读块误当成唯一来源', () => {
  const registry = new CardRegistry()
  const original = card('first')
  const saved = { scope, edition: { origin: JSON.parse(JSON.stringify(originOf(original))) } }
  const anonymous = card()
  registry.register(anonymous, scope, {})
  assert.equal(registry.source(saved), anonymous)
  registry.register(card('other'), scope, {})
  assert.equal(registry.source(saved), undefined)
  registry.register(original, scope, {})
  assert.equal(registry.source(saved), original)
  assert.equal(registry.source({ scope, edition: { origin: originOf(anonymous) } }), anonymous)
})

function fixture() {
  const db = createVault()
  const registry = new CardRegistry()
  const open = () =>
    new Library(
      db.call(),
      () => {},
      undefined,
      c => registry.unambiguous(c),
    )
  return { registry, open }
}

test('阅读分块相同时另存两期不会错并为分支，刷新后不指向剩余的同名卡', async () => {
  const { registry, open } = fixture()
  const first = card()
  const second = card()
  const remove = registry.register(first, scope, {})
  registry.register(second, scope, {})
  const library = open()
  const access = await library.access(scope)
  const save = (id, issue, base) =>
    library.save(access, { id, issue, base: { ...base }, title: '周报', source: id, summary: '' })
  const a = await save('a', 13, first)
  assert.equal(a.edition.origin.stamp, undefined)
  assert.equal(library.rootIssue(first), 12)
  assert.equal(library.rootIssue(second), undefined)
  const b = await save('b', 7, second)
  assert.notEqual(a.edition.series, b.edition.series)
  assert.equal(b.edition.branch, undefined)
  assert.equal(registry.source(b), second)
  const fork = await save('fork', 13, first)
  assert.equal(fork.edition.series, a.edition.series)
  assert.equal(fork.edition.branch, 1)
  remove()
  assert.equal(registry.source(a), undefined)
  const fresh = open()
  await fresh.access(scope)
  const saved = fresh.saved(scope).find(item => item.edition.id === 'a')
  assert.ok(saved)
  assert.equal(registry.source(saved), undefined)
})

test('分次加载的两条系列不能同时回溯到一个匿名阅读块，同系列分支仍可定位', async () => {
  const { registry, open } = fixture()
  const library = open()
  const access = await library.access(scope)
  const save = (id, base) =>
    library.save(access, { id, issue: 13, base, title: '周报', source: id, summary: '' })
  const a = card('first')
  const leave = registry.register(a, scope, {})
  const first = await save('first', a)
  const fork = await save('fork', a)
  leave()
  const reader = new CardRegistry(key => library.saved(key))
  const block = card()
  reader.register(block, scope, {})
  assert.equal(reader.source(first), block)
  assert.equal(reader.source(fork), block)

  // Each source was the only mounted message at save time.
  const b = card('second')
  registry.register(b, scope, {})
  const second = await save('second', b)
  assert.notEqual(first.edition.series, second.edition.series)
  assert.equal(first.edition.origin.stamp, second.edition.origin.stamp)
  assert.equal(reader.source(first), undefined)
  assert.equal(reader.source(second), undefined)
  assert.equal(reader.source({ scope, edition: { origin: originOf(block) } }), block)

  const fresh = open()
  await fresh.access(scope)
  const restored = new CardRegistry(key => fresh.saved(key))
  restored.register(card(), scope, {})
  const saved = fresh.saved(scope)
  assert.equal(saved.length, 3)
  for (const item of saved) assert.equal(restored.source(item), undefined)
  const exact = card('first')
  restored.register(exact, scope, {})
  for (const item of saved)
    assert.equal(restored.source(item), item.edition.id === 'second' ? undefined : exact)
})

test('同一时间的卡片仍可通过原消息标识在刷新后回溯', async () => {
  const { registry, open } = fixture()
  const original = card('first')
  const other = card('second')
  const remove = registry.register(original, scope, {})
  registry.register(other, scope, {})
  const library = open()
  const access = await library.access(scope)
  const saved = await library.save(access, {
    id: 'report',
    base: original,
    issue: 13,
    title: '周报',
    source: '本期内容',
    summary: '',
  })
  assert.ok(saved.edition.origin.node)
  assert.equal(saved.edition.origin.stamp, undefined)
  remove()
  const fresh = open()
  await fresh.access(scope)
  const [edition] = fresh.saved(scope)
  assert.equal(registry.source(edition), undefined)
  const remounted = card('first')
  registry.register(remounted, scope, {})
  assert.equal(registry.source(edition), remounted)
  assert.equal(fresh.rootIssue(remounted), 12)
  assert.equal(fresh.rootIssue(other), undefined)
})
