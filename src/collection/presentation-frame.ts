import { stageScale } from './stage.ts'

export function slideBackground(host: HTMLElement) {
  const shadow = host.shadowRoot
  if (!shadow) return
  // Put a neutral backing on the card itself at the lowest specificity.
  // A rectangular background on its host would show through rounded corners.
  const backing = document.createElement('style')
  backing.dataset.folioLayer = 'backing'
  backing.textContent = ':where(#vcp-root){background-color:var(--fl-panel,#fff);color:var(--fl-ink,#17243f)}'
  shadow.prepend(backing)
}

// Observe the viewport and the unscaled card. Opening a disclosure, resizing
// a window or entering fullscreen should refit without re-reading IndexedDB.
export function fitSlide(view: HTMLElement, host: HTMLElement, fit: boolean) {
  const paper = host.parentElement!
  function size() {
    const width = view.clientWidth
    const height = view.clientHeight
    if (!width || !height) return
    const base = Math.min(760, width)
    host.style.width = base + 'px'
    const content = host.offsetHeight
    const scale = stageScale(width, height, base, content, fit)
    host.style.transform = 'scale(' + scale + ')'
    // A fractional result must not round a fitted page past the viewport
    // and start a scrollbar/resize feedback loop.
    paper.style.width = Math.min(width, Math.ceil(base * scale)) + 'px'
    const rendered = Math.ceil(content * scale)
    paper.style.height = (fit ? Math.min(height, rendered) : rendered) + 'px'
  }
  function measure() {
    const width = view.clientWidth
    size()
    // A tall page can reserve space for a native vertical scrollbar.
    if (width !== view.clientWidth) size()
  }
  measure()
  // A width change reflows text and other resize observers inside the card.
  // Defer writes until the next frame to avoid recursive delivery.
  let request = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(request)
    request = requestAnimationFrame(measure)
  })
  observer.observe(host)
  observer.observe(view)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(request)
  }
}
