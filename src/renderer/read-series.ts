import { numeric, type Series, type Row } from '../core/series.ts'

// Semantics are encoded in the source as labels and values, never as pixel widths.
// Preserve the spelling of each value (e.g. 0.00) and the provided order.
export function readSeries(group: HTMLElement): { series: Series; omitted: string[] } | undefined {
  const rows: Row[] = []
  const omitted: string[] = []
  for (const item of group.children) {
    if (item.localName !== 'span') return
    const attribute = item.getAttribute('data-value')
    const label = item.textContent?.trim() || ''
    if (attribute === null) {
      // Recover plain labels only. Never flatten an unmarked control into a row.
      if (item.childElementCount) return
      omitted.push(label || '第 ' + (rows.length + 1) + ' 项')
    }
    const raw = attribute?.trim() || ''
    const n = numeric(raw)
    const x = item.getAttribute('data-x')
    const previous = item.getAttribute('data-previous')
    const before = previous === null ? undefined : numeric(previous.trim())
    rows.push({
      ...(before === undefined ? {} : { previous: Number.isFinite(before) ? before : null }),
      raw,
      value: Number.isFinite(n) ? n : null,
      time: x === null ? undefined : numeric(x.trim()),
      label,
    })
  }
  // With no data-value anywhere, leave the original content intact.
  if (omitted.length === rows.length) return
  if (omitted.length && group.querySelector('a,button,input,textarea,select,details,[role="button"]')) return
  const trend = group.hasAttribute('data-folio-trend')
  const { folioTrend, folioBars, folioMetric, folioAggregate, total } = group.dataset
  return {
    omitted,
    series: {
      kind: trend ? 'trend' : 'bars',
      unit: (trend ? folioTrend : folioBars)?.trim() || '',
      metric: folioMetric?.trim() || '',
      sum: folioAggregate === 'sum',
      target: trend || total === undefined ? undefined : numeric(total.trim()),
      rows,
    },
  }
}
