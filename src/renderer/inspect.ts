import { nearest } from '../core/series.ts'
// Use actual observation positions, including holes. Keyboard users step one
// record at a time. Mouse and touch snap to the nearest time, never interpolate.
export interface Observation {
  x: number
  y: number | null
  text: string
}

export function inspect(graph: HTMLElement, points: Observation[]) {
  if (!points?.length) return
  const cursor = document.createElement('div')
  cursor.tabIndex = 0
  cursor.dataset.folioInspect = ''
  cursor.setAttribute('role', 'slider')
  cursor.setAttribute('aria-label', '逐点查看趋势')
  cursor.setAttribute('aria-valuemin', '1')
  cursor.setAttribute('aria-valuemax', String(points.length))
  const rule = document.createElement('span')
  const mark = document.createElement('i')
  const bubble = document.createElement('span')
  rule.dataset.folioRule = ''
  mark.dataset.folioMark = ''
  bubble.dataset.folioBubble = ''
  rule.append(mark)
  cursor.append(rule, bubble)
  graph.append(cursor)

  let index = -1
  function show(next: number) {
    cursor.dataset.visible = ''
    next = Math.min(points.length - 1, Math.max(0, next))
    if (index === next) return
    index = next
    const { x, y, text } = points[index]
    cursor.setAttribute('aria-valuenow', String(index + 1))
    cursor.setAttribute('aria-valuetext', text)
    rule.style.left = 100 * x + '%'
    mark.hidden = y === null
    mark.style.top = (y ?? 0) * 100 + '%'
    bubble.textContent = text
    bubble.style.left = 100 * x + '%'
    bubble.style.transform = 'translateX(' + -100 * x + '%)'
    bubble.toggleAttribute('data-below', y !== null && y < 0.5)
  }
  const hide = () => {
    delete cursor.dataset.visible
  }
  show(points.length - 1)
  hide()
  cursor.addEventListener('focus', () => show(index))
  cursor.addEventListener('blur', hide)
  cursor.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        show(index - 1)
        break
      case 'ArrowRight':
      case 'ArrowUp':
        show(index + 1)
        break
      case 'Home':
        show(0)
        break
      case 'End':
        show(points.length - 1)
        break
      case 'Escape':
        hide()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  })
  function locate(e: PointerEvent) {
    if (!e.isPrimary) return
    const rect = cursor.getBoundingClientRect()
    if (rect.width) show(nearest(points, (e.clientX - rect.left) / rect.width))
  }
  cursor.addEventListener('pointermove', locate)
  cursor.addEventListener('pointerdown', locate)
  cursor.addEventListener('pointercancel', hide)
  cursor.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch' && !cursor.matches(':focus-visible')) hide()
  })
}
