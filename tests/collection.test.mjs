import assert from 'node:assert/strict'
import test from 'node:test'
import {
  detachWork,
  existingWork,
  filterWorks,
  initialFilter,
  locateWork,
  normalizeTerm,
  originOf,
  trendPaths,
  workIndex,
  workLabel,
  workName,
  workReference,
  workSearchKey,
  workSeries,
  workTags,
} from '../lib/core.js'

const scope = 'session-private-1'
function card(fields = {}) {
  return {
    id: Symbol(),
    scope,
    title: '周报',
    node: 'message-private',
    time: 1700000000000,
    part: '5',
    frame: { source: '保留原始数据' },
    ...fields,
  }
}
function issue(root, n = 13, fields = {}) {
  const { node, stamp } = originOf(root)
  return card({
    node: undefined,
    scope: root.scope,
    edition: {
      id: 'edition-' + n,
      origin: { node, stamp },
      series: 'post',
      issue: n,
      rootIssue: 12,
      parentIssue: n - 1,
      parent: n === 13 ? undefined : 'edition-' + (n - 1),
      ...fields,
    },
  })
}
let seq = 0
function work(candidate, explicit, options = {}) {
  const id = String(++seq).padStart(32, '0')
  const ref = workReference(
    candidate.scope,
    candidate,
    options.stable ?? true,
    options.related || [],
    id,
    explicit,
  )
  return {
    ...ref,
    id,
    revision: 1,
    created: seq,
    updated: seq,
    title: candidate.title,
    category: '邮务',
    tags: ['岛屿', 'Blue'],
    summary: '合计 156 封',
    metrics: ['投递量 · 封'],
    sourceName: '周末通讯',
  }
}

test('搜索支持中文分词、期号、全半角、带井号标签和所有筛选条件的交集', () => {
  const a = work(card(), 12)
  const b = { ...work(card({ scope: 'another' }), 12), tags: [] }
  const c = { ...work(card(), 13), category: '' }
  assert.deepEqual(workTags('＃岛， #岛、 Blue；ｂＬｕＥ,，\n 海 岛;海 岛 '), ['＃岛', 'Blue', '海 岛'])
  assert.equal(normalizeTerm('ＡPPLe '), 'apple')
  const filter = {
    ...initialFilter,
    category: 'c:邮务',
    tag: 'blue',
    source: a.origin.scope,
    text: '  ＃ｂｌｕｅ 周报 第１２期   岛屿 投递量   156 通讯',
  }
  assert.deepEqual(filterWorks([a, b, c], filter), [a])
  assert.deepEqual(filterWorks([a, b, c], { ...filter, text: '完全无关' }), [])
  assert.deepEqual(filterWorks([a, b, c], { ...initialFilter, category: 'c:' }), [c])
  assert.doesNotMatch(workSearchKey(a), /session-private|message-private|保留原始数据/)
})

test('按名称用自然数字顺序，月份和修改时间排序不改原数组', () => {
  const a = { ...work(card()), title: '周报 2' }
  const b = { ...work(card()), title: '周报 11' }
  a.updated = b.updated + 1
  const initial = [b, a]
  for (const order of ['title', 'oldest', 'updated'])
    assert.deepEqual(filterWorks(initial, { ...initialFilter, order }), [a, b])
  assert.deepEqual(filterWorks(initial, initialFilter), [b, a])
  assert.deepEqual(initial, [b, a])
  assert.equal(workLabel({ ...a, issue: 12, branch: 3 }), '第 12 期 · 分支 3')
  assert.equal(workName({ ...a, issue: 12, title: '周报 · 第 12 期' }), '周报')
  assert.equal(workName({ ...a, issue: 12, title: '我的第 12 期' }), '我的第 12 期')
})

test('原卡和两期副本有各自的身份，重复加载认同一来源，换会话、位置、内容或消息后分开', () => {
  const original = card()
  const first = work(original, 12)
  const second = work(issue(original))
  const third = work(issue(original, 14))
  assert.equal(new Set([first, second, third].map(w => w.key)).size, 3)
  assert.ok([second, third].every(w => w.series === first.key))
  assert.equal(second.parent, first.key)
  assert.equal(third.parent, second.key)
  assert.equal(existingWork([first], work(card(), 12)), first)
  assert.equal(existingWork([second], work(issue(original))), second)
  for (const other of [
    { scope: 'another' },
    { part: '6' },
    { frame: { source: '已改写' } },
    { node: 'another' },
  ]) {
    const row = work(card(other), 12)
    assert.notEqual(row.series, first.series)
    assert.equal(existingWork([first], row), undefined)
  }
  assert.doesNotMatch(JSON.stringify(first), /session-private|message-private|保留原始数据|1700000000000/)
})

test('先在独立阅读分块收录，后在对话另存下一期，仍能连接正确的父卡且不改写存储', () => {
  const reader = work(card({ node: undefined }), 12)
  const chat = work(card(), 12)
  const second = work(issue(card()))
  const before = JSON.stringify([reader, second])
  const [a, b] = workSeries([reader, second])
  assert.equal(a.series, b.series)
  assert.equal(a.key, b.parent)
  assert.equal(existingWork([reader], chat), reader)
  assert.equal(existingWork([chat], reader), chat)
  assert.equal(JSON.stringify([reader, second]), before)
  const result = trendPaths([b, a], a)
  assert.deepEqual(
    result.path(result.tips[result.selected]).map(w => w.issue),
    [12, 13],
  )
  const [aa, bb] = workSeries([chat, work(issue(card({ node: undefined })))])
  assert.equal(aa.series, bb.series)
  assert.equal(aa.key, bb.parent)
})

