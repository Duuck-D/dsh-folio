export type Row = { label: string; raw: string; value: number | null; time?: number; previous?: number | null }
export function numeric(raw: string) {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) return NaN
  const value = Number(raw)
  // An underflowed nonzero reading must not become a measured zero.
  return value === 0 && /^[^eE]*[1-9]/.test(raw) ? NaN : value
}

export function fraction(value: number, low: number, high: number) {
  if (low === high) return 0.5
  const span = high - low
  if (Number.isFinite(span)) return (value - low) / span
  // Two finite values with opposite signs can have an infinite difference.
  const scale = Math.max(Math.abs(high), Math.abs(low))
  return (value / scale - low / scale) / (high / scale - low / scale)
}

export interface Series {
  kind: 'bars' | 'trend'
  unit: string
  metric: string
  sum: boolean
  target?: number
  rows: Row[]
}

// Some labels repeat the reading, e.g. “调整前 118 张”. Only
// recognize a separate, exact value + unit. This is a display hint, never
// an identity for comparing rows or matching a pasted spreadsheet.
export function labelWithoutReading(label: string, raw: string, unit: string) {
  if (!raw || !unit || !label.endsWith(unit)) return label
  const suffix = label.slice(0, -unit.length).trimEnd()
  if (!suffix.endsWith(raw)) return label
  const prefix = suffix.slice(0, -raw.length)
  return /[\s:：\p{Script=Han}]$/u.test(prefix) ? prefix.replace(/[\s:：]+$/, '') || label : label
}

export function timeAxis(rows: Row[]) {
  const times = rows.map((r, i) => r.time ?? i)
  const custom = rows.some(r => r.time !== undefined)
  const invalid =
    custom && rows.some((r, i) => !Number.isFinite(r.time) || (i > 0 && times[i]! <= times[i - 1]!))
  return { times, custom, invalid }
}

export function nearest(points: { x: number }[], x: number) {
  let low = 0,
    high = points.length - 1
  while (low < high) {
    const mid = Math.floor((low + high) / 2)
    if (points[mid]!.x < x) low = mid + 1
    else high = mid
  }
  return low > 0 && x - points[low - 1]!.x <= points[low]!.x - x ? low - 1 : low
}
