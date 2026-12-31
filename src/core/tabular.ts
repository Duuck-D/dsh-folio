import { numeric, timeAxis, type Series } from './series.ts'

type Column = 'label' | 'raw' | 'unit' | 'metric' | 'time'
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
}
export const maxSize = 1024 * 1024
const limit = '最多导入 5,000 行、32 列。'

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
  if (text.length > maxSize || new TextEncoder().encode(text).length > maxSize)
    throw Error('表格超过 1 MB，请分批导入。')
  const data = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  if (!data.trim()) throw Error('请粘贴有项目和本期数值的表格。')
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
      if (row.length > 32) throw Error(limit)
      value = ''
      ended = false
      if (c === '\n') {
        if (row.length > 1 || row[0]) rows.push(row)
        if (rows.length > 5001) throw Error(limit)
        row = []
      }
    } else if (c === '"') {
      if (ended || value.trim()) throw Error('双引号只能包围整个字段。')
      value = ''
      quoted = true
    } else if (ended) {
      if (c.trim()) throw Error('引号后有多余字符，请检查分隔符。')
    } else value += c
  }
  if (quoted) throw Error('CSV 中的双引号没有闭合。')
  if (!rows.length) throw Error('请粘贴有项目和本期数值的表格。')
  return rows
}

export function parseTable(text: string): Incoming[] {
  const rows = parseRecords(text)
  const header = rows[0]
  const order = Object.keys(names) as Column[]
  const fields = header.map(cell => order.find(key => names[key].includes(cell.toLowerCase())))
  const named = fields.includes('label') && fields.includes('raw')
  if (named) {
    if (header.includes('期号')) throw Error('含期号的表格请使用「批量做下一期」。')
    if (order.some(key => fields.filter(value => value === key).length > 1))
      throw Error('列名重复，请保留唯一的项目、读数、单位、指标和坐标列。')
    rows.shift()
  }
  if (!rows.length) throw Error('表头下没有数据。')
  if (rows.length > 5000) throw Error(limit)
  if (header.length < 2 || (!named && header.length > order.length))
    throw Error('无表头时依次提供项目、本期、单位、指标和时间坐标，至少前两列。')
  return rows.map((values, index) => {
    if (values.length !== header.length)
      throw Error('第 ' + (index + (named ? 2 : 1)) + ' 行列数不一致。缺值请留空单元格。')
    const item: Incoming = { label: '', raw: '' }
    values.forEach((cell, i) => {
      const key = named ? fields[i] : order[i]
      if (key) item[key] = cell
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
    if (!label) conflict('标签为空')
    else if (incoming.get(label)! > 1 || existing.get(label)! > 1) conflict('标签重复，无法唯一定位')
    else if (metric && metric !== expectedMetric) conflict('指标不同（' + metric + '）')
    else if (unit && norm(unit) !== expectedUnit) conflict('单位不同（' + unit + '）')
    else if (raw && !Number.isFinite(numeric(raw))) conflict('数值无效')
    else if (trend && axis.invalid) conflict('原图时间坐标无效')
    else if (x !== undefined && (!trend || !axis.custom || !Number.isFinite(x)))
      conflict('时间坐标无效或口径不同')
    else if (index !== undefined) {
      if (x !== undefined && series.rows[index].time !== x) conflict('同名时间点的坐标不同')
      else matches.push({ label, raw, index })
    } else if (trend && axis.custom && (x === undefined || times.has(x) || addedTimes.get(x)! > 1)) {
      conflict('新增时间点需有唯一坐标')
    } else additions.push({ label, raw, time: x })
  }
  const missing = labels.flatMap((label, index) => (incoming.has(label) ? [] : [{ label, index }]))
  return { matches, missing, additions, conflicts }
}
