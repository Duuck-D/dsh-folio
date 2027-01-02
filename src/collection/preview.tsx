import * as React from 'react'
import { mountPreview } from '../client/preview.ts'
import { workVersion } from './store.ts'
import type { CardFrame, Surface } from '../core/ports.ts'
import { stillFrame } from './still.ts'
import type { ToolProps, Work } from './types.ts'
import { Icon } from '../client/icon.tsx'

export type Viewer = Pick<ToolProps, 'engine' | 'catalog' | 'read' | 'call' | 'verifyCopies'> & {
  readPreview?: ToolProps['read']
}
export interface Mounted {
  host: HTMLElement
  surface: Surface
  stable: Promise<void>
}

export function Preview({
  frame,
  engine,
  catalog,
  call,
  handle,
  small,
}: Omit<Viewer, 'read' | 'verifyCopies'> & {
  frame: CardFrame
  small?: boolean
  handle?: React.MutableRefObject<Mounted | undefined>
}) {
  const target = React.useRef<HTMLDivElement>(null)
  const [failure, fail] = React.useState('')
  React.useLayoutEffect(() => {
    const host = target.current!
    const surface = mountPreview(engine, host, call, fail)
    const task = new AbortController()
    // Keep native charts and disclosure controls without hydrating remote
    // media, script diagrams, fonts or interactions. Flush the initial frame.
    surface.update({ ...frame, catalog, streaming: true })
    const stable = Promise.all([surface.settle(), stillFrame(host, task.signal)]).then(() => {})
    void stable.catch(() => {
      if (!task.signal.aborted) fail('静态预览暂时不可用。')
    })
    if (handle) handle.current = { host, surface, stable }
    return () => {
      task.abort()
      if (handle) handle.current = undefined
      surface.destroy()
    }
  }, [frame, engine, catalog, call, handle])
  return (
    <>
      <div className={small ? 'fl-mini' : 'fl-preview'} ref={target} />
      {failure && (
        <p className="fl-error" role="alert">
          {failure}
        </p>
      )}
    </>
  )
}

// Paging bounds the number of observers. Neither the frame nor its Shadow DOM
// survives scrolling off screen. Changing metadata does not invalidate others.
export function Thumbnail({ work, viewer }: { work: Work; viewer: Viewer }) {
  const host = React.useRef<HTMLDivElement>(null)
  const version = workVersion(work)
  const [visible, show] = React.useState(false)
  const [frame, set] = React.useState<CardFrame>()
  const [error, fail] = React.useState(false)
  React.useLayoutEffect(() => {
    const target = host.current!
    target.setAttribute('inert', '')
    const size = () => {
      const width = target.clientWidth
      if (width > 0) target.style.setProperty('--fl-scale', String(width / 640))
    }
    size()
    const resize = new ResizeObserver(size)
    resize.observe(target)
    const observer = new IntersectionObserver(entries => show(entries[entries.length - 1].isIntersecting), {
      root: target.closest('.fl-results'),
      rootMargin: '54px 0px',
    })
    observer.observe(target)
    return () => {
      observer.disconnect()
      resize.disconnect()
    }
  }, [])
  React.useEffect(() => {
    if (!visible) {
      set(undefined)
      return
    }
    let active = true
    fail(false)
    set(undefined)
    const read = viewer.readPreview ?? viewer.read
    read(work).then(
      value => {
        if (active) set(value)
      },
      () => {
        if (active) fail(true)
      },
    )
    return () => {
      active = false
    }
  }, [visible, viewer.readPreview, viewer.read, work.id, version])
  return (
    <div className="fl-thumb" ref={host} aria-hidden="true">
      {visible && frame ? (
        <Preview {...viewer} frame={frame} small />
      ) : (
        <div className="fl-placeholder">
          <Icon name={error ? 'refresh' : 'stack'} size={24} />
          {error && '暂无预览'}
        </div>
      )}
    </div>
  )
}
