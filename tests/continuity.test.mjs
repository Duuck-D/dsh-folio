import assert from 'node:assert/strict'
import { createVault } from './browser/vault.mjs'
import { test } from 'node:test'
import { Library, parsePeriods, parseTable } from '../lib/core.js'

const group = {
  kind: 'bars',
  metric: '邮量',
  unit: '封',
  sum: true,
  rows: [
    { label: '月牙岛', raw: '68', value: 68 },
    { label: '珊瑚岛', raw: '52', value: 52 },
  ],
}
const second = {
  kind: 'trend',
  metric: '在途',
  unit: '日',
  sum: false,
  rows: [{ label: '一月', time: 1, raw: '4', value: 4 }],
}

test('多期宽表按期号和标签匹配，区分零与缺失，保留小数精度', () => {
  const text = '\uFEFF珊瑚岛\t期号\t月牙岛\r\n0\t14\t\r\n-2.50\t13\t1e2'
  const plan = parsePeriods([group], text, 13)
  assert.deepEqual(
    plan.map(p => [p.issue, ...p.groups[0].rows.map(row => [row.raw, row.value])]),
    [
      [13, ['1e2', 100], ['-2.50', -2.5]],
      [14, ['', null], ['0', 0]],
    ],
  )
  assert.equal(group.rows[0].raw, '68')
})

test('多图长表按图号与期号核对口径、坐标、增减项和冲突', () => {
  const text =
    '期号,图号,项目,本期,指标,单位,时间坐标\n13,2,一月,6,在途,日,1\n13,1,月牙岛,8,邮量,封,\n13,1,珊瑚岛,4,邮量,封,'
  const parse = value => parsePeriods([group, second], value, 13)
  assert.equal(parse(text)[0].groups[1].rows[0].value, 6)
  for (const [a, b, reason] of [
    ['日,1', '日,3', /坐标不同/],
    ['封', '包', /单位不同/],
    ['邮量', '件数', /指标不同/],
    ['珊瑚岛', '月牙岛', /重复/],
    ['珊瑚岛', '新岛', /无法匹配/],
    ['一月,6', '一月,1e-600', /无效/],
    ['13,2', '13,3', /图号/],
    ['13,1,月牙岛', '15,1,月牙岛', /缺少项目/],
  ])
    assert.throws(() => parse(text.replace(a, b)), reason)
})

test('多期中英混合长表与单期共用别名，按图号核对指标、单位和坐标', () => {
  const data = '13,2,一月,6,在途,日,1\n13,1,月牙岛,0,邮量,封,\n13,1,珊瑚岛,,邮量,封,'
  const read = (header, body = data) => parsePeriods([group, second], header + '\n' + body, 13)
  const expected = read('期号,图号,项目,本期,指标,单位,时间坐标')
  for (const header of [
    'issue,chart,label,value,metric,unit,time',
    'PERIOD,Chart,Item,Current,指标名,UNIT,data-x',
    '期号,chart,Name,数值,Metric,单位,x',
  ]) {
    assert.deepEqual(read(header), expected)
    assert.throws(() => read(header, data.replace('日,1', '日,2')), /坐标不同/)
    assert.throws(() => parseTable(header + '\n' + data), /批量/)
  }
  assert.equal(
    parsePeriods([group], 'value,period,label\n8,13,月牙岛\n0,13,珊瑚岛', 13)[0].groups[0].rows[1].value,
    0,
  )
  for (const header of [
    'issue,期号,label,value',
    'period,issue,label,value',
    'issue,项目,label,value',
    'issue,chart,图号,label,value',
    'issue,label,value,current',
    'issue,label,value,x,time',
  ]) {
    assert.throws(() => read(header), /重复/)
  }
  assert.throws(() => read('issue,label,value,wrong'), /表头/)
})

