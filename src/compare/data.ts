import {
  number,
  signed,
  percentage,
  amount,
  additive,
  temperature,
  difference,
  totals as pairedTotals,
} from '../core/metrics.ts'
export { number, signed, percentage, amount } from '../core/metrics.ts'
import { fraction, timeAxis, type Row, type Series } from '../core/series.ts'

export interface Difference {
  label: string
  a?: Row
  b?: Row
  x: number
  delta?: number
  rate?: number
  progress?: [number | undefined, number | undefined]
  points?: number
}

export interface Report {
  rows: Difference[]
  headline: string
  detail: string
  count: number
  unit: string
  metric: string
  kind: Series['kind']
  targets?: [number, number]
}
type Problem = { reason: string; confirm?: boolean }
type Entry = { label: string; a?: Row; b?: Row }

function index(rows: Row[]) {
  const items = new Map<string, Row>()
  for (const row of rows) {
    if (!row.label || items.has(row.label)) return
    items.set(row.label, row)
  }
  return items
}

// Merge implicit timelines at common labels. Two unrelated runs in the same
// interval have no defined order. Never guess by sorting display strings.
function merge(entries: Entry[], a: Series, b: Series) {
  const first = timeAxis(a.rows)
  const second = timeAxis(b.rows)
  if (first.invalid || second.invalid) return '时间坐标需完整且严格递增。'
  if (first.custom !== second.custom) return '只有一张卡指定了时间坐标，无法对齐时间轴。'
  if (first.custom) {
    const seen = new Set<number>()
    for (const { a, b } of entries) {
      const time = (a ?? b)!.time!
      if ((a && b && a.time !== b.time) || seen.has(time)) return '时间坐标与标签不一致，无法对齐时间轴。'
      seen.add(time)
    }
    return entries.sort((x, y) => (x.a ?? x.b)!.time! - (y.a ?? y.b)!.time!)
  }
  const lookup = new Map(entries.map(row => [row.label, row]))
  const ordered: Entry[] = []
  let i = 0,
    j = 0
  while (i < a.rows.length || j < b.rows.length) {
    const left = lookup.get(a.rows[i]?.label)
    const right = lookup.get(b.rows[j]?.label)
    if (left && left === right) {
      ordered.push(left)
      i++
      j++
    } else if (left && !left.b && (!right || right.a)) {
      ordered.push(left)
      i++
    } else if (right && !right.a && (!left || left.b)) {
      ordered.push(right)
      j++
    } else return '时间点顺序冲突或不明确，无法对齐时间轴。'
  }
  return ordered
}

function finite(value: number) {
  return Number.isFinite(value) ? value : undefined
}
export function change(row: Difference, unit: string) {
  if (!row.a) return '仅对比卡'
  if (!row.b) return '仅基准卡'
  if (row.a.value === null || row.b.value === null) return '缺失'
  if (row.delta === undefined) return '超出计算范围'
  if (!row.delta) return '持平'
  return amount(signed(row.delta), unit === '%' ? '个百分点' : unit)
}

function validGoal(s: Series) {
  return (
    s.target !== undefined &&
    Number.isFinite(s.target) &&
    s.target > 0 &&
    !s.rows.some(r => r.value !== null && r.value < 0)
  )
}
function paired(row: Difference) {
  return row.a?.value != null && row.b?.value != null
}
function totals(rows: Difference[]) {
  return pairedTotals(rows.map(r => [r.a!.value!, r.b!.value!]))
}

function contributions(rows: Difference[], unit: string) {
  const parts = []
  for (const sign of [1, -1]) {
    const changes = rows.filter(r => r.delta !== undefined && r.delta * sign > 0)
    if (!changes.length || changes.length > 3) return
    const labels = changes.map(r => r.label).join('、')
    if (labels.length > 14) return
    const value = Math.abs(totals(changes)[2])
    if (!Number.isFinite(value)) return
    parts.push(
      labels + (changes.length > 1 ? '合计' : '') + (sign > 0 ? '多 ' : '少 ') + amount(number(value), unit),
    )
  }
  return parts.join('，')
}

