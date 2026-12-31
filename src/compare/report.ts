import { fraction, nearest, type Row } from '../core/series.ts'
import { amount, change, number, percentage, type Difference, type Report } from './data.ts'
import { el, style } from './elements.ts'
import css from './report.css'

export function reading(row: Row | undefined, unit: string) {
  if (!row) return '未记录'
  if (row.value === null) return row.raw ? row.raw + '（无效）' : '缺失'
  return amount(row.raw, unit)
}
export function describe(row: Difference, unit: string) {
  const progress = row.points === undefined ? '' : ' · 完成率 ' + percentage(row.points, true) + ' 个百分点'
  return (
    row.label +
    ' · ' +
    reading(row.a, unit) +
    ' → ' +
    reading(row.b, unit) +
    ' · ' +
    change(row, unit) +
    progress
  )
}

const percent = (n: number) => Number((n * 100).toFixed(6)) + '%'
const colors = ['base', 'other']
type Locate = (index: number) => void

function bounds(report: Report) {
  let low = report.kind === 'bars' ? 0 : Infinity
  let high = report.kind === 'bars' ? Math.max(0, ...(report.targets || [])) : -Infinity
  for (const { a, b } of report.rows) {
    for (const item of [a, b]) {
      if (item?.value == null) continue
      low = Math.min(low, item.value)
      high = Math.max(high, item.value)
    }
  }
  return { low, high }
}

function bars(row: Difference, scale: ReturnType<typeof bounds>) {
  const track = el('span', 'bars')
  track.setAttribute('aria-hidden', 'true')
  const { low, high } = scale
  const zero = fraction(0, low, high)
  for (const [i, r] of [row.a, row.b].entries()) {
    const bar = el('i', colors[i])
    if (r?.value != null) {
      const end = fraction(r.value, low, high)
      bar.style.marginLeft = percent(Math.min(zero, end))
      bar.style.width = percent(Math.abs(end - zero))
    } else bar.style.visibility = 'hidden'
    track.append(bar)
  }
  if (low < 0) {
    const mark = el('span', 'zero')
    mark.style.left = percent(zero)
    track.append(mark)
  }
  return track
}

function trend(root: HTMLElement, report: Report, scale: ReturnType<typeof bounds>, locate: Locate) {
  const { rows, unit } = report
  const { low, high } = scale
  const pane = el('div', 'timeline')
  const graph = el('div', 'graph')
  const labels = el('div', 'ticks')
  for (const n of low === high ? [low] : [high, low]) {
    const tick = el('span', '', number(n))
    tick.style.top = percent(1 - fraction(n, low, high))
    labels.append(tick)
  }
  const namespace = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(namespace, 'svg')
  svg.setAttribute('viewBox', '0 0 600 150')
  svg.setAttribute('preserveAspectRatio', 'none')
  svg.setAttribute('aria-hidden', 'true')
  graph.append(svg)
  for (const [k, side] of (['a', 'b'] as const).entries()) {
    const path = document.createElementNS(namespace, 'path')
    const parts: string[] = []
    let join = false
    for (const [i, pair] of rows.entries()) {
      const n = pair[side]?.value
      if (n == null) {
        join = false
        continue
      }
      const y = 1 - fraction(n, low, high)
      parts.push((join ? 'L' : 'M') + (600 * pair.x).toFixed(3) + ' ' + (150 * y).toFixed(3))
      if (rows.length <= 42 || !join || rows[i + 1]?.[side]?.value == null) {
        const dot = el('i', colors[k])
        dot.style.left = percent(pair.x)
        dot.style.top = percent(y)
        graph.append(dot)
      }
      join = true
    }
    path.setAttribute('class', colors[k])
    path.setAttribute('vector-effect', 'non-scaling-stroke')
    path.setAttribute('d', parts.join(' '))
    svg.append(path)
  }
  const dates = el('div', 'dates')
  dates.append(el('span', '', rows[0].label))
  if (rows.length > 1) dates.append(el('span', '', rows.at(-1)!.label))
  const cursor = el('span', 'cursor')
  const readout = el('button', 'readout')
  cursor.dataset.folioInspect = readout.dataset.folioInspect = ''
  readout.type = 'button'
  graph.append(cursor)
  pane.append(labels, graph, dates)
  root.append(pane, readout)
  graph.tabIndex = 0
  graph.setAttribute('role', 'slider')
  graph.setAttribute('aria-label', '对比时间点，方向键切换，回车定位原卡')
  graph.setAttribute('aria-valuemin', '1')
  graph.setAttribute('aria-valuemax', String(rows.length))
  const lines = root.getElementsByClassName('line')
  let current = -1
  function move(i: number) {
    if (i === current || !rows[i]) return
    const row = rows[i]
    lines[current]?.removeAttribute('data-current')
    lines[i]?.setAttribute('data-current', '')
    current = i
    cursor.style.left = percent(row.x)
    const text = describe(row, unit)
    readout.textContent = text + '　查看原卡 ›'
    graph.setAttribute('aria-valuenow', String(i + 1))
    graph.setAttribute('aria-valuetext', text)
  }
  function point(event: PointerEvent) {
    const box = graph.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    if (box.width) move(nearest(rows, x))
  }
  graph.onpointermove = graph.onpointerdown = point
  graph.onkeydown = e => {
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        move(current - 1)
        break
      case 'ArrowRight':
      case 'ArrowUp':
        move(current + 1)
        break
      case 'Home':
        move(0)
        break
      case 'End':
        move(rows.length - 1)
        break
      case 'Enter':
      case ' ':
        locate(current)
        break
      default:
        return
    }
    e.preventDefault()
  }
  readout.onclick = () => locate(current)
  return move
}

