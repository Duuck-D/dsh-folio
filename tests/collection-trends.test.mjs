import test from 'node:test'
import assert from 'node:assert/strict'
import { trendMetrics, trendPaths, trendSeries } from '../lib/core.js'

const work = (key, issue, parent, branch, series = 'post') => ({
  key,
  issue,
  parent,
  branch,
  series,
  id: key,
  created: issue,
  title: '小鲸邮局',
})
const islands = ['月牙岛', '珊瑚岛', '薄荷岛']
const chart = (values, extra = {}) => ({
  metric: '投递量',
  unit: '封',
  kind: 'bars',
  sum: true,
  rows: values.map((raw, i) => ({
    label: islands[i],
    raw: raw == null ? '' : String(raw),
    value: raw == null ? null : Number(raw),
    previous: 999,
  })),
  ...extra,
})
const period = (issue, ...charts) => ({ issue, charts })
const model = (...charts) => trendMetrics(charts.map((data, i) => period(i + 12, data)))
const values = plot => plot.points.map(p => p.value)

test('按父期取原卡、主线和多级分支，忽略同标题的其他系列及未关联作品', () => {
  const root = work('root', 12)
  const first = work('a', 13, 'root')
  const fork = work('b', 13, 'root', 1)
  const child = work('c', 14, 'b', 1)
  const works = [
    work('d', 14, 'a'),
    work('e', 15, 'c', 2),
    child,
    fork,
    root,
    first,
    work('f', 13, 'root', 1, 'other'),
    { ...root, key: 'standalone', series: undefined },
  ]
  const original = structuredClone(works)
  const paths = trendPaths(works, fork)
  assert.equal(paths.selected, 1)
  assert.deepEqual(
    paths.tips.map(tip => paths.path(tip).map(w => w.key)),
    [
      ['root', 'a', 'd'],
      ['root', 'b', 'c'],
      ['root', 'b', 'c', 'e'],
    ],
  )
  assert.equal(trendPaths(works, root).selected, 0)
  assert.equal(trendPaths(works, works.at(-1)).tips.length, 0)
  assert.deepEqual(works, original)
})

test('同一分支号和期号的并发保存按各自父链拆开，不能用编号拼接', () => {
  const root = work('root', 12)
  const a = work('a', 13, 'root', 4)
  const b = work('b', 13, 'root', 4)
  const c = work('c', 14, 'a', 4)
  const d = work('d', 14, 'b', 4)
  const e = work('e', 16, 'missing', 4)
  const paths = trendPaths([d, c, root, a, b, e], b)
  assert.equal(paths.collision, true)
  assert.equal(new Set(paths.names).size, paths.names.length)
  assert.deepEqual(paths.path(paths.tips[paths.selected]), [root, b, d])
  assert.deepEqual(paths.path(c), [root, a, c])
  assert.deepEqual(paths.path(e), [e])
  const unrelated = work('standalone', 13, 'some-other-parent')
  assert.equal(trendPaths([root, unrelated], root).tips.length, 2)
})

test('主线缺期两侧保留读数，按真实期号留空，极大期号不创建填充数组', () => {
  const root = work('root', 12)
  const end = work('end', 14, 'missing')
  const path = trendPaths([root, end], end)
  assert.deepEqual(path.path(end), [root, end])
  const { metrics } = trendMetrics([period(12, chart([5])), period(14, chart([0])), period(15, chart([-2]))])
  const { points } = trendSeries(metrics[0])
  assert.deepEqual(
    points.map(p => p.x),
    [0, 2 / 3, 1],
  )
  assert.deepEqual(
    points.map(p => p.join),
    [false, false, true],
  )
  assert.deepEqual(
    points.map(p => p.change),
    ['—', '—', '-2 封'],
  )
  const gap = trendMetrics([period(1, chart([1])), period(Number.MAX_SAFE_INTEGER, chart([2]))])
  assert.equal(trendSeries(gap.metrics[0]).points.length, 2)
})

