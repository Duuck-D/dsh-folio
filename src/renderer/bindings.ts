import { type Series } from '../core/series.ts'
import { readSeries } from './read-series.ts'
import { readings, rowReading } from '../core/readings.ts'

const selector = '[data-folio-bars],[data-folio-trend]'
export function chartSources(root: HTMLElement) {
  const groups: { element: HTMLElement; series: Series }[] = []
  const seen = new Set<Element>()
  for (const element of root.querySelectorAll<HTMLElement>(selector)) {
    let parent = element.parentElement?.closest(selector)
    while (parent && !seen.has(parent)) parent = parent.parentElement?.closest(selector)
    if (parent) continue
    const input = readSeries(element)
    if (!input) continue
    groups.push({ element, series: input.series })
    seen.add(element)
  }
  return groups
}

// Only text leaves, a unique chart and (when needed) one exact row are eligible.
// Failed bindings retain their fallback text for explicit review in the editor.
export function bindCard(root: HTMLElement, preparingIssue = false) {
  const output = new Set<Element>()
  if (!root.querySelector('[data-folio-bind]')) return output
  const groups = chartSources(root).map(({ element, series }) => {
    const rows = new Map(series.rows.map(row => [row.label, row]))
    const unique = !rows.has('') && rows.size === series.rows.length
    return {
      key: element.dataset.folioKey?.trim() || series.metric,
      series,
      rows,
      fields: unique ? readings(series) : undefined,
    }
  })
  const issue = root.dataset.folioIssue
  for (const node of root.querySelectorAll<HTMLElement>('[data-folio-bind]')) {
    if (
      node.childElementCount ||
      node.closest(selector) ||
      !node.matches(
        'p,span,b,strong,small,i,em,h1,h2,h3,h4,h5,h6,div,output,td,th,li,dd,dt,mark,summary,figcaption,caption,text,tspan',
      )
    )
      continue
    const field = node.dataset.folioBind!
    let text: string | undefined
    if (field === 'issue') {
      if (issue && /^[1-9]\d{0,8}$/.test(issue)) text = '第 ' + issue + ' 期'
      else if (preparingIssue) output.add(node)
    } else {
      const name = node.dataset.folioFor?.trim()
      const matches = name ? groups.filter(item => item.key === name) : groups
      if (matches.length !== 1 || !matches[0].fields) continue
      const { fields, rows, series } = matches[0]
      if (Object.hasOwn(fields!, field)) text = fields![field]
      else {
        const row = rows.get(node.dataset.folioItem?.trim() || '')
        if (row) text = rowReading(field, row, series.unit)
      }
    }
    if (text !== undefined) {
      node.textContent = text
      output.add(node)
    }
  }
  return output
}
