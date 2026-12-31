import test from 'node:test'
import assert from 'node:assert/strict'
import { bestPair, compare, rank } from '../assets/vendor/folio-compare.js'

// Import the exact optional browser module served by the packed plug-in.
function series(data, options = {}) {
  const rows = data.map(([label, value, time]) => ({
    label,
    raw: value == null ? '' : String(value),
    value,
    time,
  }))
  return { kind: 'bars', metric: '交付量', unit: '项', sum: false, rows, ...options }
}
const week = [
  ['周一', 7],
  ['周二', 11],
  ['周三', 14],
]
const now = [
  ['周二', 13],
  ['周一', 12],
  ['周三', 7],
]
const before = series(week, { sum: true })
const after = series(now, { sum: true })

test('按标签关联原始记录，交换方向后重算变化和基准', () => {
  const report = compare(before, after)
  assert.equal(report.headline, '合计持平，周三交付量减半')
  assert.match(report.detail, /32 项 → 32 项/)
  assert.match(report.detail, /周一、周二合计多 7 项，周三少 7 项/)
  assert.deepEqual(
    report.rows.map(r => r.delta),
    [5, 2, -7],
  )
  assert.equal(report.rows[0].a, before.rows[0])
  assert.equal(report.rows[0].b, after.rows[1])
  assert.equal(report.rows[2].rate, -50)
  const reverse = compare(after, before)
  assert.deepEqual(
    reverse.rows.map(r => r.delta),
    [-2, -5, 7],
  )
  assert.equal(reverse.rows[2].rate, 100)
  assert.equal(reverse.rows[0].a, after.rows[0])
})

test('仅汇总有双方数值的标签，保留新增、缺项、无效读数和真实的零', () => {
  const initial = compare(
    before,
    series(
      [
        ['周一', 12],
        ['周三', 7],
      ],
      { sum: true },
    ),
  )
  assert.equal(initial.count, 2)
  assert.match(initial.detail, /21 项 → 19 项.*2 \/ 3/)
  assert.equal(initial.rows[1].b, undefined)
  assert.equal(initial.rows[1].delta, undefined)
  const partial = compare(
    series([
      ['甲', 0],
      ['乙', 5],
      ['丙', 3],
    ]),
    series([
      ['甲', 3],
      ['丙', null],
      ['丁', 0],
    ]),
  )
  assert.deepEqual(
    partial.rows.map(r => [r.label, r.delta]),
    [
      ['甲', 3],
      ['乙', undefined],
      ['丙', undefined],
      ['丁', undefined],
    ],
  )
  assert.equal(partial.rows[0].rate, undefined)
  assert.equal(partial.rows[2].b.value, null)
  assert.equal(partial.rows[3].b.value, 0)
  assert.equal(partial.count, 1)
})

test('已知单位或指标冲突、无法唯一匹配时不可强行比较', () => {
  for (const [second, expected] of [
    [series(now, { metric: '返工量' }), /指标不同/],
    [series(now, { unit: '小时' }), /单位不同/],
    [series(now, { kind: 'trend' }), /类型不同/],
    [
      series([
        ['周一', 1],
        ['周一', 2],
      ]),
      /重复/,
    ],
    [series([['', 3]]), /为空/],
    [series([['周末', 1]]), /同名/],
    [series([['周一', null]]), /成对/],
  ]) {
    const issue = compare(before, second, true)
    assert.match(issue.reason, expected)
    assert.equal(issue.confirm, undefined)
    assert.equal(issue.rows, undefined)
  }
})

test('未声明口径的卡片要求确认，确认只影响本次比较', () => {
  for (const underspecified of [series(now, { metric: '' }), series(now, { unit: '' })]) {
    assert.equal(compare(underspecified, underspecified).confirm, true)
    assert.equal(compare(underspecified, underspecified, true).count, 3)
    assert.equal(compare(underspecified, underspecified).confirm, true)
  }
  assert.equal(compare(before, series(now, { metric: '' })).confirm, true)
  assert.ok(!compare(before, series(now)).headline.includes('合计'))
})

test('百分数用百分点，温度、均值不求和，负数基准不计算变化率', () => {
  const pct = series(
    [
      ['甲', 80],
      ['乙', 44],
    ],
    { metric: '通过率', unit: '%', sum: true },
  )
  const revised = series(
    [
      ['甲', 85],
      ['乙', 43],
    ],
    { metric: '通过率', unit: '％', sum: true },
  )
  const report = compare(pct, revised)
  assert.match(report.headline, /比基准高 5 个百分点/)
  assert.equal(report.rows[0].rate, undefined)
  assert.doesNotMatch(report.headline, /合计/)
  for (const params of [{ metric: '平均工时' }, { unit: '°C' }, { metric: '人均值' }, { unit: '℃' }]) {
    const result = compare({ ...before, ...params }, { ...after, ...params })
    assert.doesNotMatch(result.headline, /合计/)
    if (params.unit) assert.equal(result.rows[0].rate, undefined)
  }
  assert.equal(compare(series([['甲', -2]]), series([['甲', 2]])).rows[0].rate, undefined)
})

