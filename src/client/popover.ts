import * as React from 'react'

// Use the browser's top layer, so editor overflow and transformed DSH ancestors
// cannot clip the menu. Edge-collision handling is shared by both menus.
export function usePopover(anchor: React.RefObject<HTMLElement>, onClose: () => void) {
  const popup = React.useRef<HTMLDivElement>(null)
  const close = React.useRef(onClose)
  close.current = onClose
  React.useLayoutEffect(() => {
    const origin = anchor.current,
      view = popup.current
    if (!origin || !view) return
    let frame = 0
    const place = () => {
      frame = 0
      const rect = origin.getBoundingClientRect()
      const gap = 8
      const above = rect.top > innerHeight - rect.bottom
      const available = (above ? rect.top : innerHeight - rect.bottom) - gap * 2
      const limit = Math.min(460, Math.max(100, available)) + 'px'
      if (view.style.maxHeight !== limit) view.style.maxHeight = limit
      const left = Math.max(gap, Math.min(innerWidth - view.offsetWidth - gap, rect.left)) + 'px'
      const top = Math.max(gap, above ? rect.top - view.offsetHeight - gap : rect.bottom + gap) + 'px'
      if (view.style.left !== left) view.style.left = left
      if (view.style.top !== top) view.style.top = top
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(place)
    }
    const scroll = (e: Event) => {
      if (!e.composedPath().includes(view)) schedule()
    }
    if (view.showPopover) {
      view.setAttribute('popover', 'manual')
      view.showPopover()
    }
    place()
    // Some menus await a catalogue before the first option is available.
    // Focus the group in that case so Tab enters its newly loaded controls.
    view.tabIndex = -1
    const first = view.querySelector<HTMLElement>('button:enabled') ?? view
    first.focus({ preventScroll: true })
    const outside = (e: Event) => {
      const path = e.composedPath()
      if (!path.includes(view) && !path.includes(origin)) close.current()
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) {
        e.preventDefault()
        e.stopPropagation()
        close.current()
        origin.focus({ preventScroll: true })
      }
    }
    const size = new ResizeObserver(schedule)
    size.observe(view)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', keys, true)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', scroll, { capture: true, passive: true })
    return () => {
      size.disconnect()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', keys, true)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', scroll, true)
      if (frame) cancelAnimationFrame(frame)
      if (view.hasAttribute('popover') && view.matches(':popover-open')) view.hidePopover()
    }
  }, [anchor])
  return popup
}