function valueCell(r: Row | undefined, name: string, completion?: number) {
  const cell = el('span', name + (r?.value == null ? ' missing' : ''), reading(r, ''))
  if (completion !== undefined) cell.append(el('small', '', percentage(completion) + '%'))
  return cell
}

export function drawReport(host: HTMLElement, report: Report, names: string[], locate: Locate) {
  const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' })
  const root = el('div', report.kind)
  root.id = 'vcp-root'
  const { rows, unit, metric, targets } = report
  const key = el('div', 'names')
  key.append(el('span', 'base', '基准 · ' + names[0]), el('span', 'other', '对比 · ' + names[1]))
  root.append(key, el('h2', '', report.headline), el('p', 'detail', report.detail))
  if (targets)
    root.append(
      el(
        'p',
        'goals',
        '目标 ' +
          amount(number(targets[0]), unit) +
          ' → ' +
          amount(number(targets[1]), unit) +
          ' · 第二行显示完成率和百分点变化',
      ),
    )
  const scale = bounds(report)
  const move = report.kind === 'trend' ? trend(root, report, scale, locate) : undefined
  const header = el('div', 'grid headings')
  header.append(
    el('span', '', (metric || (move ? '时间点' : '项目')) + (unit ? '（' + unit + '）' : '')),
    el('span', 'scale', move ? '' : '共同刻度'),
    el('span', 'base', '基准'),
    el('span', 'other', '对比'),
    el('span', '', '变化'),
    el('span'),
  )
  root.append(header)
  rows.forEach((row, i) => {
    const line = el('button', 'grid line')
    line.dataset.diffRow = String(i)
    line.type = 'button'
    line.title = '在两张原卡中定位「' + row.label + '」'
    line.setAttribute(
      'aria-label',
      describe(row, unit) +
        (row.rate === undefined || targets ? '' : '，变化率 ' + percentage(row.rate, true) + '%') +
        '，查看原卡',
    )
    const diff = el('span', row.delta ? 'delta' : 'missing', change(row, unit))
    if (row.points !== undefined) diff.append(el('small', '', percentage(row.points, true) + ' 个百分点'))
    else if (!targets && row.rate !== undefined && row.delta)
      diff.append(el('small', '', percentage(row.rate, true) + '%'))
    const arrow = el('span', 'arrow', '›')
    arrow.setAttribute('aria-hidden', 'true')
    arrow.dataset.folioInspect = ''
    line.append(
      el('span', 'label', row.label),
      move ? el('span', 'scale') : bars(row, scale),
      valueCell(row.a, 'base', row.progress?.[0]),
      valueCell(row.b, 'other', row.progress?.[1]),
      diff,
      arrow,
    )
    line.onclick = () => locate(i)
    if (move) line.onpointerenter = line.onfocus = () => move(i)
    root.append(line)
  })
  shadow.replaceChildren(style(css, 'report'), root)
  move?.(rows.findIndex(r => r.delta !== undefined))
  return root
}

// Take an independent copy so a pointer move or a keyboard action cannot alter
// a download in progress. Static files have a legend and no dead controls.
export async function printable(host: HTMLElement, save: (host: HTMLElement) => Promise<boolean>) {
  const copy = el('div')
  copy.style.cssText = 'position:fixed;left:-100000px;top:0;width:' + Math.max(720, host.offsetWidth) + 'px'
  const shadow = copy.attachShadow({ mode: 'open' })
  const root = host.shadowRoot!.getElementById('vcp-root')!.cloneNode(true) as HTMLElement
  root.dataset.export = ''
  for (const n of root.querySelectorAll('[data-folio-inspect]')) n.remove()
  for (const line of root.querySelectorAll('button')) {
    const text = el('div', line.className)
    text.append(...line.childNodes)
    line.replaceWith(text)
  }
  const graph = root.querySelector('.graph')
  if (graph) for (const attr of graph.getAttributeNames()) if (attr !== 'class') graph.removeAttribute(attr)
  shadow.append(style(css, 'report'), root)
  host.after(copy)
  try {
    return await save(copy)
  } finally {
    copy.remove()
  }
}
