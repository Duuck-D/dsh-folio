import assert from 'node:assert/strict'
import { createVault } from './browser/vault.mjs'
import { test } from 'node:test'
import { CardRegistry, Library, originOf, sameOrigin } from '../lib/core.js'

const scope = 'conversation-secret'
const base = (node = 'original-secret') => ({
  id: Symbol(),
  scope,
  node,
  time: 1700000000000,
  part: '0:1',
  title: '同名周报',
  frame: {
    source: '<h2>上期正文</h2>',
    page: false,
    streaming: false,
    override: 'ink',
    personal: { css: '.tag{color:navy}', label: '个人样式' },
    catalog: { trusted: '临时授权' },
  },
})
function draft(id, issue, card, source = '<b>' + issue + '</b>') {
  return { id, base: card, issue, source, title: '同名周报', summary: '本期更新' }
}
const template = { id: 'template', name: '明信片', category: '月报', source: '<b>空白</b>', created: 1 }

function fixture(t) {
  // No browser storage is available. Devices share only the host RPC.
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw Error('禁止读写浏览器存储')
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  const db = createVault()
  const fault = { read: false, write: false }
  const host = { libraryId: 'library-a', blocked: false, offline: false, closed: 0 }
  const calls = []
  const call = async (method, input, signal) => {
    calls.push([method, input])
    if (host.offline) throw Error('offline')
    if (method === 'reuse-access') {
      const { libraryId, blocked, delay } = host
      host.delay = undefined
      if (delay) await delay
      return { libraryId, blocked }
    }
    if ((method === 'vault-read' && fault.read) || (method === 'vault-commit' && fault.write))
      throw Error('DSH 存储不可用')
    return (await db.rpc(method, input, host, signal)).value
  }
  const open = (notify = () => {}) => new Library(call, notify, () => host.closed++)
  const rows = () =>
    ['library-a', 'library-b'].flatMap(id =>
      ['editions', 'templates', 'stars'].flatMap(namespace => db.entries(namespace, id)),
    )
  return { db, rows, host, calls, open, library: open(), fault }
}

test('两个设备同时从原卡和同一父期另存，重读冲突后分支、幂等性一致', async t => {
  const { library, open, rows, db } = fixture(t)
  const other = open()
  const [a, b] = await Promise.all([library.access(scope), other.access(scope)])
  const [first, second] = await Promise.all([
    library.save(a, draft('one', 13, base())),
    other.save(b, draft('two', 13, base())),
  ])
  assert.equal(first.edition.series, second.edition.series)
  assert.deepEqual([first, second].map(c => c.edition.branch ?? 0).sort(), [0, 1])
  const parent = [first, second].find(c => !c.edition.branch)
  const children = await Promise.all([
    library.save(a, draft('three', 14, parent)),
    other.save(b, draft('four', 14, parent)),
  ])
  assert.deepEqual(children.map(c => c.edition.branch ?? 0).sort(), [0, 2])
  assert.ok(children.every(c => c.edition.parent === parent.edition.id))
  const same = draft('same', 14, parent)
  const repeated = await Promise.all([library.save(a, same), other.save(b, same)])
  assert.equal(repeated[0].edition.branch, repeated[1].edition.branch)
  assert.equal(rows().length, 5)
  assert.equal(db.revision(), 5)
  assert.ok(db.calls.filter(c => c.method === 'vault-commit').length > 5)
})

test('多类记录的读取跨越一次提交时重读，界面只收到完整的同版本快照', async t => {
  const { db, open } = fixture(t)
  const seen = []
  const library = open(() =>
    seen.push(library.templates(library.status(scope) || { scope, libraryId: 'library-a' }).length),
  )
  db.before = ({ request }) => {
    if (request.namespace === 'stars') {
      db.before = null
      db.put({ namespace: 'templates', id: template.id, value: template })
    }
  }
  const access = await library.access(scope)
  assert.deepEqual(library.templates(access), [template])
  assert.ok(seen.length && seen.every(n => n === 1))
})