test('逐侧计算各自目标，完成率变化可与原值方向相反', () => {
  const goals = (n, t) => series([['甲', n]], { target: t })
  const result = compare(goals(80, 100), goals(90, 200))
  assert.deepEqual(result.targets, [100, 200])
  assert.deepEqual(result.rows[0].progress, [80, 45])
  assert.equal(result.rows[0].points, -35)
  assert.equal(result.rows[0].delta, 10)
  assert.match(result.headline, /实际值增加 10 项，完成率减少 35 个百分点/)
  assert.match(compare(goals(80, 100), goals(80, 200)).headline, /实际值持平，完成率减少 40 个百分点/)
  assert.equal(compare(goals(80, 100), goals(120, 100)).rows[0].progress[1], 120)
  for (const second of [goals(0, 0), goals(2, NaN), goals(2, undefined), goals(-1, 3)])
    assert.match(compare(goals(1, 2), second).reason, /目标/)
})

test('显式时间轴按真实间隔对齐，缺口和单侧采样不补零', () => {
  const a = series(
    [
      ['初', 2, 10],
      ['中', null, 12],
      ['末', 8, 30],
    ],
    { kind: 'trend' },
  )
  const b = series(
    [
      ['初', 3, 10],
      ['晚', 7, 25],
      ['末', 3, 30],
    ],
    { kind: 'trend' },
  )
  const report = compare(a, b)
  assert.deepEqual(
    report.rows.map(r => [r.label, r.x, r.delta]),
    [
      ['初', 0, 1],
      ['中', 0.1, undefined],
      ['晚', 0.75, undefined],
      ['末', 1, -5],
    ],
  )
  for (const invalid of [
    [
      ['初', 2, 10],
      ['中', 4, 10],
    ],
    [
      ['初', 2, 10],
      ['中', 4],
    ],
    [
      ['初', 2, 9],
      ['末', 7, 30],
    ],
    [
      ['初', 2],
      ['中', 1],
    ],
    [
      ['初', 3, 10],
      ['午', 1, 12],
    ],
    [
      ['初', 2, NaN],
      ['中', 1, 20],
    ],
  ])
    assert.match(compare(a, series(invalid, { kind: 'trend' })).reason, /时间/)
})

test('隐式时间轴只合并顺序明确的缺项，不猜测矛盾的先后关系', () => {
  const line = text =>
    series(
      [...text].map(c => [c, 2]),
      { kind: 'trend' },
    )
  assert.deepEqual(
    compare(line('甲乙丁'), line('甲乙丙丁')).rows.map(r => r.label),
    [...'甲乙丙丁'],
  )
  assert.match(compare(line('甲乙丙'), line('甲丙乙')).reason, /顺序/)
  assert.match(compare(line('甲乙丁'), line('甲丙丁')).reason, /顺序/)
})

test('不展示溢出的差值或总量，极端时间值可定位，十进制合计不产生虚假变化', () => {
  const max = Number.MAX_VALUE
  const large = n =>
    series(
      [
        ['甲', n, -max],
        ['乙', 1, 0],
        ['丙', 2, max],
      ],
      { kind: 'trend', sum: true },
    )
  const change = compare(large(max), large(-max))
  assert.deepEqual(
    change.rows.map(r => r.x),
    [0, 0.5, 1],
  )
  assert.equal(change.rows[0].delta, undefined)
  assert.equal(change.count, 2)
  assert.equal(change.headline, '合计变化超出计算范围')
  assert.doesNotMatch(change.detail + change.headline, /持平|NaN|Infinity/)
  const high = compare(large(max), large(max))
  assert.doesNotMatch(high.detail + high.headline, /NaN|Infinity/)
  const decimals = compare(
    series(
      [
        ['x', 0.1],
        ['y', 0.2],
      ],
      { sum: true },
    ),
    series(
      [
        ['x', 0.3],
        ['y', 0],
      ],
      { sum: true },
    ),
  )
  assert.match(decimals.headline, /合计持平/)
  assert.match(decimals.detail, /0.3 项 → 0.3 项/)
})

