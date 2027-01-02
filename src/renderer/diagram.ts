import { download, nameFor } from '../core/tasks.ts'
import { cleanDiagram, isolatedCss, remote, secureLinks } from './parse.ts'
import { diagrams } from './resources.ts'

let serial = 0
function controls(svg: SVGSVGElement, view: HTMLElement, title: string) {
  const bar = document.createElement('div')
  bar.className = 'vcp-mermaid-toolbar'
  const percentage = document.createElement('output')
  percentage.textContent = '100%'
  let zoom = 1
  const original = svg.getAttribute('style') || ''
  function resize(factor: number) {
    const centerX = (view.scrollLeft + view.clientWidth / 2) / Math.max(view.scrollWidth, 1)
    const centerY = (view.scrollTop + view.clientHeight / 2) / Math.max(view.scrollHeight, 1)
    zoom = Math.min(6, Math.max(0.25, Math.round((factor === 0 ? 1 : zoom * factor) * 100) / 100))
    svg.setAttribute('style', original)
    if (zoom !== 1) {
      const width = svg.getBoundingClientRect().width || view.clientWidth
      svg.style.maxWidth = 'none'
      svg.style.width = width * zoom + 'px'
    }
    percentage.textContent = Math.round(zoom * 100) + '%'
    view.scrollLeft = centerX * view.scrollWidth - view.clientWidth / 2
    view.scrollTop = centerY * view.scrollHeight - view.clientHeight / 2
  }
  const button = (label: string, text: string, run: () => void) => {
    const control = document.createElement('button')
    control.type = 'button'
    control.title = label
    control.setAttribute('aria-label', label)
    control.textContent = text
    control.addEventListener('click', run)
    bar.append(control)
  }
  button('缩小图表', '−', () => resize(1 / 1.25))
  bar.append(percentage)
  button('放大图表', '＋', () => resize(1.25))
  button('还原图表', '还原', () => resize(0))
  button('下载 SVG', 'SVG ↓', () => {
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('style', original)
    download(
      new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }),
      nameFor(title, '图表') + '.svg',
    )
  })
  view.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    view.setPointerCapture(event.pointerId)
    event.preventDefault()
  })
  view.addEventListener('pointermove', event => {
    if (!view.hasPointerCapture(event.pointerId)) return
    view.scrollBy(-event.movementX, -event.movementY)
  })
  return bar
}

// Mermaid emits a new SVG after staticCard has filtered the author markup.
// Inspect it while detached, retaining local paint servers and marker references.
function offlineDiagram(svg: SVGSVGElement) {
  for (const style of svg.querySelectorAll('style'))
    style.textContent = isolatedCss(style.textContent || '', false, true).replace(/<\/style/gi, '\\3c /style')
  for (const node of [svg, ...svg.querySelectorAll('*')]) {
    for (const attr of [...node.attributes]) {
      if (
        /^(?:src|srcset|poster|background|target|ping|data-folio-reply)$/i.test(attr.name) ||
        (attr.localName === 'href' && !/^#[\w.-]+$/.test(attr.value)) ||
        remote(attr.value)
      )
        node.removeAttributeNode(attr)
    }
  }
}

export async function drawDiagram(
  target: HTMLElement,
  title: string,
  signal: AbortSignal,
  readOnly = false,
  offline = false,
) {
  const text = target.textContent?.trim()
  if (!text) return
  const api = await diagrams()
  if (signal.aborted) return
  const id = 'mermaid-folio-' + ++serial
  const { svg: html } = await api.render(id, text)
  if (signal.aborted) return
  const fragment = cleanDiagram(html)
  const svg = fragment?.querySelector('svg')
  if (!svg) throw new Error('图表为空')
  const external = secureLinks(svg, readOnly)
  if (offline) offlineDiagram(svg)
  const view = document.createElement('div')
  view.className = 'vcp-mermaid-view'
  view.tabIndex = 0
  view.setAttribute('aria-label', readOnly ? '图表，可滚动' : '图表，可滚动或拖动')
  view.append(svg)
  target.dataset.folioDiagram = ''
  target.replaceChildren(view)
  if (!readOnly) target.append(controls(svg, view, title))
  return external
}