test('宽表先核对原始项目名，不翻译与字段别名相同的项目，保持大小写', () => {
  const labels = ['issue', 'label', 'Value', 'Unit', 'unit', 'chart', '时间坐标']
  const wide = { ...group, rows: labels.map(label => ({ label, raw: '', value: null })) }
  const text = 'issue\tUnit\tperiod\tunit\tValue\tchart\tlabel\t时间坐标\n1\t2\t13\t3\t4\t5\t6\t7'
  const result = parsePeriods([wide], text, 13)[0]
  assert.deepEqual(
    result.groups[0].rows.map(row => row.label),
    labels,
  )
  assert.deepEqual(
    result.groups[0].rows.map(row => row.value),
    [1, 6, 4, 2, 3, 5, 7],
  )
  assert.throws(() => parsePeriods([wide], text.replace('Value', 'value'), 13))
  assert.throws(() => parsePeriods([group], 'period,issue,珊瑚岛\n13,8,1', 13), /重复/)
})

test('拒绝不连续或重复期号、格式不符与过大批次', () => {
  const csv = '期号,月牙岛,珊瑚岛\n'
  for (const text of [
    '期号,月牙岛,月牙岛\n13,1,2',
    '期号,月牙岛\n13,1',
    '月牙岛,珊瑚岛\n1,2',
    csv,
    csv + '1,1,2',
    csv + '13,1,2\n15,1,3',
    csv + '13,1,2\n13,2,3',
    csv + '13,4',
    csv + '13,4,5,6',
    csv + Array.from({ length: 25 }, (_, i) => 13 + i + ',4,5').join('\n'),
  ])
    assert.throws(() => parsePeriods([group], text, 13))
})

function fixture() {
  const db = createVault()
  const rows = () => db.entries('editions')
  const state = { blocked: false, libraryId: 'library-a', quota: Infinity }
  db.before = ({ method, request }) => {
    if (
      method === 'vault-commit' &&
      request.changes.filter(c => c.op === 'put').length + rows().length > state.quota
    )
      throw Error('DSH 存储不足')
  }
  const library = new Library(
    (...args) => db.call(state.libraryId)(...args),
    () => {},
  )
  return { library, state, rows, db }
}
const scope = 'local'
const base = { scope, id: Symbol(), node: 'original', part: '0', frame: { source: '<h2>原稿</h2>' } }
const draft = (id, issue, base) => ({
  id,
  issue,
  base,
  title: '周报',
  source: '<h2>' + issue + '</h2>',
  summary: '',
  layout: { override: 'ocean' },
})
test('一次核对后连续续作，双击幂等，分支和父项继承正确，原文未改动', async () => {
  const { library, rows, db } = fixture()
  const access = await library.access(scope)
  const drafts = [draft('a', 13, base), draft('b', 14), draft('c', 15)]
  const chain = await library.saveBatch(access, drafts)
  assert.equal(db.revision(), 1)
  assert.equal(chain[1].edition.parent, 'a')
  assert.equal(chain[2].edition.parent, 'b')
  assert.equal(chain[2].frame.override, 'ocean')
  assert.deepEqual(await library.saveBatch(access, drafts), chain)
  const branch = await library.saveBatch(access, [draft('d', 14, chain[0]), draft('e', 15)])
  assert.deepEqual(
    branch.map(c => [c.edition.series, c.edition.branch, c.edition.parent]),
    [
      ['a', 1, 'a'],
      ['a', 1, 'd'],
    ],
  )
  assert.equal(rows().length, 5)
  assert.equal(base.frame.source, '<h2>原稿</h2>')
})
test('存储不足、切换实例、中止、删除上期、期号不连续都不写入部分批次', async () => {
  const { library, state, rows } = fixture()
  const access = await library.access(scope)
  const first = await library.save(access, draft('a', 13, base))
  const items = [draft('b', 14, first), draft('c', 15)]
  state.quota = 2
  await assert.rejects(library.saveBatch(access, items), /存储/)
  assert.equal(rows().length, 1)
  assert.equal(library.saved(scope).length, 1)
  state.quota = Infinity
  await assert.rejects(library.saveBatch(access, [items[0], draft('c', 16)]), /连续/)
  await assert.rejects(library.saveBatch(access, [items[0], draft('b', 15)]), /重复/)
  await assert.rejects(library.saveBatch(access, items, AbortSignal.abort()))
  assert.equal(rows().length, 1)
  await library.remove(access, first)
  await assert.rejects(library.saveBatch(access, items), /删除/)
  state.libraryId = 'library-b'
  await assert.rejects(library.saveBatch(access, [draft('a', 13, base), draft('b', 14)]))
  assert.equal(rows().length, 0)
})