test('小鲸邮局按明确指标和标签对齐，保留原始精度，不从 data-previous 虚构上期', () => {
  const original = chart([68, 52, 36])
  const changed = chart([72, 44, '80.00'], { metric: ' 投递量 ', unit: ' 封 ' })
  changed.rows.reverse()
  changed.rows[0].label = '　薄荷岛 '
  const copy = structuredClone(changed)
  const { metrics, notes } = model(original, changed, chart([72, 90, 80]))
  assert.equal(metrics.length, 1)
  assert.deepEqual(notes, [])
  const group = metrics[0]
  assert.deepEqual(group.labels, islands)
  assert.equal(group.sum, true)
  const plot = trendSeries(group)
  assert.deepEqual(values(plot), [156, 196, 242])
  assert.deepEqual(
    plot.points.map(p => p.change),
    ['—', '+40 封', '+46 封'],
  )
  assert.deepEqual(
    plot.points.map(p => p.join),
    [false, true, true],
  )
  const mint = trendSeries(group, '薄荷岛')
  assert.deepEqual(values(mint), [36, 80, 80])
  assert.equal(mint.points[1].reading, '80.00 封')
  assert.equal(mint.points[2].change, '持平')
  assert.deepEqual(changed, copy)
})

test('同一期重复图表须有独立图表键，不能按出现位置、相似指标或单位猜测匹配', () => {
  const a = chart([5])
  const b = chart([8])
  const ambiguous = trendMetrics([period(12, a, b), period(13, a), period(14, b)])
  assert.match(ambiguous.notes.join(''), /图表键/)
  const plot = trendSeries(ambiguous.metrics[0])
  assert.deepEqual(values(plot), [null, 5, 8])
  const left = chart([6], { key: '甲' })
  const right = chart([9], { key: '乙' })
  const keyed = trendMetrics([period(12, left, right), period(13, right, left)])
  assert.deepEqual(
    keyed.metrics.map(group => values(trendSeries(group))),
    [
      [6, 6],
      [9, 9],
    ],
  )
  const conflict = model(
    a,
    chart([1], { unit: '箱' }),
    chart([2], { metric: '投递总量' }),
    chart([3, 4], { kind: 'trend' }),
  )
  assert.equal(conflict.metrics.length, 4)
  assert.ok(conflict.metrics.every(group => !group.comparable && !group.sum))
  assert.match(conflict.notes.join(''), /单位不同.*条形图/)
  const missing = model(chart([5], { metric: '' }), chart([3], { unit: ' ' }))
  assert.equal(missing.metrics.length, 0)
  assert.match(missing.notes.join(''), /未标明/)
})

test('重名和空标签使该图留空，标签增删只按同名项目比较', () => {
  const repeated = chart([20, 10])
  repeated.rows[1].label = ' 月牙岛 '
  const unnamed = chart([100])
  unnamed.rows[0].label = ' '
  const result = model(chart([0, 1]), repeated, unnamed, chart([2]))
  const group = result.metrics[0]
  assert.equal(group.sum, false)
  assert.equal(group.initial, '月牙岛')
  assert.deepEqual(values(trendSeries(group)), [0, null, null, 2])
  assert.equal(trendSeries(group, '珊瑚岛').points[3].reading, '未记录')
  assert.match(result.notes.join(''), /标签为空或重复.*项目有增减/)
})

test('未记录与真实零值分开，合计区分本期有效值和连续两期成对变化', () => {
  const { metrics } = model(
    chart([2, 10]),
    chart([0, null]),
    chart([3, 15]),
    chart([null, null]),
    chart([1, 4]),
  )
  const total = trendSeries(metrics[0])
  assert.deepEqual(values(total), [12, 0, 18, null, 5])
  assert.equal(total.partial, true)
  assert.equal(total.points[1].reading, '0 封（1/2 项）')
  assert.deepEqual(
    total.points.map(p => p.change),
    ['—', '可比 1 项 · -2 封', '可比 1 项 · +3 封', '—', '—'],
  )
  assert.ok(total.points.every(p => !p.join))
  assert.deepEqual(values(trendSeries(metrics[0], '珊瑚岛')), [10, null, 15, null, 4])
  const first = trendSeries(metrics[0], '月牙岛')
  assert.deepEqual(
    first.points.map(p => p.join),
    [false, true, true, false, false],
  )
  assert.equal(first.points[2].change, '+3 封')
  const empty = trendSeries(model(chart([null]), chart([null])).metrics[0])
  assert.equal(empty.count, 0)
  assert.deepEqual(values(empty), [null, null])
})

