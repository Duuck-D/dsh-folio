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
    const place = () => {
      const rect = origin.getBoundingClientRect()
      const gap = 8
      const above = rect.top > innerHeight - rect.bottom
      const available = (above ? rect.top : innerHeight - rect.bottom) - gap * 2
      view.style.maxHeight = Math.min(460, Math.max(100, available)) + 'px'
      const left = Math.max(gap, Math.min(innerWidth - view.offsetWidth - gap, rect.left))
      view.style.left = left + 'px'
      view.style.top = Math.max(gap, above ? rect.top - view.offsetHeight - gap : rect.bottom + gap) + 'px'
    }
    if (view.showPopover) {
      view.setAttribute('popover', 'manual')
      view.showPopover()
    }
    place()
    const outside = (e: Event) => {
      const path = e.composedPath()
      if (!path.includes(view) && !path.includes(origin)) close.current()
    }
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close.current()
        origin.focus()
      }
    }
    const size = new ResizeObserver(place)
    size.observe(view)
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', keys, true)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      size.disconnect()
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', keys, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      if (view.hasAttribute('popover') && view.matches(':popover-open')) view.hidePopover()
    }
  }, [anchor])
  return popup
}