for (const cause of ['取消', '切换会话', '切换资料库']) {
  test('延迟提交期间' + cause + '，未生效的请求不得写入', async t => {
    const { library, host, db, rows } = fixture(t)
    const access = await library.access(scope)
    const queued = Promise.withResolvers()
    const release = Promise.withResolvers()
    db.before = ({ method }) => {
      if (method !== 'vault-commit') return
      queued.resolve()
      return release.promise
    }
    const job = new AbortController()
    const attempt = library.save(access, draft('late', 13, base()), job.signal)
    await queued.promise
    if (cause === '取消') job.abort()
    else if (cause === '切换会话') library.reset()
    else {
      host.libraryId = 'library-b'
      await library.access(scope)
    }
    release.resolve()
    await assert.rejects(attempt, /切换/)
    assert.equal(rows().length, 0)
  })
}

test('客户端已知 Bot 时断网也不能复用，工具栏生命周期与普通会话独立', async t => {
  const { library, host, rows, calls } = fixture(t)
  const access = await library.access(scope)
  await library.save(access, draft('prior', 13, base()))
  await library.saveTemplate(access, template)
  const other = await library.access('other')
  const gate = Promise.withResolvers()
  host.delay = gate.promise
  const pending = library.saveTemplate(access, { ...template, id: 'blocked' })
  const stop = library.markBot(scope)
  const duplicate = library.markBot(scope)
  const before = calls.length
  host.offline = true
  assert.equal((await library.access(scope)).blocked, true)
  assert.deepEqual(library.saved(scope), [])
  assert.deepEqual(library.templates(access), [])
  assert.deepEqual(library.templates(other), [template])
  await assert.rejects(library.save(access, draft('wrong', 13, base())), /不支持/)
  assert.equal(calls.length, before)
  stop()
  stop()
  assert.equal(library.isBot(scope), true)
  library.reset()
  assert.equal((await library.access(scope)).blocked, true)
  duplicate()
  assert.equal(library.isBot(scope), false)
  const offline = await library.access(scope)
  assert.equal(offline.blocked, false)
  assert.match(offline.problem, /导出/)
  gate.resolve()
  await assert.rejects(pending, /切换/)
  assert.equal(rows().length, 2)
  host.offline = false
  await library.access(scope)
  assert.equal(library.saved(scope).length, 1)
})

test('已被宿主明确拒绝的托管会话，在 RPC 恢复并重新授权前保持隔离', async t => {
  const { library, host } = fixture(t)
  host.blocked = true
  assert.equal((await library.access(scope)).blocked, true)
  host.offline = true
  assert.equal((await library.access(scope)).blocked, true)
  assert.equal((await library.access('other')).blocked, false)
  host.offline = false
  host.blocked = false
  assert.equal((await library.access(scope)).blocked, false)
})

test('连续保存、同号分支与刷新只创建独立快照，跨标签写入互不覆盖', async t => {
  const { library, host, rows: stored, open, calls } = fixture(t)
  const access = await library.access(scope)
  const original = base()
  const next = draft('next', 13, original)
  const [a, repeated] = await Promise.all([library.save(access, next), library.save(access, next)])
  assert.equal(a, repeated)
  assert.equal(stored().length, 1)
  const raw = stored()[0]
  assert.doesNotMatch(JSON.stringify(stored()), /上期正文|临时授权|original-secret|conversation-secret/)
  assert.equal(a.frame.override, 'ink')
  assert.deepEqual(a.frame.personal, original.frame.personal)
  assert.notEqual(a.frame.personal, original.frame.personal)
  assert.equal(a.frame.catalog, undefined)
  assert.equal(a.edition.parentIssue, 12)
  await assert.rejects(library.save(access, { ...next, source: '<b>覆盖</b>' }), /已经保存/)

  const other = open()
  const there = await other.access(scope)
  const b = await library.save(access, draft('next2', 14, a))
  const branch = await other.save(there, draft('again', 13, base(), '<b>分支</b>'))
  assert.equal(branch.edition.series, a.edition.series)
  assert.equal(branch.edition.branch, 1)
  const child = await other.save(there, draft('child', 14, branch))
  assert.equal(child.edition.branch, 1)
  assert.equal(child.edition.parent, 'again')
  const twin = await library.save(access, draft('twin', 13, base('other')))
  assert.notEqual(twin.edition.series, a.edition.series)
  assert.equal(library.rootIssue(original), 12)
  assert.equal(library.rootIssue({ ...base(), node: undefined }), undefined)
  await assert.rejects(library.save(access, draft('conflict', 2, original)), /上期期号/)
  assert.equal(library.saved(scope).length, 5)
  assert.deepEqual(stored()[0], raw)
  await library.remove(access, a)
  const fresh = open()
  await fresh.access(scope)
  const rows = fresh.saved(scope)
  assert.equal(rows.length, 4)
  const saved = rows.find(card => card.edition.id === b.edition.id)
  assert.equal(saved.edition.parent, 'next')
  assert.equal(saved.edition.rootIssue, 12)
  assert.equal(fresh.rootIssue(base()), 12)
  assert.deepEqual(saved.frame, b.frame)
  await assert.rejects(
    other.save(
      there,
      draft(
        'late',
        14,
        other.saved(scope).find(c => c.edition.id === 'next'),
      ),
    ),
    /上期记录已删除/,
  )
  assert.equal(host.closed, 0)
  for (const [method, input] of calls) {
    assert.equal(input.sessionId, scope)
    if (method === 'reuse-access') assert.deepEqual(input, { sessionId: scope })
    else assert.equal(input.expectedLibraryId, 'library-a')
  }
})