// A signed value alone in a headline can be mistaken for the reading itself.
function movement(delta: number, unit: string, relative = false) {
  if (!delta) return '持平'
  const direction = relative ? (delta > 0 ? '比基准高 ' : '比基准低 ') : delta > 0 ? '增加 ' : '减少 '
  const magnitude = unit === '%' ? percentage(Math.abs(delta)) : number(Math.abs(delta))
  return direction + amount(magnitude, unit === '%' ? '个百分点' : unit)
}

function summarize(report: Report, additive: boolean) {
  const { rows, count, metric, unit } = report
  // A finite reading on each side is enough for exact totals, even if the
  // magnitude of their change exceeds the range of an individual delta.
  const pairs = rows.filter(paired)
  const overflow = pairs.length > count
  const scope =
    count === rows.length
      ? '共 ' + count + ' 项'
      : (overflow ? '可逐项计算 ' : '仅比较 ') + count + ' / ' + rows.length + ' 项'
  let best: Difference | undefined
  let up = 0,
    down = 0
  let progress: Difference | undefined
  for (const row of rows) {
    if (row.delta === undefined) continue
    if (row.points !== undefined && (!progress || Math.abs(row.points) > Math.abs(progress.points!)))
      progress = row
    if (row.delta > 0) up++
    if (row.delta < 0) down++
    if (!best || Math.abs(row.delta) > Math.abs(best.delta!)) best = row
  }
  const parts = [scope]
  let headline = ''
  if (additive && pairs.length > 1) {
    const [left, right, diff] = totals(pairs)
    headline =
      (pairs.length === rows.length ? '合计' : '可比项合计') +
      (Number.isFinite(diff) ? movement(diff, unit) : '变化超出计算范围')
    if (Number.isFinite(left) && Number.isFinite(right))
      parts.unshift(amount(number(left), unit) + ' → ' + amount(number(right), unit))
    if (overflow) parts.push('合计包含 ' + pairs.length + ' 项配对读数')
  }
  if (overflow) {
    if (headline) parts.push('部分单项变化超出计算范围')
    else headline = '部分单项变化超出计算范围'
  } else if (progress && (progress.points || !best?.delta)) {
    headline =
      progress.label + '实际值' + movement(progress.delta!, unit) + '，完成率' + movement(progress.points!, '%')
    parts.unshift(
      '完成率 ' + percentage(progress.progress![0]!) + '% → ' + percentage(progress.progress![1]!) + '%',
    )
  } else if (best?.delta) {
    const label =
      best.label + (metric && !best.label.includes(metric) ? (report.kind === 'trend' ? ' ' : '') + metric : '')
    const half = best.rate === -50 && unit !== '%'
    const tied = rows.filter(r => r.delta !== undefined && Math.abs(r.delta) === Math.abs(best!.delta!))
    headline +=
      (headline ? '，' : '') +
      (tied.length === 1
        ? label + (half ? '减半' : movement(best.delta, unit, true))
        : (tied.length > 3 ? tied.length + ' 项' : tied.map(row => row.label).join('、')) + '变化幅度并列最大')
    const explanation = additive && up && down && count <= 6 ? contributions(rows, unit) : undefined
    parts.push(explanation || '上升 ' + up + ' 项，下降 ' + down + ' 项')
  } else if (!headline) headline = '可比项均持平'
  if (pairs.length !== rows.length) parts.push('未配对的读数不计入统计')
  report.headline = headline
  report.detail = parts.join(' · ')
}

