import * as React from 'react'
import { Preview, type Mounted } from '../collection/preview.tsx'
import type { CardFrame } from '../core/ports.ts'
import type { RevisionProps } from './index.tsx'
import type { Target } from './regions.ts'

interface Props extends Pick<RevisionProps, 'engine' | 'catalog' | 'call'> {
  width?: string
  frame: CardFrame
  target: Target
  select(id: string): void
  editable: boolean
  folds: number[]
}

// A flex heading can span the whole illustration. Outline only the text
// which will be sent, excluding any nested icon, issue or bound readings.
function bounds(element: Element, target: Target) {
  if ('text' in target.region) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement?.closest('svg,[data-folio-bind]') || n.textContent?.trim() !== target.region.text)
        continue
      const range = document.createRange()
      range.selectNodeContents(n)
      const box = range.getBoundingClientRect()
      if (box.width && box.height) return box
    }
  }
  return element.getBoundingClientRect()
}

export function Canvas({ frame, width, target, select, editable, folds, ...ports }: Props) {
  const handle = React.useRef<Mounted>()
  const chosen = React.useRef(select)
  chosen.current = select
  // Pick only editor-issued marks in this disposable Shadow DOM. No listener
  // or highlight is ever installed on the source message or the saved frame.
  React.useLayoutEffect(() => {
    const host = handle.current?.host
    const shadow = host?.shadowRoot
    if (!host || !shadow) return
    if (folds.length) {
      const details = shadow.querySelectorAll<HTMLDetailsElement>('details:not([data-folio-readings])')
      for (const index of folds) if (details[index]) details[index].open = true
      const paper = host.closest('.rv-paper')
      const last = details[folds[folds.length - 1]]
      if (paper && last)
        paper.scrollTop += last.getBoundingClientRect().top - paper.getBoundingClientRect().top - 12
    }
    if (!editable) return
    const element = shadow.querySelector('[data-folio-region="' + target.id + '"]')
    if (!element) return
    const style = document.createElement('style')
    style.textContent =
      '#vcp-root{pointer-events:none!important}' +
      '#vcp-root [data-folio-region],#vcp-root summary,#vcp-root[data-folio-region]{cursor:crosshair!important;pointer-events:auto!important}' +
      '#vcp-root svg[data-folio-region]{pointer-events:bounding-box!important}' +
      '[data-folio-region]:hover:not([data-revision-focus]){outline:2px dashed #86acff!important;outline-offset:-2px!important}'
    const ring = document.createElement('div')
    ring.setAttribute('aria-hidden', 'true')
    ring.setAttribute('data-revision-ring', '')
    ring.style.cssText =
      'position:absolute;pointer-events:none;z-index:2147483647;border-radius:5px;outline:2px solid #5982ff;box-shadow:0 0 0 3px #fffd,inset 0 0 0 1px #fff9'
    // A previous selection can extend beyond a newly narrowed canvas.
    // Clip its overlay independently so it cannot create a scrollbar and
    // change the measured width again in the ResizeObserver callback.
    const overlay = document.createElement('div')
    overlay.style.cssText =
      'position:absolute;inset:0;pointer-events:none;overflow:clip;contain:strict;z-index:2147483647'
    overlay.append(ring)
    shadow.append(style, overlay)
    element.setAttribute('data-revision-focus', '')
    const draw = () => {
      const box = bounds(element, target)
      const parent = host.getBoundingClientRect()
      const x = box.left - parent.left + host.scrollLeft
      const y = box.top - parent.top + host.scrollTop
      const margin = 'text' in target.region ? 4 : 0
      const left = Math.max(3, x - margin)
      const top = Math.max(3, y - margin)
      const width = Math.min(host.clientWidth - 3, x + box.width + margin) - left
      const height = Math.min(host.clientHeight - 3, y + box.height + margin) - top
      ring.hidden = width <= 0 || height <= 0 || !box.width || !box.height
      Object.assign(ring.style, {
        left: left + 'px',
        top: top + 'px',
        width: width + 'px',
        height: height + 'px',
      })
    }
    const observer = new ResizeObserver(draw)
    observer.observe(host)
    observer.observe(element)
    shadow.addEventListener('toggle', draw, true)
    draw()
    const paper = host.closest('.rv-paper')
    if (paper) {
      const box = bounds(element, target)
      const viewport = paper.getBoundingClientRect()
      if (box.top < viewport.top || box.bottom > viewport.bottom)
        paper.scrollTop += box.top - viewport.top - Math.max(12, (viewport.height - box.height) / 2)
    }
    const pick = (e: Event) => {
      if (!(e.target instanceof Element)) return
      const hit = e.target.closest('[data-folio-region]')
      const id = hit?.getAttribute('data-folio-region')
      if (!id) return
      if (!hit?.matches('summary')) e.preventDefault()
      e.stopPropagation()
      chosen.current(id)
    }
    shadow.addEventListener('click', pick, true)
    return () => {
      observer.disconnect()
      shadow.removeEventListener('toggle', draw, true)
      shadow.removeEventListener('click', pick, true)
      element.removeAttribute('data-revision-focus')
      style.remove()
      overlay.remove()
    }
  }, [frame, target, editable, folds])
  return (
    <div className="rv-paper fl-paper">
      <div className="fw-page" style={width ? { width: width + 'px' } : undefined}>
        <Preview {...ports} handle={handle} frame={frame} />
      </div>
    </div>
  )
}
