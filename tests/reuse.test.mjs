import test from 'node:test'
import assert from 'node:assert/strict'
import { readings, rowReading, parseTable, reconcileImport } from '../lib/core.js'

const islands = ['月牙岛', '珊瑚岛', '薄荷岛']
const series = (values, previous = [], options = {}) => ({
  kind: 'bars',
  metric: '投递量',
  unit: '封',
  sum: true,
  rows: values.map((value, i) => ({
    label: islands[i],
    raw: value == null ? '' : String(value),
    value,
    previous: previous[i],
  })),
  ...options,
})

test('同一封回信连续换两期，按本期最大值和成对绝对变化分别联动', () => {
  const base = [68, 52, 36]
  const first = readings(series(base, [46, 40, 32]))
  assert.equal(first.sum, '156')
  assert.equal(first.unit, '封')
  assert.equal(first.change, '比上期多 38 封')
  assert.equal(first['max-note'], '月牙岛最多，68 封，比上期多 22 封')
  assert.equal(first.highlights, '月牙岛最多，68 封，比上期多 22 封，变化幅度也最大')
  const a = readings(series([72, 44, 40], base))
  assert.equal(a.sum, '156')
  assert.equal(a.change, '与上期持平')
  assert.equal(a['largest-change'], '珊瑚岛变化最大，比上期少 8 封')
  assert.equal(a.highlights, '月牙岛最多，72 封，比上期多 4 封。珊瑚岛变化最大，比上期少 8 封')
  const b = [72, 44, 80]
  const next = readings(series(b, base))
  assert.equal(next.sum, '196')
  assert.equal(next.delta, '+40')
  assert.equal(next['max-note'], '薄荷岛最多，80 封，比上期多 44 封')
  assert.equal(next.highlights, '薄荷岛最多，80 封，比上期多 44 封，变化幅度也最大')
  const last = readings(series([72, 90, 80], b))
  assert.equal(last.sum, '242')
  assert.equal(last.change, '比上期多 46 封')
  assert.equal(first.sum, '156')
  assert.equal(next.sum, '196')
})

test('绑定保留缺失和真实零，不把缺口算作增量，不给并列者指定唯一第一', () => {
  const missing = readings(series([null, null, null], [1, 0, -2]))
  assert.equal(missing.sum, '—')
  assert.equal(missing.change, '暂无可比读数')
  assert.equal(missing['max-note'], '暂无读数')
  assert.equal(missing.highlights, '暂无读数')
  const tied = readings(series([0, null, 0], [-2, 12, 2]))
  assert.equal(tied.sum, '0')
  assert.equal(tied.change, '可比项与上期持平')
  assert.match(tied['max-note'], /月牙岛、薄荷岛并列/)
  assert.match(tied['largest-change'], /月牙岛、薄荷岛.*并列/)
  assert.equal(tied.highlights, '月牙岛、薄荷岛并列最高，0 封，在可比项中变化幅度也并列最大')
  assert.equal(readings(series([0, -3, -1], [0, -3, -1]))['largest-change'], '各项均持平')
  const decimals = readings(series([0.2, 0.3, 0], [0.1, 0.2, 0.2]))
  assert.equal(decimals.change, '与上期持平')
  assert.equal(decimals.sum, '0.5')
  assert.equal(readings(series([-8, -2, -4])).max, '-2')
  for (const opts of [
    { sum: false },
    { target: 100 },
    { unit: '℃' },
    { unit: '％' },
    { unit: '周转率' },
    { metric: '平均投递量' },
  ]) {
    const invalid = readings(series([13, 22], [8, 0], opts))
    assert.equal(invalid.sum, undefined)
    assert.equal(invalid.change, undefined)
  }
})

