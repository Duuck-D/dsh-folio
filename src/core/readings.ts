import { additive, amount, difference, number, signed, temperature, totals } from './metrics.ts'
import type { Row, Series } from './series.ts'

function delta(row: Row) {
  if (row.previous == null || row.value === null) return
  return difference(row.previous, row.value)
}
function movement(n: number | undefined, unit: string) {
  if (n === undefined) return '暂无可比读数'
  if (!Number.isFinite(n)) return '变化超出计算范围'
  if (!n) return '与上期持平'
  return (n > 0 ? '比上期多 ' : '比上期少 ') + amount(number(Math.abs(n)), unit === '%' ? '个百分点' : unit)
}
export function rowReading(field: string, row: Row, unit: string) {
  if (field === 'value') return row.value === null ? '—' : row.raw
  if (field === 'item-change') return movement(delta(row), unit.replaceAll('％', '%'))
}

// These are plain strings, never snippets of markup or user-defined expressions.
// A total describes all current observations. A change has a narrower population:
// only rows with valid readings on both sides, regardless of ordering or gaps.
export function readings(series: Series) {
  const result: Record<string, string | undefined> = {}
  const unit = series.unit.replaceAll('％', '%')
  result.unit = series.unit
  const valid = series.rows.filter(row => row.value !== null)
  const pairs: [number, number][] = []
  let overflow = false
  let peak = -Infinity,
    largest = -Infinity
  const leaders: Row[] = [],
    movers: Row[] = []
  for (const row of valid) {
    if (row.value! > peak) {
      peak = row.value!
      leaders.length = 0
    }
    if (row.value === peak) leaders.push(row)
    const diff = delta(row)
    if (diff === undefined) continue
    // Opposite signed extremes can overflow a row delta but cancel in the
    // exact decimal sum. Keep both readings and withhold the row ranking.
    pairs.push([row.previous!, row.value!])
    if (!Number.isFinite(diff)) {
      overflow = true
      continue
    }
    const magnitude = Math.abs(diff)
    if (magnitude > largest) {
      largest = magnitude
      movers.length = 0
    }
    if (largest === magnitude) movers.push(row)
  }
  const partial = pairs.length < series.rows.length ? '可比项' : ''
  if (additive(series)) {
    const sum = totals(valid.map(row => [0, row.value!]))[1]
    const diff = totals(pairs)[2]
    result.sum = !valid.length ? '—' : Number.isFinite(sum) ? number(sum) : '超出范围'
    result.delta = !pairs.length ? '—' : Number.isFinite(diff) ? signed(diff) : '超出范围'
    result.change = !pairs.length
      ? '暂无可比读数'
      : Number.isFinite(diff)
        ? partial + movement(diff, unit)
        : '超出计算范围'
  }
  const names = (rows: Row[]) => rows.map(row => row.label).join('、')
  result.max = leaders.length ? number(peak) : '—'
  result['max-label'] = names(leaders) || '—'
  const highest =
    temperature.test(unit + series.metric) ||
    /[%‰]|温度|气温|指数|速度|单价|率$/.test(unit + series.metric) ||
    peak < 0
  const lead = !leaders.length
    ? '暂无读数'
    : names(leaders) +
      (leaders.length > 1 ? '并列最高' : highest ? '最高' : '最多') +
      '，' +
      amount(number(peak), unit)
  result['max-note'] =
    lead +
    (leaders.length === 1 && leaders[0]?.previous != null ? '，' + movement(delta(leaders[0]), unit) : '')
  if (overflow) {
    result['largest-change-label'] = '—'
    result['largest-change'] = '单项变化超出计算范围'
    result.highlights = lead + '。' + result['largest-change']
    return result
  }
  result['largest-change-label'] = largest > 0 ? names(movers) : '—'
  result['largest-change'] = !pairs.length
    ? '暂无可比读数'
    : !largest
      ? (partial || '各项') + '均持平'
      : (partial ? '可比项中，' : '') +
        names(movers) +
        (movers.length > 1 ? '变化幅度并列最大' : '变化最大，' + movement(delta(movers[0]!), unit))
  const same = leaders.length === movers.length && leaders.every((row, i) => row === movers[i])
  result.highlights = result['max-note']
  if (pairs.length && valid.length > 1) {
    if (!largest && leaders.length === 1 && leaders[0]?.previous != null) {
      result.highlights = lead + '。' + result['largest-change']
    } else if (largest > 0 && same) {
      result.highlights +=
        '，' + (partial ? '在可比项中' : '') + '变化幅度也' + (movers.length > 1 ? '并列' : '') + '最大'
    } else {
      result.highlights += '。' + result['largest-change']
    }
  }
  return result
}