test('模板删除提交时另一设备替换同名模板，冲突后核对版式而不会误删', async t => {
  const { library, db } = fixture(t)
  const access = await library.access(scope)
  await library.saveTemplate(access, template)
  const changed = { ...template, source: '<p>新版式</p>' }
  db.before = ({ method }) => {
    if (method !== 'vault-commit') return
    db.before = null
    db.put({ namespace: 'templates', id: changed.id, value: changed })
  }
  await assert.rejects(library.removeTemplate(access, template.id), /模板已删除或更改/)
  assert.deepEqual(library.templates(access), [changed])
  await assert.rejects(library.removeTemplate(access, template), /模板已删除或更改/)
  await library.removeTemplate(access, changed)
  assert.deepEqual(db.entries('templates'), [])
})

test('同一标识及正文的期次被替换后，目录、删除和续作都核对完整记录', async t => {
  const { library, db, rows } = fixture(t)
  const access = await library.access(scope)
  const first = await library.save(access, draft('one', 13, base()))
  const [row] = db.entries('editions')
  const original = row.value
  await library.access(scope)
  assert.equal(library.saved(scope)[0], first)
  db.put({ ...row, value: Object.fromEntries(Object.entries(original).reverse()) })
  await library.access(scope)
  assert.equal(library.saved(scope)[0], first)
  const replacement = { ...original, title: '恢复的另一版', branch: 2, override: 'paper' }
  db.put({ ...row, value: replacement })
  await assert.rejects(library.remove(access, first), /修改|变化|更新/)
  const [current] = library.saved(scope)
  assert.notEqual(current.id, first.id)
  assert.equal(current.title, replacement.title)
  assert.equal(current.edition.branch, 2)
  assert.equal(current.frame.override, 'paper')
  await assert.rejects(library.save(access, draft('stale', 14, first)), /上期记录/)
  assert.equal(rows().length, 1)
  assert.deepEqual(db.entries('editions')[0].value, replacement)
  const next = await library.save(access, draft('new', 14, current))
  assert.equal(next.edition.branch, 2)
  assert.equal(next.edition.parent, 'one')
  assert.equal(next.frame.override, 'paper')
  await library.remove(access, current)
  assert.equal(rows().length, 1)
})