test('表格按列名和唯一标签对齐，保留空白、零、小数与引号', () => {
  const target = series([68, 52, 36])
  const csv =
    '\ufeff指标,本期,项目,单位,备注\r\n投递量,-3.10,薄荷岛,封,"周四,雨"\r\n投递量,0,月牙岛,封,"一行\r\n两行"\r\n投递量,,珊瑚岛,封,"""空"""'
  const plan = reconcileImport(target, parseTable(csv))
  assert.deepEqual(
    plan.matches.map(({ index, raw }) => [index, raw]),
    [
      [2, '-3.10'],
      [0, '0'],
      [1, ''],
    ],
  )
  assert.deepEqual(plan.conflicts, [])
  assert.deepEqual(plan.missing, [])
  const paste = parseTable('珊瑚岛\t0.00\n薄荷岛\t\n月牙岛\t44')
  assert.deepEqual(
    reconcileImport(target, paste).matches.map(r => r.index),
    [1, 2, 0],
  )
  assert.equal(parseTable('"a,""b""",9')[0].label, 'a,"b"')
  assert.deepEqual(
    target.rows.map(r => r.value),
    [68, 52, 36],
  )
})
test('套用模板按保存时的字段匹配，忽略首尾空白并保留内部空格和数值精度', () => {
  const target = series([1, 2, 3], [], { kind: 'trend', metric: ' 投 递 量 ', unit: '\t封　' })
  target.rows.forEach((row, i) => {
    row.label = [' 月 牙岛　', '\t珊瑚岛', '薄荷岛 '][i]
    row.time = [1, 3, 5][i]
  })
  const rows = parseTable(
    '项目,本期,单位,指标,时间坐标\n珊瑚岛,0.00,封,投 递 量,3\n月 牙岛,,封,投 递 量,1\n新点,6,封,投 递 量,2',
  )
  const original = structuredClone(target)
  assert.deepEqual(reconcileImport(target, rows), {
    matches: [
      { index: 1, label: '珊瑚岛', raw: '0.00' },
      { index: 0, label: '月 牙岛', raw: '' },
    ],
    missing: [{ label: '薄荷岛', index: 2 }],
    additions: [{ label: '新点', raw: '6', time: 2 }],
    conflicts: [],
  })
  assert.deepEqual(target, original)
  const spaced = { label: '　月 牙岛 ', raw: ' 0.10 ', unit: ' 封 ', metric: ' 投 递 量\t', time: ' 1 ' }
  assert.deepEqual(reconcileImport(target, [spaced]).matches, [{ index: 0, label: '月 牙岛', raw: '0.10' }])
  assert.equal(spaced.raw, ' 0.10 ')
  assert.match(reconcileImport(target, [spaced, rows[1]]).conflicts[0].reason, /重复/)
  target.rows[1].label = '月 牙岛'
  assert.match(reconcileImport(target, [spaced]).conflicts[0].reason, /重复/)
})
test('重名、冲突单位和指标、缺项、新项需独立处理', () => {
  const target = series([68, 52, 36])
  const plan = reconcileImport(
    target,
    parseTable(
      '月牙岛,7,封,投递量\n月牙岛,9,封,投递量\n珊瑚岛,2,吨,投递量\n新岛,4,封,投递量\n北岛,1,封,返件量\n,4,封,投递量\n西岛,1e500,封,投递量',
    ),
  )
  assert.equal(plan.matches.length, 0)
  assert.deepEqual(plan.missing, [{ label: '薄荷岛', index: 2 }])
  assert.deepEqual(
    plan.additions.map(r => r.label),
    ['新岛'],
  )
  assert.match(plan.conflicts.map(r => r.reason).join(' '), /重复.*重复.*单位.*指标.*为空.*无效/)
  target.rows[1].label = '月牙岛'
  assert.match(reconcileImport(target, parseTable('月牙岛,5')).conflicts[0].reason, /重复/)
  for (const text of ['a,b,c,d,e,f', 'a,b\nc', 'a,"b', '"a"x,b', '项目,本期,值\n甲,2,3', '项目,本期\n'])
    assert.throws(() => parseTable(text))
})
test('趋势按原始时间轴匹配，不用粘贴顺序补缺口', () => {
  const target = series([68, null, 36], [], { kind: 'trend' })
  target.rows.forEach((r, i) => {
    r.time = [0, 2, 5][i]
  })
  const plan = reconcileImport(
    target,
    parseTable('项目,本期,x\n薄荷岛,3,5\n月牙岛,7,1\n珊瑚岛,,2\n新点,0,3\n新点二,4,2\n新点三,3,'),
  )
  assert.deepEqual(
    plan.matches.map(({ index, raw }) => [index, raw]),
    [
      [2, '3'],
      [1, ''],
    ],
  )
  assert.equal(plan.conflicts.length, 3)
  assert.deepEqual(plan.additions, [{ label: '新点', raw: '0', time: 3 }])
})