test('两个相同时间位置内容但消息不同的来源不互相代替，也不借用不唯一的时间标记', () => {
  const twin = card({ node: 'twin' })
  const reader = card({ node: undefined })
  const first = work(card(), 12)
  const other = work(twin, 12)
  const opaque = work(reader, 12, { stable: false })
  assert.equal(opaque.series, undefined)
  assert.equal(opaque.origin.stamp, undefined)
  const known = work(card(), 12, { stable: false })
  assert.ok(known.origin.node && !known.origin.stamp)
  assert.equal(locateWork(known, scope, [reader], []), undefined)
  assert.equal(existingWork([first, other], work(reader, 12)), undefined)
  const conflicting = [issue(card()), issue(twin, 13, { id: 'edition-X', series: 'other' })]
  assert.equal(work(reader, 12, { related: conflicting }).series, undefined)
  assert.equal(locateWork(first, scope, [reader], conflicting), undefined)
  assert.equal(locateWork(first, scope, [reader, card({ node: undefined })], []), undefined)
  assert.equal(locateWork(first, scope, [reader], conflicting.slice(0, 1)), reader)
})

test('先收无期号卡片，仅从一致的直接子期补出显示期号，冲突、跳期、删除关系不推断', () => {
  const root = card()
  const first = work(root)
  const second = work(issue(root))
  const third = work(issue(root, 14))
  const rows = workSeries([first, second, third])
  assert.equal(rows[0].issue, 12)
  assert.equal(rows[0].series, first.key)
  assert.equal(first.issue, undefined)
  assert.equal(workSeries([first, third])[0], first)
  assert.equal(workSeries([first, second, { ...second, issue: 99 }])[0], first)
  assert.equal(workSeries([first, { ...second, issue: 1 }])[0], first)
  assert.equal(workSeries([first, detachWork(second)])[0], first)
  assert.equal(work(root, undefined, { related: [issue(root)] }).issue, 12)
})

test('来源定位限制在当前会话，同名改写和失效期次不猜测原文，解除后无法定位', () => {
  const root = card()
  const saved = issue(root)
  const original = work(root, 12)
  const copy = work(saved)
  const stale = card({ frame: { source: 'changed' } })
  assert.equal(locateWork(original, scope, [root, stale], [saved]), root)
  assert.equal(locateWork(copy, scope, [root], [saved]), saved)
  assert.equal(locateWork(copy, scope, [root], []), undefined)
  assert.equal(locateWork(original, 'elsewhere', [root], [saved]), undefined)
  assert.equal(locateWork(original, scope, [stale], [saved]), undefined)
  const independent = detachWork(copy)
  assert.equal(locateWork(independent, scope, [root], [saved]), undefined)
  assert.equal(independent.issue, 13)
  assert.equal(independent.key, 'local-' + copy.id)
  assert.ok(
    !independent.parent &&
      !independent.series &&
      !independent.origin &&
      !independent.sourceName &&
      !independent.branch,
  )
  assert.deepEqual(filterWorks([original, copy, independent], { ...initialFilter, source: 'detached' }), [
    independent,
  ])
  assert.deepEqual(filterWorks([independent], { ...initialFilter, text: '周末通讯' }), [])
})

test('仅挂载同时间的另一条消息时，保留的期次和库内副本都能阻止错误回溯', () => {
  const chat = card(),
    twin = card({ node: 'twin' }),
    reader = card({ node: undefined })
  const stamped = work(reader, 12),
    first = work(chat, 12)
  assert.equal(locateWork(stamped, scope, [twin], [issue(chat)]), undefined)
  assert.equal(locateWork(first, scope, [reader], [issue(twin)]), undefined)
  assert.equal(locateWork(stamped, scope, [twin], [], [work(issue(chat))]), undefined)
  assert.equal(locateWork(first, scope, [reader], [], [work(twin, 12)]), undefined)
  assert.equal(locateWork(first, scope, [chat, twin], [issue(twin)], [work(twin, 12)]), chat)
  assert.equal(locateWork(stamped, scope, [chat], [], [work(card({ node: 'twin', scope: 'other' }))]), chat)
})

test('同一空白模板产生的不同系列只按实际期次链关联', () => {
  const root = card()
  const template = { origin: undefined, rootIssue: undefined, parentIssue: undefined, template: 'shared' }
  const first = work(issue(root, 1, { ...template, id: 'copyA', series: 'copyA', parent: undefined }))
  const second = work(
    issue(root, 2, { ...template, id: 'nextA', series: 'copyA', parent: 'copyA', parentIssue: 1 }),
  )
  const other = work(issue(root, 1, { ...template, id: 'copyB', series: 'copyB', parent: undefined }))
  assert.equal(first.series, second.series)
  assert.equal(second.parent, first.key)
  assert.notEqual(other.series, first.series)
  assert.equal(existingWork([first, second], other), undefined)
})

test('批量新旧记录与逐件来源匹配一致，包含时间标记歧义及跨会话', () => {
  const twin = card({ node: 'twin' })
  const rows = [
    work(card({ node: undefined })),
    work(card()),
    work(twin),
    work(card({ time: 1 })),
    work(card({ scope: 'other' })),
    work(issue(card())),
    work(issue(twin, 13, { id: 'another' })),
    work(card({ node: undefined, time: 1 })),
  ]
  for (const first of rows)
    for (const second of rows) {
      const indexed = workIndex([first])
      const saved = [first]
      for (const next of [second, ...rows]) {
        for (const draft of rows) assert.equal(indexed.has(draft), !!existingWork(saved, draft))
        if (!indexed.has(next)) {
          saved.push(next)
          indexed.add(next)
        }
      }
    }
})
