import { align } from '../compare/data.ts'
import { additive, amount, number, signed, totals } from '../core/metrics.ts'
import { fraction, timeAxis, type Row, type Series } from '../core/series.ts'
import type { Work } from './types.ts'

// Branch numbers are display hints. Two concurrent saves can have the same
// issue AND branch number. Follow actual parents and expose each tip separately.
export function trendPaths(items: Work[], focus: Work) {
  const works = items
    .filter(w => focus.series && w.series === focus.series && Number.isSafeInteger(w.issue) && w.issue! > 0)
    .sort((a, b) => a.issue! - b.issue! || a.created - b.created || a.id.localeCompare(b.id))
  const byKey = new Map(works.map(w => [w.key, w]))
  const original = works.find(w => w.origin && !w.origin.edition && w.key === w.series)
  const collisions = new Set<number>()
  const latest = new Map<number, Work>()
  for (const work of works) {
    const branch = work.branch ?? 0
    const prior = latest.get(branch)
    if (
      prior &&
      (prior.issue === work.issue || (work.parent && byKey.has(work.parent) && work.parent !== prior.key))
    )
      collisions.add(branch)
    latest.set(branch, work)
  }
  latest.clear()
  const previous = new Map<Work, Work>()
  const continued = new Set<Work>()
  for (const work of works) {
    const branch = work.branch ?? 0
    const prior = collisions.has(branch) ? original : (latest.get(branch) ?? original)
    let parent = work.parent ? byKey.get(work.parent) : undefined
    // A missing snapshot can split one path into disjoint runs. Keep both
    // sides of a known gap, but never invent a link to an adjacent issue.
    if (!parent && prior && prior.issue! + 1 < work.issue!) parent = prior
    if (parent && parent.issue! < work.issue!) {
      previous.set(work, parent)
      // An original saved with only a branch is already that branch's first
      // point. Don't default to an otherwise empty one-issue main line.
      if (parent.branch === work.branch || !previous.has(parent)) continued.add(parent)
    }
    latest.set(branch, work)
  }
  const tips = works.filter(w => !continued.has(w)).sort((a, b) => (a.branch ?? 0) - (b.branch ?? 0))
  function path(tip: Work) {
    const result: Work[] = []
    for (let w: Work | undefined = tip; w; w = previous.get(w)) result.push(w)
    return result.reverse()
  }
  const includesFocus = (tip: Work) => path(tip).some(w => w.key === focus.key)
  let selected = tips.findIndex(tip => tip.branch === focus.branch && includesFocus(tip))
  if (selected < 0) selected = tips.findIndex(includesFocus)
  let ordinal = 0
  const names = tips.map((tip, i) => {
    ordinal = i && tips[i - 1].branch === tip.branch ? ordinal + 1 : 1
    const label = tip.branch ? '分支 ' + tip.branch : '主线'
    const repeated = ordinal > 1 || (tips[i + 1] && tips[i + 1].branch === tip.branch)
    return label + (repeated ? '（' + ordinal + '）' : '') + ' · 至第 ' + tip.issue + ' 期'
  })
  return { tips, names, path, selected: Math.max(0, selected), collision: !!collisions.size }
}

export interface TrendChart extends Series {
  key?: string
}

export interface TrendPeriod {
  issue: number
  charts: TrendChart[]
}

interface TrendMetric {
  name: string
  unit: string
  issues: number[]
  samples: Map<number, Map<string, Row>>
  labels: string[]
  initial: string
  sum: boolean
  comparable: boolean
}

function chartId(chart: TrendChart) {
  return JSON.stringify([chart.metric, chart.unit, chart.kind, chart.key, chart.target !== undefined])
}
function normalize(chart: TrendChart): TrendChart {
  const metric = chart.metric.trim()
  const key = chart.key?.trim()
  return {
    ...chart,
    metric,
    unit: chart.unit.trim().replaceAll('％', '%'),
    key: key && key !== metric ? key : undefined,
    rows: chart.rows.map(row => ({ ...row, label: row.label.trim() })),
  }
}