test('目标、比例、均值、温度和未明确声明可加的图表都不能求和', () => {
  for (const extra of [{ target: 100 }, { sum: false }, { metric: '平均投递量' }, { unit: '°C' }]) {
    const group = model(chart([1, 2]), chart([4, 5], extra)).metrics
    assert.ok(group.every(g => !g.sum))
  }
  const percent = model(chart([80], { unit: '％' }), chart(['85.0'], { unit: '%' })).metrics[0]
  assert.equal(percent.sum, false)
  const end = trendSeries(percent).points[1]
  assert.equal(end.change, '+5 个百分点')
  assert.equal(end.reading, '85.0%')
  const bad = model(chart([-5], { target: 8 }), chart([1], { target: -8 }))
  assert.equal(bad.metrics.length, 0)
  assert.match(bad.notes.join(''), /目标/)
})

function timed(labels, times, base = 0) {
  return chart([], {
    kind: 'trend',
    sum: false,
    rows: labels.map((label, i) => ({
      label,
      raw: String(base + i),
      value: base + i,
      time: times?.[i],
    })),
  })
}

test('趋势图跨期校验严格递增时间轴、坐标与标签对应关系，以及隐式时间顺序', () => {
  const good = timed(['早', '午', '晚'], [1, 2, 3])
  const result = model(
    good,
    timed(['早', '晚'], [1, 3]),
    timed(['早', '午', '晚'], [1, 2.5, 3]),
    timed(['早', '午', '晚']),
    timed(['早', '晚'], [1, 1]),
    timed(['早', '晚'], [1]),
    good,
  )
  assert.deepEqual(values(trendSeries(result.metrics[0], '早')), [0, 0, null, null, null, null, 0])
  assert.match(result.notes.join(''), /时间坐标/)
  const reversed = model(timed(['早', '晚']), timed(['晚', '早']))
  assert.equal(reversed.metrics[0].comparable, false)
  assert.match(reversed.notes.join(''), /顺序/)
})

test('时间标签整体更换后，连续两期独立成组并优先显示，仍保留首期的横轴位置', () => {
  const { metrics } = model(
    timed(['早', '晚']),
    timed(['白天', '夜间'], undefined, 2),
    timed(['白天', '夜间'], undefined, 5),
  )
  assert.equal(metrics.length, 2)
  const [later, first] = metrics
  assert.match(later.name, /第 13 期起/)
  assert.match(first.name, /第 12 期起/)
  assert.equal(later.comparable, true)
  assert.equal(first.comparable, false)
  assert.deepEqual(values(trendSeries(first)), [0, null, null])
  const plot = trendSeries(later, '夜间')
  assert.deepEqual(values(plot), [null, 3, 6])
  assert.deepEqual(
    plot.points.map(p => [p.x, p.join, p.change]),
    [
      [0, false, '—'],
      [0.5, false, '—'],
      [1, true, '+3 封'],
    ],
  )
})

test('同名时间点改了坐标后独立比较，回到原坐标只续接原组，缺口两侧不连线', () => {
  const morning = ['早', '午', '晚']
  const { metrics } = model(
    timed(morning, [1, 2, 3], 10),
    timed(['早', '晚'], [1, 3], 11),
    timed(morning, [1, 2.5, 3], 20),
    timed(morning, [1, 2.5, 3], 23),
    timed(morning, [1, 2, 3], 30),
  )
  assert.equal(metrics.length, 2)
  const [early, late] = metrics.map(group => trendSeries(group, '早'))
  assert.deepEqual(values(early), [10, 11, null, null, 30])
  assert.deepEqual(values(late), [null, null, 20, 23, null])
  assert.equal(early.points[4].join, false)
  assert.equal(early.points[4].change, '—')
  assert.equal(late.points[2].join, false)
  assert.equal(late.points[2].change, '—')
  assert.equal(late.points[3].change, '+3 封')
})

test('删去冲突时间点后若两组都可对齐，只沿用相邻的上期分组', () => {
  const labels = ['早', '午', '晚']
  const { metrics } = model(
    timed(labels, [1, 2, 3], 1),
    timed(labels, [1, 2.5, 3], 4),
    timed(['早', '晚'], [1, 3], 7),
  )
  assert.equal(metrics.length, 2)
  const plot = trendSeries(metrics[0], '早')
  assert.deepEqual(values(plot), [null, 4, 7])
  assert.equal(plot.points[2].join, true)
  assert.equal(plot.points[2].change, '+3 封')
  assert.deepEqual(values(trendSeries(metrics[1], '早')), [1, null, null])
})

