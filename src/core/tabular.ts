import { tableText as messages } from './messages.ts'
import { numeric, timeAxis, type Series } from './series.ts'

const order = ['label', 'raw', 'unit', 'metric', 'time'] as const
export type Column = (typeof order)[number] | 'issue' | 'chart'
interface Incoming {
  label: string
  raw: string
  unit?: string
  metric?: string
  time?: string
}
const names: Record<Column, string[]> = {
  label: ['项目', '标签', '名称', '分类', '时间点', '日期', 'label', 'name', 'item'],
  raw: ['本期', '数值', '读数', '本期数值', '值', 'value', 'current'],
  unit: ['单位', 'unit'],
  metric: ['指标', '指标名', 'metric'],
  time: ['时间坐标', '坐标', 'data-x', 'x', 'time'],
  issue: ['期号', 'issue', 'period'],
  chart: ['图号', 'chart'],
}
const aliases = new Map<string, Column>()
for (const key of Object.keys(names) as Column[]) {
  for (const name of names[key]) aliases.set(name, key)
}
export function tableColumn(header: string) {
  return aliases.get(header.toLowerCase())
}
export const maxSize = 1024 * 1024

// Inspect the first non-empty logical record, including quoted line breaks.
function delimiter(data: string) {
  let quote = false,
    seen = false
  for (let i = 0; i < data.length; i++) {
    const c = data[i]
    if (c === '"') {
      if (quote && data[i + 1] === '"') i++
      else quote = !quote
    } else if (!quote) {
      if (c === '\t') return c
      if (c === '\n' && seen) break
      if (c.trim()) seen = true
    }
  }
  return ','
}

// RFC 4180 fields, with a tab delimiter for spreadsheet selections. Retain
// trailing empty fields, signed decimals and non-numeric labels verbatim.
export function parseRecords(text: string): string[][] {
  if (text.length > maxSize || new TextEncoder().encode(text).length > maxSize) throw Error(messages.size)
  const data = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  if (!data.trim()) throw Error(messages.empty)
  const sep = delimiter(data)
  let row: string[] = [],
    value = '',
    quoted = false,
    ended = false
  const rows: string[][] = []
  for (let i = 0; i <= data.length; i++) {
    const c = i === data.length ? '\n' : data[i]
    if (quoted) {
      if (c !== '"') value += c
      else if (data[i + 1] === '"') {
        value += '"'
        i++
      } else {
        quoted = false
        ended = true
      }
    } else if (c === sep || c === '\n') {
      row.push(value.trim())
      if (row.length > 32) throw Error(messages.limit)
      value = ''
      ended = false
      if (c === '\n') {
        if (row.length > 1 || row[0]) rows.push(row)
        if (rows.length > 5001) throw Error(messages.limit)
        row = []
      }
    } else if (c === '"') {
      if (ended || value.trim()) throw Error(messages.quote)
      value = ''
      quoted = true
    } else if (ended) {
      if (c.trim()) throw Error(messages.trailing)
    } else value += c
  }
  if (quoted) throw Error(messages.unclosed)
  if (!rows.length) throw Error(messages.empty)
  return rows
}

export function parseTable(text: string): Incoming[] {
  const rows = parseRecords(text)
  const header = rows[0]
  const fields = header.map(tableColumn)
  const named = fields.includes('label') && fields.includes('raw')
  if (named) {
    if (fields.includes('issue')) throw Error(messages.batch)
    if (order.some(key => fields.filter(value => value === key).length > 1)) throw Error(messages.duplicate)
    rows.shift()
  }
  if (!rows.length) throw Error(messages.noRows)
  if (rows.length > 5000) throw Error(messages.limit)
  if (header.length < 2 || (!named && header.length > order.length)) throw Error(messages.noHeader)
  return rows.map((values, index) => {
    if (values.length !== header.length) throw Error(messages.width(index + (named ? 2 : 1)))
    const item: Incoming = { label: '', raw: '' }
    values.forEach((cell, i) => {
      const key = named ? fields[i] : order[i]
      if (key && key !== 'chart' && key !== 'issue') item[key] = cell
    })
    return item
  })
}

interface Update {
  label: string
  raw: string
  time?: number
}
interface Conflict {
  label: string
  reason: string
  raw: string
}
function counts(labels: string[]) {
  const map = new Map<string, number>()
  for (const label of labels) map.set(label, (map.get(label) || 0) + 1)
  return map
}
export function reconcileImport(series: Series, data: Incoming[]) {
  const matches: (Update & { index: number })[] = []
  const additions: Update[] = []
  const conflicts: Conflict[] = []
  // The editable template still contains the user's spacing. Match the same
  // trimmed fields that the preview and the saved card will display.
  const labels = series.rows.map(row => row.label.trim())
  const rows = data.map(({ label, raw, unit, metric, time }) => ({
    label: label.trim(),
    raw: raw.trim(),
    unit: unit?.trim(),
    metric: metric?.trim(),
    time: time?.trim(),
  }))
  const incoming = counts(rows.map(row => row.label))
  const existing = counts(labels)
  const axis = timeAxis(series.rows)
  const trend = series.kind === 'trend'
  const positions = new Map(labels.map((label, i) => [label, i]))
  const times = new Set(series.rows.map(r => r.time))
  const norm = (s: string) => s.replaceAll('％', '%')
  const expectedUnit = norm(series.unit.trim())
  const expectedMetric = series.metric.trim()
  const addedTimes = new Map<number, number>()
  if (trend && axis.custom)
    for (const r of rows) {
      if (!r.time || positions.has(r.label)) continue
      const t = numeric(r.time)
      addedTimes.set(t, (addedTimes.get(t) || 0) + 1)
    }
  for (const { label, raw, unit, metric, time } of rows) {
    const index = positions.get(label)
    const conflict = (reason: string) => conflicts.push({ label, raw, reason })
    const x = time ? numeric(time) : undefined
    if (!label) conflict(messages.emptyLabel)
    else if (incoming.get(label)! > 1 || existing.get(label)! > 1) conflict(messages.duplicateLabel)
    else if (metric && metric !== expectedMetric) conflict(messages.metric(metric))
    else if (unit && norm(unit) !== expectedUnit) conflict(messages.unit(unit))
    else if (raw && !Number.isFinite(numeric(raw))) conflict(messages.invalidValue)
    else if (trend && axis.invalid) conflict(messages.invalidAxis)
    else if (x !== undefined && (!trend || !axis.custom || !Number.isFinite(x))) conflict(messages.invalidTime)
    else if (index !== undefined) {
      if (x !== undefined && series.rows[index].time !== x) conflict(messages.timeMismatch)
      else matches.push({ label, raw, index })
    } else if (trend && axis.custom && (x === undefined || times.has(x) || addedTimes.get(x)! > 1)) {
      conflict(messages.uniqueTime)
    } else additions.push({ label, raw, time: x })
  }
  const missing = labels.flatMap((label, index) => (incoming.has(label) ? [] : [{ label, index }]))
  return { matches, missing, additions, conflicts }
}
