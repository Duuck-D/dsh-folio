import * as React from 'react'
import { papers } from './surface.tsx'
import { holdReaderRow, watchReaderRow } from './reader-layout.ts'

type Observe = (visible: boolean) => void
const pools = new Map<Element | null, { observer: IntersectionObserver; callbacks: Map<Element, Observe> }>()
function watch(el: HTMLElement, visible: Observe) {
  const root = el.closest<HTMLElement>('[data-conversation-scroll]')
  const stopMeasuring = watchReaderRow(el, root)
  let pool = pools.get(root)
  if (!pool) {
    const callbacks = new Map<Element, Observe>()
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) callbacks.get(entry.target)?.(entry.isIntersecting)
      },
      { root, rootMargin: '1600px 0px' },
    )
    pool = { observer, callbacks }
    pools.set(root, pool)
  }
  pool.callbacks.set(el, visible)
  pool.observer.observe(el)
  return () => {
    stopMeasuring?.()
    pool.observer.unobserve(el)
    pool.callbacks.delete(el)
    if (!pool.callbacks.size) {
      pool.observer.disconnect()
      pools.delete(root)
    }
  }
}

// Keep interactive or edited surfaces alive. A dormant history row keeps its
// measured height so unloading distant diagrams does not move the reader.
export function InView({
  active,
  children,
  anchor: ref,
}: {
  active: boolean
  children: React.ReactNode
  anchor: React.RefObject<HTMLDivElement>
}) {
  const [height, setHeight] = React.useState<number | null>(active || !window.IntersectionObserver ? null : 88)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el || active || !window.IntersectionObserver) {
      setHeight(null)
      return
    }
    let timer = 0
    const stop = watch(el, visible => {
      clearTimeout(timer)
      if (visible) setHeight(null)
      else
        timer = window.setTimeout(() => {
          if (
            // An inactive document can retain its focused shadow host even
            // while the browser stops matching the CSS focus pseudo-classes.
            el.matches(':focus-within') ||
            el.contains(el.ownerDocument.activeElement) ||
            el.querySelector(
              '.vcp-full,iframe,.vcp-source,.vcp-confirm,[data-folio-customized],[aria-busy=true]',
            )
          )
            return
          const paper = el.querySelector('[data-vcp-card]')
          if (
            paper &&
            (paper.shadowRoot?.querySelector('input,textarea,select,iframe') ||
              papers.get(paper)?.disclosuresChanged())
          )
            return
          const measured = parseFloat(el.style.getPropertyValue('--fo-row-height')) || el.offsetHeight
          if (measured > 0) setHeight(measured)
        }, 900)
    })
    return () => {
      clearTimeout(timer)
      stop()
    }
  }, [active])
  return (
    <div ref={ref} tabIndex={-1} className="vcp-row" style={height !== null ? { height } : undefined}>
      {height === null ? children : null}
    </div>
  )
}

export function useFullView(ref: React.RefObject<HTMLElement>) {
  const [full, setFull] = React.useState(false)
  const [zoom, setZoom] = React.useState(100)
  const serial = React.useRef(0)
  const close = React.useCallback(() => {
    serial.current++
    const host = ref.current
    holdReaderRow(host)
    if (host && document.fullscreenElement === host) void document.exitFullscreen().catch(() => {})
    if (host?.hasAttribute('popover')) {
      if (host.matches(':popover-open')) host.hidePopover()
      host.removeAttribute('popover')
    }
    setZoom(100)
    setFull(false)
  }, [ref])
  async function toggle() {
    const host = ref.current
    if (!host) return
    if (full) return close()
    const attempt = ++serial.current
    try {
      await host.requestFullscreen()
    } catch {
      if (!host.isConnected || attempt !== serial.current) return
      if (host.showPopover) {
        host.setAttribute('popover', 'manual')
        try {
          host.showPopover()
        } catch {
          host.removeAttribute('popover')
        }
      }
    }
    if (host.isConnected && attempt === serial.current) setFull(true)
  }
  React.useEffect(() => {
    if (!full) return
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    const change = () => {
      if (!document.fullscreenElement) close()
    }
    document.addEventListener('keydown', keys)
    document.addEventListener('fullscreenchange', change)
    return () => {
      document.removeEventListener('keydown', keys)
      document.removeEventListener('fullscreenchange', change)
    }
  }, [full, close])
  return {
    full,
    zoom,
    toggle,
    resize: (step: number) => setZoom(x => (step ? Math.min(240, Math.max(50, x + step)) : 100)),
  }
}