test('来源只接受同会话内唯一可验证的原文，不猜测同名、已修改或同一时间的消息', () => {
  const registry = new CardRegistry()
  const original = base()
  const origin = JSON.parse(JSON.stringify(originOf(original)))
  const row = { scope, edition: { origin } }
  assert.equal(sameOrigin(origin, originOf(base('other'))), false)
  assert.equal(sameOrigin(origin, originOf({ ...base(), part: '0:2' })), false)
  registry.register(base(), 'different', {})
  registry.register({ ...base(), frame: { source: '修改过的同名消息' } }, scope, {})
  const removeTwin = registry.register(base('other'), scope, {})
  assert.equal(registry.source(row), undefined)
  const removeOriginal = registry.register(original, scope, {})
  assert.equal(registry.source(row), original)
  const reader = { ...base(), node: undefined }
  const fromReader = { scope, edition: { origin: originOf(reader) } }
  assert.equal(registry.source(fromReader), undefined)
  removeTwin()
  assert.equal(registry.source(fromReader), original)
  removeOriginal()
  assert.equal(registry.source(fromReader), undefined)
  const ephemeral = { ...reader, time: undefined }
  registry.register(ephemeral, scope, {})
  const live = { scope, edition: { origin: originOf(ephemeral) } }
  assert.equal(registry.source(live), ephemeral)
  assert.equal(registry.source(JSON.parse(JSON.stringify(live))), undefined)
})

test('星标属于当前会话，断线、重连和跨设备均保留同一实例记录', async t => {
  const { library, open, host, db, fault } = fixture(t)
  const access = await library.access(scope)
  const mark = 'abc-def'
  const other = open()
  const fresh = await other.access(scope)
  await Promise.all([library.setStar(access, mark, true), other.setStar(fresh, mark, true)])
  assert.equal(db.revision(), 1)
  assert.equal(db.entries('stars').length, 1)
  const [row] = db.entries('stars')
  assert.equal(row.value, true)
  assert.equal(row.id, mark)
  assert.notEqual(row.scope, scope)
  assert.equal(library.stars(scope).has(mark), true)
  await library.access('different')
  assert.equal(library.stars('different').has(mark), false)
  host.offline = true
  await library.access(scope)
  assert.equal(library.stars(scope).size, 0)
  host.offline = false
  library.reset()
  const current = await library.access(scope)
  assert.equal(library.stars(scope).has(mark), true)
  fault.write = true
  await assert.rejects(library.setStar(current, mark, false), /存储/)
  assert.equal(library.stars(scope).has(mark), true)
  fault.write = false
  await library.setStar(current, mark, false)
  assert.deepEqual(db.entries('stars'), [])
  await assert.rejects(library.setStar(current, '../非法', true), /标识/)
})

test('期次只属于本会话，模板仅在同一实例下共享，删除模板不影响作品', async t => {
  const { library, rows, host } = fixture(t)
  const access = await library.access(scope)
  assert.equal(rows().length, 0)
  await library.save(access, draft('next', 13, base()))
  const other = await library.access('other')
  assert.deepEqual(library.saved(other.scope), [])
  await assert.rejects(library.save(other, draft('cross', 13, base())), /切换/)
  assert.deepEqual(library.templates(other), [])
  await library.saveTemplate(access, { ...template, sessionId: scope, raw: '临时表单值' })
  await library.saveTemplate(access, template)
  assert.doesNotMatch(JSON.stringify(rows()), /临时表单值|conversation-secret/)
  assert.deepEqual(library.templates(other), [template])
  const art = await library.save(other, { ...draft('one', 1), template: template.name })
  assert.equal(art.edition.template, template.name)
  assert.equal(art.edition.parentIssue, undefined)
  host.libraryId = 'library-b'
  await assert.rejects(library.removeTemplate(access, template.id), /切换/)
  assert.equal(host.closed, 1)
  assert.deepEqual(library.saved(scope), [])
  assert.deepEqual(library.saved(other.scope), [])
  assert.deepEqual(library.templates(access), [])
  const another = await library.access(scope)
  assert.deepEqual(library.templates(another), [])
  await library.save(another, draft('next', 13, base(), '<b>另一个实例</b>'))
  host.libraryId = 'library-a'
  const back = await library.access(scope)
  assert.equal(library.saved(scope)[0].frame.source, '<b>13</b>')
  await library.removeTemplate(back, template.id)
  await library.access('other')
  assert.deepEqual(library.templates(other), [])
  assert.equal(library.saved(other.scope)[0].frame.source, art.frame.source)
  assert.equal(rows().length, 3)
})

