import { numeric, fraction, timeAxis, type Row, type Series } from '../core/series.ts'
import { readSeries } from './read-series.ts'
import { inspect, type Observation } from './inspect.ts'
function el(tag: string, attribute: string, text = '') {
  const node = document.createElement(tag)
  node.setAttribute('data-folio-' + attribute, '')
  if (text) node.textContent = text
  return node
}
export type CollectChart = (series: Series, group: HTMLElement, points?: Observation[]) => void

export function drawCharts(root: HTMLElement, collect?: CollectChart) {
  const trends: Observation[][] = []
  for (const group of root.querySelectorAll<HTMLElement>('[data-folio-bars],[data-folio-trend]')) {
    const input = readSeries(group)
    if (!input) continue
    const { series, omitted } = input
    const { rows } = series
    let points: Observation[] | undefined
    if (series.kind === 'trend') {
      points = drawTrend(group, rows, trends.length)
      if (points) trends.push(points)
    } else drawBars(group, rows)
    if (root.contains(group)) collect?.(series, group, points)
    if (omitted.length) {
      const labels = omitted.length <= 3 ? omitted.join('、') : omitted[0] + '等 ' + omitted.length + ' 项'
      group.append(el('small', 'scale', labels + '未填写数值，已标为缺失。'))
    }
  }
  // Reconciliation keeps the old DOM on the last streaming frame. Bind only
  // after that pass, to live nodes rather than detached parse results.
  return (live: HTMLElement) => {
    if (!trends.length) return
    for (const plot of live.querySelectorAll<HTMLElement>('[data-folio-graph]')) {
      inspect(plot, trends[Number(plot.dataset.folioGraph)])
    }
  }
}

function drawBars(group: HTMLElement, rows: Row[]) {
  const unit = group.dataset.folioBars?.trim() || ''
  let positive = 0,
    negative = 0
  for (const { value: n } of rows)
    if (n !== null) {
      positive = Math.max(positive, n)
      negative = Math.max(negative, -n)
    }
  const total = numeric((group.dataset.total || '').trim())
  const capped = Number.isFinite(total) && total > 0 && !negative
  if (capped) positive = total
  // Normalize before summing so values near Number.MAX_VALUE cannot overflow.
  const factor = Math.max(positive, negative) || 1
  const range = positive / factor + negative / factor || 1
  const origin = (100 * (negative / factor)) / range
  const body = el('div', 'plot')
  body.setAttribute('role', 'list')
  for (const { raw, label, value: n } of rows) {
    const line = el('div', 'row')
    line.setAttribute('role', 'listitem')
    const track = el('span', 'axis')
    track.setAttribute('aria-hidden', 'true')
    const bar = el('i', 'fill')
    const width = n === null ? 0 : Math.min(100, (100 * (Math.abs(n) / factor)) / range)
    if (n !== null && n < 0) bar.dataset.negative = ''
    bar.style.width = width + '%'
    bar.style.left = Math.max(0, origin - (n !== null && n < 0 ? width : 0)) + '%'
    if (origin > 0) {
      const zero = el('i', 'zero')
      zero.style.left = origin + '%'
      track.append(zero)
    }
    track.append(bar)
    const amount = n === null ? raw || '—' : raw + (unit ? ' ' + unit : '') + (capped && n > total ? ' ↑' : '')
    const value = el('span', 'value', amount)
    if (n === null) value.setAttribute('aria-label', raw ? '无有效数值 ' + raw : '缺失')
    line.append(el('span', 'label', label), track, value)
    body.append(line)
  }
  group.replaceChildren(body)
  if (capped)
    group.append(
      el(
        'small',
        'scale',
        '目标 ' +
          group.dataset.total +
          ' ' +
          unit +
          (rows.some(r => r.value !== null && r.value > total) ? ' · ↑ 超出目标' : ''),
      ),
    )
}

export function autoStyle(root: Element) {
  if (root.querySelector('[data-folio-bars],[data-folio-trend],[data-vcp-track],meter,progress'))
    return 'porcelain-data'
  if (root.querySelector('[data-vcp-grid]')) return 'bento-grid'
  if (root.querySelector('table'))
    return root.querySelectorAll('td[data-vcp-number]').length >= 2 ? 'finance-terminal' : 'notion-doc'
  if (root.querySelectorAll('time').length >= 2) return 'linear-dark'
  if (root.querySelector('[data-vcp-metric]')) return 'apple-minimal'
  if (root.querySelector('pre,code,kbd')) return 'dsh-web'
  if (root.querySelector('article,blockquote')) return 'nordic-magazine'
  if (root.querySelector('details,ol,ul')) return 'notion-doc'
  return 'editorial-minimal'
}