interface TrendGroup {
  axis: TrendChart
  start: number
  samples: TrendMetric['samples']
  counts: Map<string, number>
  sum: boolean
}

function matchGroup(groups: TrendGroup[], chart: TrendChart, issue: number, notes: Set<string>) {
  // A bad goal is invalid on its own, even as the first point of a new group.
  if (chart.target !== undefined) {
    const check = align(chart, chart)
    if ('reason' in check) {
      notes.add('第 ' + issue + ' 期 · ' + check.reason)
      return
    }
  }
  let reason = ''
  // A shorter axis can fit several groups. Give the preceding issue first
  // chance to match so a real adjacent comparison isn't lost to an older run.
  const last = groups.find(group => group.samples.has(issue - 1))
  const candidates = last && last !== groups[0] ? [last, ...groups.filter(g => g !== last)] : groups
  for (const group of candidates) {
    if (group.axis.target !== chart.target) {
      reason ||= '同名指标的目标值不同。'
      continue
    }
    if (chart.kind === 'trend' || chart.target !== undefined) {
      const result = align(group.axis, chart)
      if ('reason' in result) {
        reason = result.reason
        continue
      }
      // Retain each group's union so that a missing label cannot return at
      // another coordinate. Never merge the axes of incompatible groups.
      group.axis = { ...chart, rows: result.ordered.map(entry => entry.a ?? entry.b!) }
    }
    return group
  }
  if (reason) notes.add(reason + '已分开显示。')
  const group: TrendGroup = { axis: chart, start: issue, samples: new Map(), counts: new Map(), sum: true }
  groups.push(group)
  return group
}

// Keep one sample per explicitly identified chart in each issue. A chart's
// position in the document, its heading and its data-previous never match it.
export function trendMetrics(periods: TrendPeriod[]) {
  const notes = new Set<string>()
  const groups = new Map<string, TrendGroup[]>()
  const units = new Map<string, string>()
  const kinds = new Map<string, string>()
  const ordered = [...periods].sort((a, b) => a.issue - b.issue)
  const issues: number[] = []
  for (const [index, period] of ordered.entries()) {
    if (issues.at(-1) === period.issue) continue
    issues.push(period.issue)
    if (ordered[index + 1]?.issue === period.issue) {
      notes.add('第 ' + period.issue + ' 期有多个版本，已略过。请选择对应的分支。')
      continue
    }
    const local = new Map<string, TrendChart | undefined>()
    for (const source of period.charts) {
      const chart = normalize(source)
      const { metric, unit, kind } = chart
      if (!metric || !unit) {
        notes.add('已略过未标明指标或单位的图表。')
        continue
      }
      if (units.has(metric) && units.get(metric) !== unit) notes.add('同名指标的单位不同，已分开显示。')
      if (kinds.has(metric) && kinds.get(metric) !== kind) notes.add('条形图与趋势图已分开显示。')
      units.set(metric, unit)
      kinds.set(metric, kind)
      const key = chartId(chart)
      if (local.has(key)) {
        notes.add('同一期有多张同名图，无法区分。请为各图设置不同且跨期一致的图表键。')
        local.set(key, undefined)
      } else local.set(key, chart)
    }
    for (const [key, chart] of local) {
      if (!chart) continue
      const labels = new Set(chart.rows.map(r => r.label))
      if (!labels.size || labels.has('') || labels.size !== chart.rows.length) {
        notes.add('已略过项目标签为空或重复的图表。')
        continue
      }
      if (chart.kind === 'trend' && (labels.size < 2 || timeAxis(chart.rows).invalid)) {
        notes.add('趋势图需至少两个时间点，时间坐标应完整且严格递增。')
        continue
      }
      const variants = groups.get(key) ?? []
      const group = matchGroup(variants, chart, period.issue, notes)
      if (!group) continue
      groups.set(key, variants)
      group.samples.set(period.issue, new Map(chart.rows.map(row => [row.label, row])))
      for (const { label, value } of chart.rows) {
        group.counts.set(label, (group.counts.get(label) ?? 0) + Number(value !== null))
      }
      group.sum &&= additive(chart)
    }
  }

  const metrics: TrendMetric[] = []
  for (const variants of groups.values()) {
    for (const { axis, start, samples, counts, sum } of variants) {
      const { metric, unit, kind, key, target } = axis
      const labels = [...counts.keys()]
      const changed = sum && [...samples.values()].some(rows => rows.size !== labels.length)
      if (changed) notes.add(metric + '的项目有增减，请逐项查看。')
      const initial = labels.reduce((best, label) => (counts.get(label)! > counts.get(best)! ? label : best))
      const comparable = counts.get(initial)! >= 2
      const name = [
        metric + '（' + unit + '）',
        kind === 'bars' ? '条形图' : '趋势图',
        key,
        target === undefined ? '' : '目标 ' + amount(String(target), unit),
        variants.length > 1 ? '第 ' + start + ' 期起' : '',
      ]
        .filter(Boolean)
        .join(' · ')
      metrics.push({
        name,
        unit,
        issues,
        samples,
        labels,
        initial,
        sum: sum && !changed && comparable,
        comparable,
      })
    }
  }
  metrics.sort((a, b) => Number(b.comparable) - Number(a.comparable))
  return { metrics, notes: [...notes] }
}

