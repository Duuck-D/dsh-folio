import assert from 'node:assert/strict'
import test from 'node:test'
import { requestRevision, revisionWork, validateRegion, validateSuggestion } from '../lib/core.js'

const id = { libraryId: 'a'.repeat(64), sessionId: 'selected', requestId: '1'.repeat(32) }
const region = Object.freeze({ kind: 'title', text: '远方来信' })
const proposal = { kind: 'title', text: '海风来信' }
function create(overrides = {}) {
  const job = new AbortController()
  const calls = []
  const request = {
    ...id,
    region,
    idea: '  海边的感觉  ',
    signal: job.signal,
    authorize: async () => {
      calls.push('authorize')
    },
    call: async (...input) => {
      calls.push(input)
      return proposal
    },
    ...overrides,
  }
  return { job, calls, run: () => requestRevision(request) }
}

test('独立新版保留内容索引并清除来源和系列引用，不修改原作', () => {
  const before = Object.freeze({
    id: 'work-1',
    title: '信件',
    created: 1,
    updated: 2,
    revision: 5,
    summary: '投递 5 封',
    category: '月报',
    tags: Object.freeze(['邮局']),
    metrics: Object.freeze(['投递量']),
    key: 'edition-1',
    origin: { scope: 'secret' },
    series: 's',
    branch: 2,
    parent: 'last',
    issue: 6,
    sourceName: '北海',
  })
  const snapshot = structuredClone(before)
  const saved = revisionWork(before, 'new-id', '  夏日版  ', 9)
  assert.deepEqual(before, snapshot)
  assert.deepEqual(saved, {
    ...before,
    id: 'new-id',
    title: '夏日版',
    created: 9,
    updated: 9,
    revision: 1,
    key: 'local-new-id',
    origin: undefined,
    series: undefined,
    branch: undefined,
    parent: undefined,
    sourceName: '',
  })
  for (const key of ['tags', 'metrics']) assert.notEqual(before[key], saved[key])
  for (const label of ['', '  ', '字'.repeat(81)])
    assert.throws(() => revisionWork(before, 'z', label, 9), /名称/)
})

test('生成建议前后校验授权，只携带选区和要求，成功后解绑取消监听', async () => {
  const { job, calls, run } = create({ html: '其他内容', source: 'private', model: 'ignored' })
  assert.deepEqual(await run(), proposal)
  job.abort()
  assert.deepEqual(calls, [
    'authorize',
    ['suggest-revision', { ...id, region, idea: '海边的感觉' }, job.signal],
    'authorize',
  ])
  assert.equal(calls[1][2], job.signal)
  assert.notEqual(calls[1][1].region, region)
})

test('局部改写可选中和返回普通英文数据字段，仍拒绝代码、样式与资源', () => {
  for (const kind of ['title', 'text']) {
    const original = { kind, text: '摘要' }
    for (const text of [
      'Data: 2026 Q1',
      'Background: ...',
      'Background: 海岛调研',
      'Position: Lead',
      'Online = 98%',
      'Onsite = 12 人',
    ]) {
      const field = { kind, text }
      assert.deepEqual(validateRegion(field), field)
      assert.deepEqual(validateSuggestion(original, field), field)
    }
    for (const text of [
      'data:image/png;base64,AAAA',
      'data:,abc',
      'data:;base64,AAAA',
      'style="color:red"',
      'onclick=alert(1)',
      'onload = 98%',
      'Online = alert(1)',
      'color: red',
      'position: fixed',
      'display:none',
      'background: #fff',
      'background: url(https://invalid.example)',
      'transform: scale(2)',
    ]) {
      assert.throws(() => validateRegion({ kind, text }), /格式/, text)
      assert.throws(() => validateSuggestion(original, { kind, text }), /格式/, text)
    }
  }
})

test('空、过长、伪造选区和预先取消都不接触模型', async () => {
  for (const args of [
    { libraryId: '' },
    { sessionId: '' },
    { idea: '' },
    { idea: ' '.repeat(50) },
    { idea: '许'.repeat(801) },
    { region: { ...region, html: '<b>卡</b>' } },
    { region: { kind: 'text', text: '<img src=x>' } },
    { region: { kind: 'chart', chart: 'demo' } },
  ]) {
    const { calls, run } = create(args)
    await assert.rejects(run())
    assert.deepEqual(calls, [])
  }
  const { job, calls, run } = create()
  job.abort()
  await assert.rejects(run(), { name: 'AbortError' })
  assert.deepEqual(calls, [])
})

test('等待资格校验时关闭不会发请求，返回时切换资料库也不展示结果', async () => {
  const begin = Promise.withResolvers()
  const pending = create({ authorize: () => begin.promise })
  const stopped = pending.run()
  pending.job.abort()
  begin.resolve()
  await assert.rejects(stopped, { name: 'AbortError' })
  assert.deepEqual(pending.calls, [])
  let count = 0
  const closed = create({
    authorize: async () => {
      if (++count > 1) throw Error('已切换资料库')
    },
  })
  await assert.rejects(closed.run(), /已切换资料库/)
  assert.equal(count, 2)
  assert.equal(closed.calls.length, 1)
})

test('在途取消同时传递信号与最小取消请求，忽略迟到结果和取消回执失败', async () => {
  const started = Promise.withResolvers()
  const late = Promise.withResolvers()
  const route = []
  const { job, run } = create({
    call: async (...input) => {
      route.push(input)
      if (input[0] === 'cancel-revision') throw Error('断网')
      started.resolve()
      return late.promise
    },
  })
  const result = run()
  await started.promise
  job.abort()
  job.abort()
  assert.equal(route[0][2].aborted, true)
  assert.deepEqual(route.slice(1), [['cancel-revision', id]])
  late.resolve(proposal)
  await assert.rejects(result, { name: 'AbortError' })
})

test('客户端复验建议种类、字段、可见差异与色值，拒绝跨区域指令', async () => {
  for (const [source, value] of [
    [region, { ...proposal, selector: 'body' }],
    [region, { ...proposal, kind: 'text' }],
    [region, { kind: 'title', text: '<b>新标题</b>' }],
    [region, { ...region, text: region.text + '\u200b' }],
    [
      { kind: 'chart', chart: 'trend' },
      { kind: 'chart', color: '#AEAEAE', variant: 'custom' },
    ],
    [
      { kind: 'illustration', colors: ['#000000'] },
      { kind: 'illustration', colors: ['#FFFFFF', '#333333'] },
    ],
  ]) {
    const { run } = create({ region: source, call: async () => value })
    await assert.rejects(run(), /格式|相同/)
  }
})