test('按数据行和 UTF-8 字节计导入上限，空行与带引号的换行不改变分隔符', () => {
  const rows = Array.from({ length: 5000 }, (_, i) => '项目' + i + ',2').join('\n')
  for (const header of ['', '项目,本期\n'])
    for (const suffix of ['', '\n']) {
      assert.equal(parseTable(header + rows + suffix).length, 5000)
      assert.throws(() => parseTable(header + rows + '\n新行,3' + suffix), /5,000/)
    }
  assert.throws(() => parseTable('信'.repeat(350000) + ',2'), /1 MB/)
  assert.throws(() => parseTable('""'), /项目/)
  assert.throws(() => parseTable('项目,本期,' + 'a,'.repeat(31)), /32 列/)
  assert.deepEqual(parseTable('\n"甲\n岛"\t2\n乙岛\t3'), [
    { label: '甲\n岛', raw: '2' },
    { label: '乙岛', raw: '3' },
  ])
  assert.deepEqual(parseTable('"甲\t岛",4'), [{ label: '甲\t岛', raw: '4' }])
})

test('单项差值溢出时不把剩余小变化当作合计或变化最大项', () => {
  const group = series([-1e308, 8], [1e308, 6])
  const result = readings(group)
  assert.equal(result.delta, '超出范围')
  assert.equal(result.change, '超出计算范围')
  assert.equal(rowReading('item-change', group.rows[0], group.unit), '变化超出计算范围')
  assert.equal(rowReading('item-change', group.rows[1], group.unit), '比上期多 2 封')
  assert.equal(result['largest-change-label'], '—')
  assert.match(result['largest-change'], /超出计算范围/)
  assert.match(result.highlights, /珊瑚岛最多.*超出计算范围/)
  assert.doesNotMatch(JSON.stringify(result), /Infinity|NaN|变化最大|暂无可比/)
  assert.equal(readings({ ...group, unit: '%' }).change, undefined)
})

test('相反方向的超大变化仍按所有原始配对求和，不误报持平或剔除成对数据', () => {
  const result = readings(series([-1e308, 1e308, 5], [1e308, -1e308, 2]))
  assert.equal(result.sum, '5')
  assert.equal(result.delta, '+3')
  assert.equal(result.change, '比上期多 3 封')
  assert.match(result['max-note'], /珊瑚岛最多.*变化超出计算范围/)
  assert.equal(result['largest-change-label'], '—')
  assert.doesNotMatch(result.highlights, /薄荷岛|持平|变化最大|Infinity|NaN/)
})

test('精确区分大整数、极小值和零，温度和百分比用合适的结论', () => {
  const plan = reconcileImport(series([1, 2, 3]), parseTable('月牙岛,1e-500\n珊瑚岛,0.0e-500\n薄荷岛,5e-324'))
  assert.deepEqual(
    plan.matches.map(row => row.raw),
    ['0.0e-500', '5e-324'],
  )
  assert.deepEqual(
    plan.conflicts.map(row => row.label),
    ['月牙岛'],
  )
  const large = readings(series([1000000000000, 1], [1000000000000, 0]))
  assert.equal(large.sum, '1000000000001')
  assert.equal(large.delta, '+1')
  assert.equal(readings(series([12, 8], [12, 8])).highlights, '月牙岛最多，12 封。各项均持平')
  const temperature = readings(series([-1, -4], [-2, -3], { unit: '°C', metric: '气温' }))
  assert.equal(temperature['max-note'], '月牙岛最高，-1 °C，比上期多 1 °C')
  const percentage = readings(series([30, 18], [20, 18], { unit: '％', metric: '占比' }))
  assert.equal(percentage['max-note'], '月牙岛最高，30%，比上期多 10 个百分点')
  assert.equal(percentage.change, undefined)
})
