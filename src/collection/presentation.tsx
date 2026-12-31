import * as React from 'react'
import { exporting } from '../client/assets.ts'
import { Icon } from '../client/icon.tsx'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { editionTitle } from '../core/reuse.ts'
import { movePosterCard } from './layout.ts'
import { workLabel, workName } from './model.ts'
import { Preview, type Mounted } from './preview.tsx'
import { fitSlide, slideBackground } from './presentation-frame.ts'
import { stagePage, stageSwipe } from './stage.ts'
import type { ToolProps } from './types.ts'
import css from './presentation.css'

type Props = ToolProps & { onOrder: (ids: string[]) => void }

function useReducedMotion() {
  const [query] = React.useState(() => matchMedia('(prefers-reduced-motion: reduce)'))
  return React.useSyncExternalStore(
    notify => {
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    () => query.matches,
  )
}

function leaveNative(stage: HTMLElement) {
  if (document.fullscreenElement === stage) void document.exitFullscreen().catch(() => {})
}

function control(node: EventTarget) {
  return (
    node instanceof Element && !!node.closest('button,summary,a[href],select,input,textarea,[contenteditable]')
  )
}

export function Presentation({
  items,
  read,
  verifyCopies,
  engine,
  catalog,
  call,
  signal,
  authorize,
  onOrder,
}: Props) {
  const [order, reorder] = React.useState(items)
  const [page, turn] = React.useState(0)
  const [playing, play] = React.useState(false)
  const [native, full] = React.useState(false)
  const [motion, animate] = React.useState(true)
  const reduced = useReducedMotion()
  const [fit, adjust] = React.useState(true)
  const [attempt, retry] = React.useState(0)
  const [frame, show] = React.useState<CardFrame>()
  const [ready, enable] = React.useState(false)
  const [failure, fail] = React.useState('')
  const [notice, report] = React.useState('')
  const [busy, wait] = React.useState(false)
  const stage = React.useRef<HTMLElement>(null)
  const view = React.useRef<HTMLDivElement>(null)
  const list = React.useRef<HTMLOListElement>(null)
  const mounted = React.useRef<Mounted>()
  const download = React.useRef<AbortController>()
  const active = React.useRef<{ native: boolean }>()
  const touch = React.useRef<{ x: number; y: number; id: number }>()
  const focus = React.useRef<{ index: number; direction: number }>()
  const work = order[page]
  const title = editionTitle(work.title, work.issue, work.branch)
  const count = order.length

  // Only one stored card and its renderer are retained, even for a 12-page
  // presentation. Late reads and downloads cannot land on another slide.
  React.useLayoutEffect(() => {
    const job = new AbortController()
    const alive = AbortSignal.any([signal, job.signal])
    show(undefined)
    enable(false)
    fail('')
    report('')
    wait(false)
    touch.current = undefined
    if (view.current) view.current.scrollTop = 0
    read(work).then(
      next => {
        if (!alive.aborted) show(next)
      },
      e => {
        if (!alive.aborted) fail(errorText(e, '暂时无法读取这张作品。'))
      },
    )
    return () => {
      job.abort()
      download.current?.abort()
      download.current = undefined
    }
  }, [work, attempt, read, signal])

  React.useLayoutEffect(() => {
    const card = mounted.current
    if (!frame || !card) return
    const job = new AbortController()
    const alive = AbortSignal.any([signal, job.signal])
    slideBackground(card.host)
    card.stable.then(
      () => {
        if (!alive.aborted) enable(true)
      },
      e => {
        if (!alive.aborted) fail(errorText(e, '无法准备静态画面。'))
      },
    )
    return () => job.abort()
  }, [frame, signal])
  React.useLayoutEffect(() => {
    const host = mounted.current?.host
    if (ready && host && view.current) return fitSlide(view.current, host, fit)
  }, [frame, ready, fit])

  function move(index: number, direction: -1 | 1) {
    const next = movePosterCard(order, index, direction)
    if (next === order) return
    focus.current = { index: index + direction, direction }
    reorder(next)
    turn(index + direction)
    onOrder(next.map(w => w.id))
  }
  React.useLayoutEffect(() => {
    if (!focus.current) return
    const { index, direction } = focus.current
    const row = list.current?.children[index]
    const name = direction > 0 ? 'down' : 'up'
    const target = row?.querySelector<HTMLButtonElement>('[data-stage="' + name + '"]:enabled')
    const alternative = row?.querySelector<HTMLButtonElement>('[data-stage=pick]')
    const next = target || alternative
    next?.focus()
    focus.current = undefined
  }, [order])

  // requestFullscreen must run in the click handler. A modal dialog cannot
  // itself enter fullscreen, so request its child and keep a viewport-sized
  // fallback for hosts that prohibit fullscreen, including embedded views.
  function start() {
    const node = stage.current
    if (!node || signal.aborted || active.current) return
    active.current = { native: false }
    turn(0)
    play(true)
    if (
      !node.requestFullscreen ||
      !document.fullscreenEnabled ||
      document.fullscreenElement ||
      (navigator.userActivation && !navigator.userActivation.isActive)
    )
      return
    try {
      void node
        .requestFullscreen()
        .then(() => {
          if (!active.current) leaveNative(node)
        })
        .catch(() => {})
    } catch {
      // The fallback was activated synchronously above.
    }
  }
  const stop = React.useCallback(() => {
    if (!active.current) return
    active.current = undefined
    download.current?.abort()
    download.current = undefined
    wait(false)
    play(false)
    full(false)
    report('')
    if (stage.current) leaveNative(stage.current)
  }, [])
  React.useLayoutEffect(() => {
    const node = stage.current!
    const changed = () => {
      // The previous exit notification can arrive *after* Start was clicked
      // again. Only end a run that actually entered native fullscreen.
      const run = active.current
      if (document.fullscreenElement === node) {
        if (!run) return leaveNative(node)
        run.native = true
        full(true)
      } else if (run?.native) stop()
    }
    document.addEventListener('fullscreenchange', changed)
    signal.addEventListener('abort', stop)
    return () => {
      signal.removeEventListener('abort', stop)
      document.removeEventListener('fullscreenchange', changed)
      active.current = undefined
      leaveNative(node)
    }
  }, [signal, stop])

  React.useLayoutEffect(() => {
    const node = stage.current!
    if (!playing) node.querySelector<HTMLElement>('[data-stage=start]')?.focus({ preventScroll: true })
    else if (view.current) view.current.scrollTop = 0
  }, [playing])
  React.useLayoutEffect(() => {
    if (!playing) return
    const dialog = stage.current!.closest('dialog')
    const end = (e: Event) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      stop()
    }
    const key = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Escape') return end(e)
      const next = stagePage(e.key, page, count, control(e.composedPath()[0]), e.shiftKey)
      if (next === undefined) return
      e.preventDefault()
      e.stopImmediatePropagation()
      turn(next)
    }
    // Capture above the library dialog, which handles Escape for other tools.
    window.addEventListener('keydown', key, true)
    dialog?.addEventListener('cancel', end, true)
    view.current?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', key, true)
      dialog?.removeEventListener('cancel', end, true)
    }
  }, [playing, page, count, stop])

  async function save(kind: 'png' | 'html') {
    const card = mounted.current
    if (!card || !ready || download.current || signal.aborted) return
    const task = (download.current = new AbortController())
    const alive = AbortSignal.any([signal, task.signal])
    wait(true)
    report('')
    try {
      await authorize()
      alive.throwIfAborted()
      const api = await exporting()
      await card.surface.settle()
      // An older browser may have no BroadcastChannel. Recheck the stored
      // revision before exporting even when no invalidation arrived.
      alive.throwIfAborted()
      const skipped = await api.save(card.host, kind, title, alive, () => verifyCopies([work], alive))
      if (!alive.aborted) report(skipped ? '已导出，部分资源未能嵌入。' : '已导出本页 ' + kind.toUpperCase())
    } catch (e) {
      if (!alive.aborted) report(errorText(e, '导出失败，请重试。'))
    } finally {
      if (download.current === task) {
        download.current = undefined
        wait(false)
      }
    }
  }

  const effect = motion && !reduced
  const motionLabel = reduced ? '已遵循系统减少动态效果设置' : effect ? '关闭翻页动效' : '开启翻页动效'
  return (
    <section
      className="fl-stage"
      data-playing={playing || undefined}
      data-motion={(playing && effect) || undefined}
      ref={stage}
      aria-label={playing ? '正在演示' : '演示准备'}
    >
      <style>{css}</style>
      {!playing && (
        <div className="fls-plan">
          <h3>
            演示顺序<small>{count} 张</small>
          </h3>
          <ol ref={list} aria-label="演示顺序">
            {order.map((entry, i) => {
              const label = editionTitle(entry.title, entry.issue, entry.branch)
              return (
                <li
                  key={entry.id}
                  data-work={entry.id}
                  data-current={i === page || undefined}
                  onKeyDown={e => {
                    if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
                    e.preventDefault()
                    e.stopPropagation()
                    move(i, e.key === 'ArrowUp' ? -1 : 1)
                  }}
                >
                  <button
                    type="button"
                    data-stage="pick"
                    aria-current={i === page ? 'page' : undefined}
                    title={label}
                    onClick={() => turn(i)}
                  >
                    <span>{i + 1}</span>
                    <span>
                      <strong>{workName(entry)}</strong>
                      <small>{workLabel(entry) || entry.category || entry.summary || '静态卡片'}</small>
                    </span>
                  </button>
                  {([-1, 1] as const).map(direction => (
                    <button
                      key={direction}
                      type="button"
                      data-stage={direction < 0 ? 'up' : 'down'}
                      title={direction < 0 ? '上移 (Alt+↑)' : '下移 (Alt+↓)'}
                      aria-label={(direction < 0 ? '上移' : '下移') + '第 ' + (i + 1) + ' 页，' + label}
                      aria-keyshortcuts={direction < 0 ? 'Alt+ArrowUp' : 'Alt+ArrowDown'}
                      disabled={!order[i + direction]}
                      onClick={() => move(i, direction)}
                    >
                      <Icon name="down" size={17} />
                    </button>
                  ))}
                </li>
              )
            })}
          </ol>
          <div className="fls-launch">
            <p>方向键或空格翻页，Home 和 End 跳到首尾，Esc 退出。触屏可左右轻扫。</p>
            <button type="button" data-stage="start" className="fl-main" onClick={start}>
              <Icon name="play" size={17} />
              开始演示
            </button>
          </div>
        </div>
      )}
      <div className="fls-screen" key="screen">
        <div className="fls-title">
          <strong title={title} aria-live="polite" aria-atomic="true">
            {title}
          </strong>
          {playing && !native && <span>窗口演示</span>}
          <button
            type="button"
            data-stage="motion"
            aria-pressed={effect}
            disabled={reduced}
            title={motionLabel}
            aria-label={motionLabel}
            onClick={() => animate(!motion)}
          >
            <Icon name="spark" />
            {reduced ? '动效已停用' : effect ? '动效开' : '动效关'}
          </button>
          {playing && (
            <button type="button" data-stage="end" title="退出演示 (Esc)" aria-label="退出演示" onClick={stop}>
              <Icon name="close" />
              退出
            </button>
          )}
        </div>
        <div
          className="fls-view"
          tabIndex={0}
          ref={view}
          role="region"
          aria-label={'第 ' + (page + 1) + ' 页，共 ' + count + ' 页'}
          aria-busy={!failure && !ready}
          onPointerDown={e => {
            if (
              !playing ||
              e.pointerType !== 'touch' ||
              !e.isPrimary ||
              control(e.nativeEvent.composedPath()[0])
            ) {
              touch.current = undefined
              return
            }
            touch.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
          }}
          onPointerCancel={() => {
            touch.current = undefined
          }}
          onPointerUp={e => {
            const start = touch.current
            touch.current = undefined
            if (!playing || !start || start.id !== e.pointerId) return
            const next =
              page + stageSwipe(e.clientX - start.x, e.clientY - start.y, e.currentTarget.clientWidth)
            if (order[next]) turn(next)
          }}
        >
          {failure ? (
            <div role="alert" className="fl-empty">
              <p>{failure}</p>
              <button type="button" data-stage="retry" onClick={() => retry(n => n + 1)}>
                重试
              </button>
            </div>
          ) : (
            <>
              {!ready && <p role="status">正在准备画面…</p>}
              {frame && (
                <div key={work.id} className="fls-paper" data-ready={ready || undefined}>
                  <Preview {...{ frame, engine, catalog, call }} handle={mounted} />
                </div>
              )}
            </>
          )}
        </div>
        <footer className="fls-controls">
          <button
            type="button"
            data-stage="fit"
            aria-label={fit ? '适合宽度' : '显示整张'}
            title={fit ? '适合宽度，可上下滚动' : '显示整张'}
            onClick={() => adjust(!fit)}
          >
            <Icon name={fit ? 'expand' : 'collapse'} />
            <span>{fit ? '适合宽度' : '显示整张'}</span>
          </button>
          <nav aria-label="翻页">
            <button
              type="button"
              data-stage="prev"
              aria-label="上一页"
              title="上一页 (←)"
              disabled={!page}
              onClick={() => turn(page - 1)}
            >
              <Icon name="next" size={18} />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {page + 1} / {count}
            </span>
            <button
              type="button"
              data-stage="next"
              aria-label="下一页"
              title="下一页 (→)"
              disabled={page === count - 1}
              onClick={() => turn(page + 1)}
            >
              <Icon name="next" size={18} />
            </button>
          </nav>
          <div>
            {!playing && (
              <button
                type="button"
                data-stage="html"
                disabled={!ready || busy}
                aria-label="导出本页 HTML"
                title="导出本页 HTML"
                onClick={() => save('html')}
              >
                <Icon name="html" />
                <span>HTML</span>
              </button>
            )}
            <button
              type="button"
              data-stage="png"
              disabled={!ready || busy}
              aria-label="导出本页 PNG"
              title="导出本页 PNG"
              onClick={() => save('png')}
            >
              <Icon name="export" />
              <span>PNG</span>
            </button>
          </div>
        </footer>
        {(notice || busy) && (
          <div role="status" className="fl-toast">
            {busy ? '正在导出…' : notice}
          </div>
        )}
      </div>
    </section>
  )
}