export interface TrendPoint {
  issue: number
  value: number | null
  reading: string
  change: string
  join: boolean
  x: number
  y?: number
}

// A point describes that issue. A change only describes matched readings in
// adjacent issues. Do not connect totals if their coverage has changed.
export function trendSeries(metric: TrendMetric, label = '') {
  const { samples, issues, unit } = metric
  const item = label || (metric.sum ? '' : metric.initial)
  let low = Infinity,
    high = -Infinity,
    count = 0
  const points: TrendPoint[] = []
  let partial = false
  let previousCount = 0
  for (const issue of issues) {
    const rows = samples.get(issue)
    const last = samples.get(issue - 1)
    const values: [number, number][] = []
    const pairs: [number, number][] = []
    const row = item ? rows?.get(item) : undefined
    for (const current of item ? (row ? [row] : []) : (rows?.values() ?? [])) {
      if (current.value === null) continue
      values.push([0, current.value])
      const previous = last?.get(current.label)?.value
      if (previous != null) pairs.push([previous, current.value])
    }
    const value = !values.length ? null : row ? row.value : totals(values)[1]
    const valid = value !== null && Number.isFinite(value)
    let reading = !rows ? '无匹配图表' : item && !row ? '未记录' : row?.raw ? '读数无效' : '缺失'
    if (value !== null && !valid) reading = '超出计算范围'
    if (valid) {
      high = Math.max(high, value)
      low = Math.min(low, value)
      count++
      reading = amount(row ? row.raw : number(value), unit)
      if (!item && values.length < metric.labels.length) {
        reading += '（' + values.length + '/' + metric.labels.length + ' 项）'
        partial = true
      }
    }
    let change = '—'
    let join = false
    if (pairs.length && valid && points.at(-1)?.value != null) {
      const delta = totals(pairs)[2]
      change = !Number.isFinite(delta)
        ? '变化超出范围'
        : !delta
          ? '持平'
          : amount(signed(delta), unit === '%' ? '个百分点' : unit)
      if (!item && pairs.length < metric.labels.length) change = '可比 ' + pairs.length + ' 项 · ' + change
      join = pairs.length === values.length && pairs.length === previousCount
    }
    previousCount = values.length
    const x = fraction(issue, issues[0], issues.at(-1)!)
    points.push({ issue, x, join, reading, change, value: valid ? value : null })
  }
  for (const p of points) if (p.value !== null) p.y = 1 - fraction(p.value, low, high)
  return { points, scale: count ? { low, high } : undefined, count, partial }
}