function drawTrend(group: HTMLElement, rows: Row[], index: number) {
  const unit = group.dataset.folioTrend?.trim() || ''
  const count = rows.length
  const { times, invalid } = timeAxis(rows)
  let low = Infinity,
    high = -Infinity,
    missing = 0
  const detail = el('details', 'readings')
  const table = el('table', 'values')
  const body = el('tbody', 'observations')
  table.append(body)
  for (const r of rows) {
    if (r.value === null) missing++
    else {
      low = Math.min(low, r.value)
      high = Math.max(high, r.value)
    }
    const tr = document.createElement('tr')
    const label = document.createElement('th')
    label.scope = 'row'
    label.textContent = r.label
    const value = document.createElement('td')
    value.textContent = r.value === null ? r.raw || '缺失' : r.raw + (unit ? ' ' + unit : '')
    tr.append(label, value)
    body.append(tr)
  }
  const summary = el(
    'summary',
    'key',
    '原始数据 · ' + count + ' 个时间点' + (missing ? ' · 缺 ' + missing + ' 项' : ''),
  )
  detail.append(summary, table)
  if (invalid || missing === count || count < 2) {
    detail.setAttribute('open', '')
    group.replaceChildren(
      el(
        'small',
        'scale',
        invalid
          ? '时间坐标需完整且严格递增，已保留原始顺序'
          : missing === count
            ? '暂无有效观测值'
            : '单个时间点无法表示趋势',
      ),
      detail,
    )
    return
  }
  const plot = el('div', 'series')
  const labels = el('div', 'ticks')
  labels.setAttribute('aria-hidden', 'true')
  const graphic = el('div', 'graph')
  graphic.dataset.folioGraph = String(index)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('viewBox', '0 0 600 150')
  svg.setAttribute('preserveAspectRatio', 'none')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('stroke', 'var(--vcp-accent,#21746f)')
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke-width', '2.5')
  path.setAttribute('stroke-linejoin', 'round')
  path.setAttribute('vector-effect', 'non-scaling-stroke')
  const percent = (n: number) => +(n * 100).toFixed(5) + '%'
  const tick = (text: string, y: number, zero = false) => {
    const label = el('span', 'tick', text)
    label.style.top = percent(y)
    const grid = el('span', 'gridline')
    grid.style.top = percent(y)
    if (zero) grid.dataset.zero = ''
    graphic.append(grid)
    labels.append(label)
  }
  if (low === high) tick(String(low), 0.5)
  else {
    tick(String(high), 0)
    tick(String(low), 1)
    if (low < 0 && high > 0) {
      const zero = 1 - fraction(0, low, high)
      tick(zero > 0.14 && zero < 0.86 ? '0' : '', zero, true)
    } else {
      const middle = Number((low / 2 + high / 2).toPrecision(5))
      if (middle > low && middle < high) tick(String(middle), 1 - fraction(middle, low, high))
    }
  }
  svg.append(path)
  graphic.append(svg)
  let pen = false
  const segments: string[] = []
  const points: Observation[] = []
  for (let i = 0; i < count; i++) {
    const row = rows[i]
    const x = fraction(times[i], times[0], times.at(-1)!)
    const y = row.value === null ? null : 1 - fraction(row.value, low, high)
    const text =
      (row.label || '第 ' + (i + 1) + ' 项') +
      ' · ' +
      (y === null ? row.raw || '缺失' : row.raw + (unit ? ' ' + unit : ''))
    points.push({ x, y, text })
    if (y === null) {
      pen = false
      continue
    }
    segments.push((pen ? 'L' : 'M') + (600 * x).toFixed(3) + ' ' + (150 * y).toFixed(3))
    pen = true
    const single = (i === 0 || rows[i - 1].value === null) && (i === count - 1 || rows[i + 1].value === null)
    if (count <= 42 || single || i === 0 || i === count - 1) {
      const point = el('i', 'point')
      point.dataset.folioPoint = String(i)
      point.style.left = percent(x)
      point.style.top = percent(y)
      point.title = text
      graphic.append(point)
    }
  }
  path.setAttribute('d', segments.join(' '))
  const dates = el('div', 'dates')
  dates.setAttribute('aria-hidden', 'true')
  dates.append(el('span', 'date', rows[0].label))
  // Keep labels at actual observation times. Narrow layouts progressively hide
  // intermediate labels, while the table always retains the complete series.
  let last = 0
  for (const aim of [0.25, 0.5, 0.75]) {
    let best = -1,
      delta = 0.105
    for (let i = 1; i < count - 1; i++) {
      const x = fraction(times[i], times[0], times.at(-1)!)
      if (x - last < 0.18 || x > 0.82 || Math.abs(aim - x) >= delta) continue
      best = i
      delta = Math.abs(aim - x)
    }
    if (best < 0) continue
    const mid = el('span', 'middle', rows[best].label)
    mid.title = rows[best].label
    if (aim === 0.5) mid.dataset.central = ''
    last = fraction(times[best], times[0], times.at(-1)!)
    mid.style.left = percent(last)
    dates.append(mid)
  }
  dates.append(el('span', 'date', rows.at(-1)!.label))
  plot.append(labels, graphic, dates)
  group.replaceChildren()
  if (unit) group.append(el('small', 'unit', '单位 · ' + unit))
  // Only the optional, closed readings below a valid plot are safe to recycle.
  detail.dataset.folioReadings = 'chart'
  group.append(plot, detail)
  return points
}