export function align(
  a: Series,
  b: Series,
): Problem | { ordered: Entry[]; unit: string; goal: boolean; confirm: boolean } {
  const unit = a.unit.replaceAll('％', '%')
  if (unit !== b.unit.replaceAll('％', '%')) return { reason: '单位不同，无法直接计算差异。' }
  if (a.metric && b.metric && a.metric !== b.metric) return { reason: '指标不同，不能仅凭单位相同计算差异。' }
  if (a.kind !== b.kind) return { reason: '图表类型不同，无法对齐分类和时间点。' }
  const goal = a.target !== undefined || b.target !== undefined
  if (goal && (!validGoal(a) || !validGoal(b)))
    return { reason: '两张卡都需有有效目标和非负数值，才能比较完成率。' }
  const left = index(a.rows)
  const right = index(b.rows)
  if (!left || !right) return { reason: '标签为空或重复，无法唯一定位原卡中的数据。' }
  const entries = Array.from(new Set([...left.keys(), ...right.keys()]), label => ({
    label,
    a: left.get(label),
    b: right.get(label),
  }))
  if (!entries.some(e => e.a && e.b)) return { reason: '没有同名标签，无法逐项对齐。' }
  const ordered = a.kind === 'trend' ? merge(entries, a, b) : entries
  if (typeof ordered === 'string') return { reason: ordered }
  const confirm = !unit || !a.metric || !b.metric
  return { ordered, unit, goal, confirm }
}

export interface Pair {
  first: number
  second: number
  count: number
  total: number
  metric: string
  unit: string
  confirm: boolean
}

// Ranking uses the same constraints as comparison, before any rate or summary
// is calculated. An unlabelled metric must never outrank an explicit match.
export function rank(a: Pair, b: Pair) {
  return Number(a.confirm) - Number(b.confirm) || b.count - a.count || a.total - b.total
}

export function bestPair(left: Series[], right: Series[]): Pair | undefined {
  let best: Pair | undefined
  for (const [first, a] of left.entries()) {
    for (const [second, b] of right.entries()) {
      const result = align(a, b)
      if ('reason' in result) continue
      const { ordered, unit, confirm } = result
      let count = 0
      for (const { a: one, b: two } of ordered) {
        if (one?.value != null && two?.value != null && Number.isFinite(two.value - one.value)) count++
      }
      if (!count) continue
      const pair = { first, second, count, total: ordered.length, metric: a.metric || b.metric, unit, confirm }
      if (!best || rank(pair, best) < 0) best = pair
    }
  }
  return best
}

export function compare(a: Series, b: Series, confirmed = false): Report | Problem {
  const aligned = align(a, b)
  if ('reason' in aligned) return aligned
  const { unit, goal, ordered, confirm } = aligned
  if (confirm && !confirmed)
    return { reason: '卡片未完整标注指标或单位，请核对两张原卡的统计口径。', confirm: true }

  const metric = a.metric || b.metric
  const relative = unit !== '%' && !temperature.test(unit + metric)
  const targets: Report['targets'] = goal ? [a.target!, b.target!] : undefined
  const time = (r: Entry, i: number) => (a.kind === 'trend' ? ((r.a ?? r.b)!.time ?? i) : i)
  const end = ordered.length - 1
  const progress = (n: number | null | undefined, target: number) =>
    n == null ? undefined : finite((n / target) * 100)
  let count = 0
  const rows = ordered.map((entry, i) => {
    const x = fraction(time(entry, i), time(ordered[0], 0), time(ordered[end], end))
    const item: Difference = { ...entry, x }
    const before = entry.a?.value
    const after = entry.b?.value
    if (targets) {
      const p = progress(before, targets[0]),
        q = progress(after, targets[1])
      item.progress = [p, q]
      if (p !== undefined && q !== undefined) item.points = finite(q - p)
    }
    if (before != null && after != null) {
      item.delta = finite(difference(before, after))
      if (item.delta !== undefined) {
        count++
        if (relative && before > 0) item.rate = finite((item.delta / before) * 100)
      }
    }
    return item
  })
  if (!count)
    return {
      reason: rows.some(paired)
        ? '成对读数的差值超出计算范围，请查看原卡。'
        : '没有可计算差异的成对数值，请查看原卡。',
    }
  const result: Report = { kind: a.kind, rows, count, metric, unit, targets, headline: '', detail: '' }
  summarize(result, additive(a) && additive(b))
  return result
}