test('存储、网络或配额故障不产生幽灵记录，可恢复后重试，原期与草稿保留', async t => {
  const { library, rows, fault, host } = fixture(t)
  const access = await library.access(scope)
  const next = draft('one', 13, base())
  fault.write = true
  await assert.rejects(library.save(access, next), /存储不可用/)
  await assert.rejects(library.saveTemplate(access, template), /存储不可用/)
  assert.deepEqual(library.saved(scope), [])
  assert.equal(rows().length, 0)
  fault.write = false
  const a = await library.save(access, next)
  const second = draft('two', 14, a)
  fault.write = true
  await assert.rejects(library.remove(access, a), /存储不可用/)
  assert.deepEqual(library.saved(scope), [a])
  fault.write = false
  fault.read = true
  await assert.rejects(library.save(access, second), /存储不可用/)
  fault.read = false
  host.offline = true
  await assert.rejects(library.save(access, second), /无法连接/)
  assert.equal(rows().length, 1)
  assert.equal(host.closed, 0)
  host.offline = false
  await library.save(access, second)
  assert.equal(rows().length, 2)
  assert.equal(library.saved(scope).length, 2)
})

test('单条损坏的存档不影响加载，拒绝无效标识和覆盖已有记录', async t => {
  const { library, db, rows, open } = fixture(t)
  const access = await library.access(scope)
  await library.save(access, draft('ok', 13, base()))
  const [row] = db.entries('editions')
  db.put({ ...row, id: 'damage', value: '{' })
  db.put({ ...row, id: 'wrong' })
  db.put({ ...row, id: 'bad', value: { ...row.value, id: 'bad', issue: null } })
  db.put({
    ...row,
    id: 'style',
    value: {
      ...row.value,
      id: 'style',
      personal: {
        label: '外链',
        css: '@import "https://example.invalid/theme.css";',
      },
    },
  })
  const saved = rows()
  const next = open()
  const fresh = await next.access(scope)
  assert.deepEqual(
    next.saved(scope).map(c => c.edition.id),
    ['ok'],
  )
  await assert.rejects(next.save(fresh, draft('damage', 13, base())), /已有/)
  await assert.rejects(next.save(fresh, draft('../invalid', 13, base())), /请核对/)
  await assert.rejects(next.saveTemplate(fresh, { ...template, id: '../template' }), /请核对/)
  assert.deepEqual(rows(), saved)
})

test('取消、切换与迟到的权限响应不能把旧实例的数据带入新会话', async t => {
  const { library, rows, host } = fixture(t)
  const access = await library.access(scope)
  await library.save(access, draft('one', 13, base()))
  const gate = Promise.withResolvers()
  host.delay = gate.promise
  const pending = library.access(scope)
  host.libraryId = 'library-b'
  const another = await library.access(scope)
  gate.resolve()
  assert.equal((await pending).blocked, true)
  assert.deepEqual(library.saved(scope), [])
  const job = new AbortController()
  const canceled = library.saveTemplate(another, template, job.signal)
  job.abort()
  await assert.rejects(canceled, /切换/)
  const switching = library.save(another, draft('two', 14, base()))
  library.reset()
  await assert.rejects(switching, /切换/)
  host.libraryId = 'library-a'
  const first = Promise.withResolvers()
  host.delay = first.promise
  const earlier = library.access(scope)
  host.libraryId = 'library-b'
  await library.access('other')
  first.resolve()
  assert.equal((await earlier).blocked, true)
  assert.deepEqual(library.saved(scope), [])
  assert.equal(rows().length, 1)
})

test('会话受管、无资料库标识或无稳定会话 ID 时不读写期次和模板', async t => {
  const { library, rows, host, calls } = fixture(t)
  const missing = await library.access(Symbol())
  assert.equal(calls.length, 0)
  await assert.rejects(library.saveTemplate(missing, template), /会话标识/)
  const access = await library.access(scope)
  await library.saveTemplate(access, template)
  host.blocked = true
  await assert.rejects(library.save(access, draft('blocked', 13, base())), /不支持/)
  assert.equal(host.closed, 1)
  assert.deepEqual(library.templates(access), [])
  const bot = await library.access(scope)
  assert.equal(bot.blocked, true)
  host.blocked = false
  host.libraryId = undefined
  const unknown = await library.access(scope)
  assert.match(unknown.problem, /无法连接/)
  assert.deepEqual(library.templates(unknown), [])
  await assert.rejects(library.removeTemplate(unknown, template.id), /无法连接/)
  assert.equal(rows().length, 1)
})

