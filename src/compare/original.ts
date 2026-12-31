import type { Candidate } from '../client/selection.ts'
import type { Catalog, RenderModule, Runtime } from '../core/ports.ts'
import { nearest, type Row, type Series } from '../core/series.ts'
import type { Observation } from '../renderer/inspect.ts'
import { el, style } from './elements.ts'

interface Options {
  engine: RenderModule
  runtime: Runtime
  catalog?: Catalog
}
type Chart = { series: Series; group: HTMLElement; points?: Observation[] }

const marker = '#vcp-root [data-folio-highlight]'
const highlight =
  marker +
  '{outline: 2px solid #0c9384 !important; outline-offset: 3px !important;' +
  'border-radius: 3px; background-color: #13ad931a !important; box-shadow: 0 0 0 4px #ffffffa6 !important}' +
  marker +
  '[data-folio-point]{background:#00776a !important; z-index:2}'

export function original(card: Candidate, fallback: string, { engine, runtime, catalog }: Options) {
  const pane = el('article', 'fc-pane')
  const label = el('div', 'fc-location')
  const scroll = el('div', 'fc-scroll')
  const host = el('div', 'fc-card')
  const status = el('div', 'fc-status')
  scroll.append(host, status)
  pane.append(label, scroll)
  const charts: Chart[] = []
  let title = card.title ? fallback : ''
  const surface = engine.mount(
    host,
    runtime,
    report => {
      title ||= report.title.slice(0, 100)
      status.textContent =
        report.failure || (report.warnings.length ? report.warnings.join('、') + '未加载' : '')
      if (report.failure) charts.length = 0
    },
    {
      readOnly: true,
      collect(series, group, points) {
        charts.push({ series, group, points })
      },
    },
  )
  surface.update({ ...card.frame, catalog: card.frame.catalog || catalog, streaming: false })
  const shadow = host.shadowRoot!
  shadow.append(
    style(highlight, 'link'),
    style(
      '[data-folio-linked] :is([data-folio-row],[data-folio-observations] tr,[data-folio-graph]){cursor:pointer!important}' +
        '[data-folio-linked] :is([data-folio-row],[data-folio-observations] tr):hover{background-color:#13ad9317!important}',
      'controls',
    ),
  )
  const name = title || fallback
  scroll.tabIndex = 0
  scroll.setAttribute('aria-label', name)

  let current: Chart | undefined
  let rows: HTMLElement[] = []
  let selected = -1
  let extra: HTMLElement | undefined
  let pick: ((row: Row) => void) | undefined
  function link(chart?: Chart, choose?: (row: Row) => void) {
    if (current) delete current.group.dataset.folioLinked
    current = chart
    pick = choose
    selected = -1
    rows = []
    extra?.remove()
    for (const node of shadow.querySelectorAll('[data-folio-highlight]'))
      node.removeAttribute('data-folio-highlight')
    scroll.setAttribute('aria-label', name + (chart ? '，左右键切换数据行' : ''))
    if (!chart) return
    chart.group.dataset.folioLinked = ''
    const selector =
      chart.series.kind === 'bars' ? '[data-folio-plot] > [data-folio-row]' : '[data-folio-observations] > tr'
    rows = [...chart.group.querySelectorAll<HTMLElement>(selector)]
  }
  shadow.addEventListener('click', event => {
    if (!current || !(event.target instanceof Element) || !current.group.contains(event.target)) return
    const graph = event.target.closest('[data-folio-graph]')
    if (graph && current.points && event instanceof MouseEvent) {
      const box = graph.getBoundingClientRect()
      if (box.width)
        pick?.(current.series.rows[nearest(current.points, (event.clientX - box.left) / box.width)])
      return
    }
    const target = event.target.closest<HTMLElement>('[data-folio-row], tr')
    const i = target ? rows.indexOf(target) : -1
    if (i >= 0) pick?.(current.series.rows[i])
  })
  scroll.onkeydown = e => {
    if (e.target !== scroll || !current || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const next = selected < 0 ? 0 : selected + (e.key === 'ArrowLeft' ? -1 : 1)
    if (current.series.rows[next]) pick?.(current.series.rows[next])
  }
  function mark(row: Row | undefined, caption: string) {
    extra?.remove()
    const previous = shadow.querySelectorAll('[data-folio-highlight]')
    for (const node of previous) node.removeAttribute('data-folio-highlight')
    label.textContent = caption
    label.hidden = !caption
    if (!current || !row) {
      selected = -1
      scroll.scrollTop = 0
      return
    }
    const { series, group, points } = current
    const i = (selected = series.rows.indexOf(row))
    // Row identity comes from the very parse that built this plot. Do not use
    // the position in the merged report, or selectors interpolating user text.
    const match = rows[i]
    if (!match) return
    for (let p = match.parentElement; p; p = p.parentElement) {
      if (p instanceof HTMLDetailsElement) p.open = true
    }
    match.dataset.folioHighlight = 'row'
    let point = group.querySelector<HTMLElement>('[data-folio-point="' + i + '"]')
    // Dense trends normally omit intermediate dots. Recreate just the selected
    // dot from the renderer's coordinates, never a point at a missing reading.
    const observation = points?.[i]
    if (!point && observation && observation.y !== null) {
      point = extra = el('i')
      point.dataset.folioPoint = String(i)
      point.style.left = observation.x * 100 + '%'
      point.style.top = observation.y * 100 + '%'
      group.querySelector('[data-folio-graph]')?.append(point)
    }
    if (point) point.dataset.folioHighlight = 'point'
    // Only scroll the local preview. The conversation and the other pane must
    // stay put, including on narrow screens with two stacked previews.
    for (let p = match.parentElement; p; p = p.parentElement) {
      if (p.scrollHeight > p.clientHeight && p.clientHeight) {
        p.scrollTop +=
          match.getBoundingClientRect().top -
          p.getBoundingClientRect().top -
          (p.clientHeight - match.offsetHeight) / 2
      }
    }
    const rect = match.getBoundingClientRect()
    const markTop = point?.getBoundingClientRect().top ?? rect.top
    const top = rect.bottom - markTop + 24 <= scroll.clientHeight ? markTop : rect.top
    scroll.scrollTop += (top + rect.bottom - scroll.clientHeight) / 2 - scroll.getBoundingClientRect().top
  }

  return { pane, host, surface, name, card, charts, link, mark }
}
export type Original = ReturnType<typeof original>