test('对比合计包含两侧有值的极端配对，不把小项当作变化最大项', () => {
  const input = (n, extra) =>
    series(
      [
        ['甲', n],
        ['乙', -n],
        ['丙', extra],
      ],
      { sum: true },
    )
  const left = input(1e308, 2)
  const right = input(-1e308, 5)
  const report = compare(left, right)
  assert.equal(report.count, 1)
  assert.equal(report.headline, '合计增加 3 项')
  assert.match(report.detail, /2 项 → 5 项.*合计包含 3 项.*超出计算范围/)
  assert.doesNotMatch(report.headline + report.detail, /变化最大|丙|NaN|Infinity/)
  const partial = compare(left, input(-1e308, null))
  assert.match(partial.reason, /超出计算范围/)
  const extra = compare(left, { ...right, rows: [...right.rows, { label: '丁', value: 8 }] })
  assert.equal(extra.headline, '可比项合计增加 3 项')
  assert.match(extra.detail, /超出计算范围.*未配对/)
})

test('推荐有效配对，不把真实零、未标值和溢出当成相同情况', () => {
  const a = series([
    ['零', 0],
    ['空', null],
    ['溢出', -1e308],
    ['上期', 1],
  ])
  const b = series([
    ['新增', 1],
    ['溢出', 1e308],
    ['空', 1],
    ['零', 0],
  ])
  const pair = bestPair([a], [b])
  assert.deepEqual(pair, {
    first: 0,
    second: 0,
    count: 1,
    total: 5,
    metric: '交付量',
    unit: '项',
    confirm: false,
  })
  const report = compare(a, b)
  assert.equal(report.count, pair.count)
  assert.equal(report.rows.length, pair.total)
  assert.match(report.headline, /超出计算范围/)
  assert.doesNotMatch(report.headline, /持平|合计/)
  assert.equal(bestPair([series([['溢出', -1e308]])], [b]), undefined)
  assert.equal(bestPair([series([['空', null]])], [b]), undefined)
})

test('多图卡按口径、有效配对数、未配对数、原始顺序依次优选', () => {
  const charts = [
    series(now, { metric: '' }),
    series(now.slice(0, 1)),
    series([...now, ['周四', 5]]),
    after,
    after,
  ]
  assert.deepEqual(bestPair([series(week, { metric: '返工量' }), before], charts), {
    first: 1,
    second: 3,
    metric: '交付量',
    unit: '项',
    count: 3,
    total: 3,
    confirm: false,
  })
  const options = charts.map(c => bestPair([before], [c]))
  assert.deepEqual(
    [...options].sort(rank).map(p => [p.confirm, p.count, p.total]),
    [
      [false, 3, 3],
      [false, 3, 3],
      [false, 3, 4],
      [false, 1, 3],
      [true, 3, 3],
    ],
  )
  assert.equal(bestPair([before], charts.slice(0, 2)).second, 1)
  assert.equal(bestPair([before], []), undefined)
})

test('同名卡和同单位卡不能绕过指标、目标、标签与时间轴检查', () => {
  const charts = [
    series(now, { metric: '返工量' }),
    series(now, { unit: '件' }),
    series(now, { kind: 'trend' }),
    series([
      ['周一', 1],
      ['周一', 2],
    ]),
    series([
      ['', 1],
      ['周二', 1],
    ]),
    series([['甲', 2]]),
    series(now, { target: 90 }),
    series(now, { target: NaN }),
  ]
  for (const other of charts) {
    assert.ok(compare(before, other).reason)
    assert.equal(bestPair([before], [other]), undefined)
    assert.equal(bestPair([other], [before]), undefined)
  }
  const timeline = rows => series(rows, { kind: 'trend' })
  const days = timeline(week.map(([day, value], i) => [day, value, i]))
  for (const other of [
    timeline(week),
    timeline([['周一', 8, 1]]),
    timeline([
      ['周一', 8, 0],
      ['周二', 8, 0],
    ]),
    timeline([
      ['周三', 8, 2],
      ['周四', 8],
    ]),
  ]) {
    assert.equal(bestPair([days], [other]), undefined)
    assert.ok(compare(days, other).reason)
  }
  assert.equal(bestPair([timeline(week)], [timeline(now)]), undefined)
})

test('未标注的图表只列为待核对，百分号归一化与正式对比一致', () => {
  for (const [a, b] of [
    [before, series(now, { metric: '' })],
    [series(week, { unit: '' }), series(now, { unit: '' })],
  ]) {
    assert.equal(bestPair([a], [b]).confirm, true)
    assert.equal(compare(a, b).confirm, true)
    assert.equal(compare(a, b, true).count, 3)
  }
  const a = series(week, { unit: '％' }),
    b = series(now, { unit: '%' })
  assert.equal(bestPair([a], [b]).unit, '%')
  assert.equal(bestPair([a], [b]).confirm, false)
  assert.equal(compare(a, b).unit, '%')
})
