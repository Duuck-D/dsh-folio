import { periodText as messages } from '../core/messages.ts'
import { type Series, numeric } from '../core/series.ts'
import { type Column, parseRecords, reconcileImport, tableColumn } from '../core/tabular.ts'

type Entry = Parameters<typeof reconcileImport>[1][number]

// A wide header is user data. An item can literally be called "issue",
// "label" or "value". Never fold its case or translate it into a column.
function periodColumns(groups: Series[], header: string[]) {
  if (header.some(key => !key) || new Set(header).size !== header.length) throw Error(messages.duplicate)
  const fields = header.map(tableColumn)
  const issueIndex = fields.indexOf('issue')
  if (issueIndex === -1) throw Error(messages.issueHeader)
  if (groups.length === 1 && header.length === groups[0].rows.length + 1) {
    const labels = new Set(groups[0].rows.map(row => row.label.trim()))
    const extra = header.filter(cell => !labels.has(cell))
    if (extra.length === 1 && tableColumn(extra[0]) === 'issue')
      return { issueIndex: header.indexOf(extra[0]), long: false, fields }
  }
  if (fields.lastIndexOf('issue') !== issueIndex) throw Error(messages.duplicate)
  const long = fields.includes('label') && fields.includes('raw')
  if (long && fields.includes(undefined)) throw Error(messages.invalidHeader)
  if (long && new Set(fields).size !== fields.length) throw Error(messages.duplicate)
  if (!long && groups.length !== 1) throw Error(messages.charts)
  if (!long && header.length < 2) throw Error(messages.missingLabel)
  return { issueIndex, long, fields }
}

// A batch declares every reading, including explicit blanks. Never infer a
// missing column, add a label, or carry forward an unobserved period.
export function parsePeriods(groups: Series[], text: string, first: number) {
  if (!groups.length || !Number.isSafeInteger(first) || first <= 0 || first > 999999999)
    throw Error(messages.first)
  const [header, ...rows] = parseRecords(text)
  const { issueIndex, long, fields } = periodColumns(groups, header)
  const periods = new Map<number, Entry[][]>()
  for (const [i, row] of rows.entries()) {
    if (row.length !== header.length) throw Error(messages.width(i + 2))
    if (!/^[1-9]\d{0,8}$/.test(row[issueIndex])) throw Error(messages.issue(i + 2))
    const issue = Number(row[issueIndex])
    if (!long && periods.has(issue)) throw Error(messages.repeatedIssue(issue))
    const charts: Entry[][] = periods.get(issue) || groups.map(() => [])
    periods.set(issue, charts)
    if (periods.size > 24) throw Error(messages.limit)
    if (long) {
      const cell = (key: Column) => row[fields.indexOf(key)]
      const chart = cell('chart') ?? (groups.length === 1 ? '1' : '')
      const target = charts[Number(chart) - 1]
      if (!/^[1-9]\d*$/.test(chart) || !target) throw Error(messages.chart(i + 2))
      target.push({
        label: cell('label'),
        raw: cell('raw'),
        unit: cell('unit'),
        metric: cell('metric'),
        time: cell('time'),
      })
    } else {
      header.forEach((label, j) => {
        if (j !== issueIndex) charts[0].push({ label, raw: row[j] })
      })
    }
  }
  if (!periods.size) throw Error(messages.noRows)
  return [...periods]
    .sort(([a], [b]) => a - b)
    .map(([issue, charts], index) => {
      if (issue !== first + index) throw Error(messages.gap(first, first + index))
      return {
        issue,
        groups: groups.map((group, i) => {
          const plan = reconcileImport(group, charts[i])
          const place = messages.place(issue, i + 1)
          const conflict = plan.conflicts[0]
          if (conflict) throw Error(place + conflict.label + ' ' + conflict.reason)
          if (plan.additions.length) throw Error(place + messages.added(plan.additions[0].label))
          if (plan.missing.length) throw Error(place + messages.missing(plan.missing[0].label))
          const rows = group.rows.slice()
          for (const { index, raw } of plan.matches)
            rows[index] = { ...rows[index], raw, value: raw ? numeric(raw) : null }
          return { ...group, rows }
        }),
      }
    })
}