test('提交成功后才发布保存及删除结果，不以缓存替代服务器回执', async t => {
  const { db, open } = fixture(t)
  const seen = []
  const library = open(() => seen.push(library.saved(scope).length))
  const access = await library.access(scope)
  seen.length = 0
  for (const saving of [true, false]) {
    const ready = Promise.withResolvers()
    const release = Promise.withResolvers()
    db.before = ({ method }) => {
      if (method === 'vault-commit') {
        ready.resolve()
        return release.promise
      }
    }
    const task = saving
      ? library.save(access, draft('one', 13, base()))
      : library.remove(access, library.saved(scope)[0])
    await ready.promise
    assert.deepEqual(seen, [])
    assert.equal(db.entries('editions').length, saving ? 0 : 1)
    release.resolve()
    await task
    assert.deepEqual(seen.splice(0), [saving ? 1 : 0])
  }
})

test('冲突时上期被删除，不把待保存的续作改成另一系列', async t => {
  const { library, db } = fixture(t)
  const access = await library.access(scope)
  const first = await library.save(access, draft('one', 13, base()))
  db.before = ({ method }) => {
    if (method === 'vault-commit') {
      db.before = null
      db.remove(db.entries('editions')[0])
    }
  }
  await assert.rejects(library.save(access, draft('late', 14, first)), /上期记录已删除/)
  assert.deepEqual(db.entries('editions'), [])
  assert.deepEqual(library.saved(scope), [])
})

test('缓存命中仍核对资料库和版本，版本未变时不重复拉取模板与期次正文', async t => {
  const { library, calls, db } = fixture(t)
  const access = await library.access(scope)
  await library.saveTemplate(access, template)
  calls.length = 0
  await library.access(scope)
  assert.deepEqual(
    calls.map(([method, input]) => [method, input.request?.op]),
    [
      ['reuse-access', undefined],
      ['vault-read', 'revision'],
    ],
  )
  db.remove(db.entries('templates')[0])
  await library.access(scope)
  assert.deepEqual(library.templates(access), [])
  assert.equal(calls.filter(([, input]) => input.request?.op === 'list').length, 3)
})

test('期次拒绝超出 DSH 上限的主题名和自定义样式，整批都不提交', async t => {
  const { library, db } = fixture(t)
  const access = await library.access(scope)
  for (const layout of [
    { override: 'a'.repeat(513) },
    { personal: { label: 'a'.repeat(513), css: '' } },
    { personal: { label: 'a', css: 'a'.repeat(1024 * 1024 + 1) } },
  ]) {
    await assert.rejects(
      library.saveBatch(access, [draft('a', 13, base()), { ...draft('b', 14), layout }]),
      /请核对/,
    )
  }
  assert.deepEqual(library.saved(scope), [])
  assert.equal(db.revision(), 0)
})

test('已打开会话被宿主改为受限时，关闭旧界面并清空原缓存', async t => {
  const { library, host } = fixture(t)
  const access = await library.access(scope)
  await library.save(access, draft('one', 13, base()))
  await library.saveTemplate(access, template)
  await library.setStar(access, 'abc-def', true)
  host.blocked = true
  assert.equal((await library.access(scope)).blocked, true)
  assert.equal(host.closed, 1)
  assert.deepEqual(library.saved(scope), [])
  assert.deepEqual(library.templates(access), [])
  assert.equal(library.stars(scope).size, 0)
})

test('冷启动时菜单和编辑器并发访问，同一实例反序响应不会误报切换', async t => {
  const { library, host, db } = fixture(t)
  const permissions = Promise.withResolvers()
  const started = Promise.withResolvers()
  const lists = Promise.withResolvers()
  host.delay = permissions.promise
  db.before = () => {
    started.resolve()
    return lists.promise
  }
  const first = library.access(scope)
  const second = library.access(scope)
  await started.promise
  permissions.resolve()
  await new Promise(resolve => setImmediate(resolve))
  lists.resolve()
  const results = await Promise.all([first, second])
  assert.equal(db.calls.filter(c => c.request.op === 'list').length, 3)
  for (const access of results) assert.deepEqual(access, { scope, blocked: false, libraryId: host.libraryId })
})