test('不同目标各自比较实际值，目标无效的期次留空，目标图换项目后仍可成组', () => {
  const goal = (value, target) => chart([value], { target })
  const { metrics, notes } = model(goal(2, 10), goal(6, 20), goal(8, 20), goal(9, 0), goal(4, 10))
  assert.equal(metrics.length, 2)
  assert.ok(metrics.every(group => group.comparable && !group.sum))
  assert.match(notes.join(''), /目标值不同.*有效目标/)
  assert.match(metrics[0].name, /目标 10 封/)
  assert.match(metrics[1].name, /目标 20 封/)
  const first = trendSeries(metrics[0])
  assert.deepEqual(values(first), [2, null, null, null, 4])
  assert.ok(first.points.every(p => !p.join && p.change === '—'))
  const later = trendSeries(metrics[1])
  assert.deepEqual(values(later), [null, 6, 8, null, null])
  assert.equal(later.points[1].change, '—')
  assert.equal(later.points[2].change, '+2 封')
  const island = goal(9, 10)
  island.rows[0].label = '薄荷岛'
  const changed = model(goal(4, 10), island, island)
  assert.equal(changed.metrics.length, 2)
  assert.deepEqual(values(trendSeries(changed.metrics[0])), [null, 9, 9])
})

test('十进制合计、超大变化和恒定读数不会产生假变化或非有限坐标', () => {
  const numbers = model(chart([0.1, 0.2]), chart([0.3, 0]))
  const stable = trendSeries(numbers.metrics[0])
  assert.deepEqual(values(stable), [0.3, 0.3])
  assert.deepEqual(
    stable.points.map(p => p.y),
    [0.5, 0.5],
  )
  assert.equal(stable.points[1].change, '持平')
  const huge = model(chart([1e308, -1e308, 2]), chart([-1e308, 1e308, 5])).metrics[0]
  assert.equal(trendSeries(huge).points[1].change, '+3 封')
  const extreme = trendSeries(huge, '月牙岛')
  assert.match(extreme.points[1].change, /超出范围/)
  assert.deepEqual(
    extreme.points.map(p => p.y),
    [0, 1],
  )
  const overflow = trendSeries(model(chart([1, 2]), chart([1e308, 1e308])).metrics[0])
  assert.equal(overflow.points[1].value, null)
  assert.match(overflow.points[1].reading, /超出计算范围/)
})

test('分支开头缺期时可追到已确认的同系列原卡，不能代入主线同号期次', () => {
  const root = { ...work('post', 12), origin: { scope: 'conversation' } }
  const main = work('main', 13, root.key)
  const fork = work('fork', 14, 'missing', 1)
  const paths = trendPaths([root, main, fork], fork)
  assert.deepEqual(paths.path(fork), [root, fork])
  assert.deepEqual(paths.path(main), [root, main])
  const noRoot = trendPaths([main, fork], fork)
  assert.deepEqual(noRoot.path(fork), [fork])
})

test('乱序期次先排序，冲突期号的所有版本留空，不能让后出现的记录覆盖另一版本', () => {
  const profile = trendMetrics([
    period(14, chart([2])),
    period(12, chart([1])),
    period(13, chart([7])),
    period(13, chart([9])),
  ])
  assert.match(profile.notes.join(''), /第 13 期有多个版本/)
  const plot = trendSeries(profile.metrics[0])
  assert.deepEqual(values(plot), [1, null, 2])
  assert.deepEqual(
    plot.points.map(p => p.change),
    ['—', '—', '—'],
  )
  assert.ok(plot.points.every(p => !p.join))
  const invalid = chart([null], { sum: false })
  invalid.rows[0].raw = '无效'
  const empty = trendSeries(model(invalid, chart([null])).metrics[0])
  assert.equal(empty.scale, undefined)
  assert.deepEqual(
    empty.points.map(p => p.reading),
    ['读数无效', '缺失'],
  )
})

test('只收录原卡与分支时，选原卡可以直接看到唯一一条已有两期的路径', () => {
  const root = work('root', 12)
  const fork = work('fork', 13, 'root', 2)
  const paths = trendPaths([root, fork], root)
  assert.deepEqual(paths.tips, [fork])
  assert.deepEqual(paths.path(paths.tips[paths.selected]), [root, fork])
})