test('脚本仅共享同会话在途核验，不读取作品，断网或撤销时拒绝自动运行', async t => {
  const { library, calls, host } = fixture(t)
  const { signal } = new AbortController()
  assert.deepEqual(
    await Promise.all([library.checkScripts(scope, signal), library.checkScripts(scope, signal)]),
    [true, true],
  )
  assert.deepEqual(calls, [['reuse-access', { sessionId: scope }]])
  const stale = new AbortController()
  const delayed = Promise.withResolvers()
  host.delay = delayed.promise
  const old = library.checkScripts(scope, stale.signal)
  stale.abort()
  host.offline = true
  const fresh = library.checkScripts(scope, signal)
  delayed.resolve()
  assert.deepEqual(await Promise.all([old, fresh]), [false, false])
  host.offline = false
  for (const cause of ['preset', 'session', 'denied']) {
    const gate = Promise.withResolvers()
    host.delay = gate.promise
    const check = library.checkScripts(scope, signal)
    if (cause === 'preset') library.markBot(scope)()
    else if (cause === 'session') library.reset()
    else {
      host.blocked = true
      await library.access(scope)
    }
    gate.resolve()
    assert.equal(await check, false)
  }
  assert.equal(await library.checkScripts(scope, signal), false)
  host.blocked = false
  assert.equal(await library.checkScripts('another', signal), true)
  assert.ok(calls.every(([key]) => key === 'reuse-access'))
})

test('分组版本仅重读有变化的正文，跨版本读取和缺失摘要回退到完整快照', async () => {
  const db = createVault()
  const rpc = db.call()
  const domains = { works: 0, editions: 0, templates: 0, stars: 0 }
  const library = new Library(
    async (...args) => {
      const result = await rpc(...args)
      return args[1].request?.op === 'revision' ? { ...result, domains: { ...domains } } : result
    },
    () => {},
  )
  const access = await library.access(scope)
  const lists = () =>
    db.calls
      .splice(0)
      .filter(c => c.request.op === 'list')
      .map(c => c.request.namespace)
  lists()
  domains.works = db.put({ namespace: 'works', id: 'a', value: 'a' })
  await library.access(scope)
  assert.deepEqual(lists(), [])
  domains.templates = db.put({ namespace: 'templates', id: template.id, value: template })
  await library.access(scope)
  assert.deepEqual(lists(), ['templates'])
  assert.deepEqual(library.templates(access), [template])
  domains.stars = db.put({ namespace: 'stars', scope: 'other', id: 'a', value: true })
  await library.access(scope)
  assert.deepEqual(lists(), ['stars'])
  domains.stars = db.put({ namespace: 'stars', scope: 'other', id: 'b', value: true })
  db.before = ({ request }) => {
    if (request.namespace !== 'stars') return
    db.before = null
    domains.templates = db.remove(db.entries('templates')[0])
  }
  await library.access(scope)
  assert.deepEqual(lists(), ['stars', 'editions', 'templates', 'stars'])
  assert.deepEqual(library.templates(access), [])
  domains.templates = db.put({ namespace: 'templates', id: template.id, value: template })
  delete domains.editions
  await library.access(scope)
  assert.deepEqual(lists(), ['editions', 'templates', 'stars'])
  assert.deepEqual(library.templates(access), [template])
})

test('同一实例恢复旧版本时撤销共享会话和旧编辑权限，重新打开读完整快照', async () => {
  let db = createVault()
  db.put({ namespace: 'templates', id: template.id, value: template })
  let closed = 0
  const library = new Library(
    (...args) => db.call()(...args),
    () => {},
    () => closed++,
  )
  const access = await library.access(scope)
  await library.access('other')
  db = createVault()
  assert.equal((await library.access(scope)).blocked, true)
  assert.equal(closed, 1)
  assert.equal(library.status('other'), undefined)
  assert.deepEqual(library.templates(access), [])
  const reopened = await library.access(scope)
  assert.deepEqual(library.templates(reopened), [])
  assert.equal(db.calls.filter(c => c.request.op === 'list').length, 3)
})
