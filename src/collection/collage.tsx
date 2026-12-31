import * as React from 'react'
import { exporting } from '../client/assets.ts'
import { Icon } from '../client/icon.tsx'
import { errorText } from '../core/model.ts'
import type { ExportModule } from '../core/ports.ts'
import { editionTitle } from '../core/reuse.ts'
import { download } from '../core/tasks.ts'
import { movePosterCard, posterMaxGap } from './layout.ts'
import type { ToolProps } from './types.ts'
import css from './collage.css'

type Pictures = Awaited<ReturnType<ExportModule['posterCards']>>
type Preview = Awaited<ReturnType<ExportModule['posterPng']>> & { url: string; signal: AbortSignal }

export function Collage(props: ToolProps) {
  const { signal } = props
  const closed = React.useSyncExternalStore(
    notify => {
      signal.addEventListener('abort', notify)
      return () => signal.removeEventListener('abort', notify)
    },
    () => signal.aborted,
  )
  if (closed) return null
  const key = props.items.map(w => w.id + '.' + w.revision).join('/')
  return <Composer key={key} {...props} />
}

function Composer({ items, engine, catalog, read, verifyCopies, authorize, signal }: ToolProps) {
  const [order, reorder] = React.useState(items)
  const [gap, space] = React.useState(16)
  const [expanded, expand] = React.useState(false)
  const [expandable, allowExpansion] = React.useState(false)
  const [pictures, cache] = React.useState<Pictures>()
  const [preview, show] = React.useState<Preview>()
  const [loaded, markLoaded] = React.useState('')
  const [attempt, retry] = React.useState(0)
  const [count, progress] = React.useState(0)
  const [failure, fail] = React.useState('')
  const [notice, report] = React.useState('')
  const [saving, wait] = React.useState(false)
  const lock = React.useRef(false)
  const list = React.useRef<HTMLOListElement>(null)
  const focus = React.useRef<{ index: number; direction: number }>()

  React.useLayoutEffect(() => {
    const job = new AbortController()
    const active = AbortSignal.any([job.signal, signal])
    cache(undefined)
    fail('')
    progress(0)
    async function prepare() {
      try {
        const api = await exporting()
        active.throwIfAborted()
        const cards = await api.posterCards(
          { items, engine, catalog, read, signal: active },
          expanded,
          progress,
        )
        if (active.aborted) return
        allowExpansion([...cards.values()].some(c => c.expandable))
        cache(cards)
      } catch (e) {
        if (!active.aborted) fail(errorText(e, '未能生成卡片，请重试'))
      }
    }
    void prepare()
    return () => job.abort()
  }, [items, engine, catalog, read, signal, expanded, attempt])

  React.useLayoutEffect(() => {
    show(undefined)
    report('')
    if (!pictures || signal.aborted) return
    fail('')
    const job = new AbortController()
    const active = AbortSignal.any([job.signal, signal])
    // Coalesce slider events before allocating a new canvas. Only the file
    // shown for this exact order, spacing and disclosure state can download.
    const timer = window.setTimeout(async () => {
      try {
        const api = await exporting()
        const png = await api.posterPng(
          order.map(w => pictures.get(w.id)!),
          gap,
          active,
        )
        if (active.aborted) return
        const url = URL.createObjectURL(png.blob)
        active.addEventListener('abort', () => URL.revokeObjectURL(url), { once: true })
        show({ ...png, url, signal: active })
      } catch (e) {
        if (!active.aborted) fail(errorText(e, '未能拼成长图，请重试'))
      }
    }, 110)
    return () => {
      clearTimeout(timer)
      job.abort()
    }
  }, [order, gap, pictures, signal])

  function move(from: number, direction: -1 | 1) {
    if (lock.current) return
    const next = movePosterCard(order, from, direction)
    if (next === order) return
    focus.current = { index: from + direction, direction }
    reorder(next)
  }
  React.useLayoutEffect(() => {
    if (!focus.current) return
    const { index, direction } = focus.current
    const row = list.current?.children[index]
    const button = direction > 0 ? 'down' : 'up'
    const target = row?.querySelector<HTMLButtonElement>('[data-move="' + button + '"]:enabled')
    const next = target || row?.querySelector<HTMLButtonElement>('button:enabled')
    next?.focus()
    focus.current = undefined
  }, [order])

  const ready = preview && loaded === preview.url && !failure
  async function save() {
    if (!ready || lock.current || preview.signal.aborted) return
    lock.current = true
    wait(true)
    report('')
    try {
      await authorize()
      await verifyCopies(items, preview.signal)
      if (preview.signal.aborted) return
      download(preview.blob, '画页长图.png')
      report('已导出长图')
    } catch (e) {
      if (!preview.signal.aborted) report(errorText(e, '导出失败，请重试'))
    } finally {
      lock.current = false
      if (!signal.aborted) wait(false)
    }
  }

  const progressText = pictures ? '正在拼接…' : '正在生成 ' + count + ' / ' + order.length
  const dimensions =
    preview && (preview.scaled ? '已缩小 · ' : '') + preview.width + ' × ' + preview.height + ' px'
  return (
    <div className="fl-collage">
      <style>{css}</style>
      <div className="fl-composer">
        <section className="fl-settings" aria-label="长图设置">
          <h3>
            拼接顺序<small>{order.length} 张</small>
          </h3>
          <ol className="fl-order" ref={list}>
            {order.map((work, i) => {
              const title = editionTitle(work.title, work.issue, work.branch)
              return (
                <li
                  key={work.id}
                  data-work={work.id}
                  onKeyDown={e => {
                    if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
                    e.preventDefault()
                    e.stopPropagation()
                    move(i, e.key === 'ArrowUp' ? -1 : 1)
                  }}
                >
                  <span aria-hidden="true">{i + 1}</span>
                  <strong title={title}>{title}</strong>
                  {([-1, 1] as const).map(direction => {
                    const label = direction > 0 ? '下移' : '上移'
                    return (
                      <button
                        key={direction}
                        type="button"
                        data-move={direction > 0 ? 'down' : 'up'}
                        title={label + (direction > 0 ? ' (Alt+↓)' : ' (Alt+↑)')}
                        aria-keyshortcuts={direction > 0 ? 'Alt+ArrowDown' : 'Alt+ArrowUp'}
                        aria-label={label + '第 ' + (i + 1) + ' 张，' + title}
                        disabled={saving || !order[i + direction]}
                        onClick={() => move(i, direction)}
                      >
                        <Icon name="down" size={18} />
                      </button>
                    )
                  })}
                </li>
              )
            })}
          </ol>
          <label className="fl-gap">
            卡片间距<span>{gap} px</span>
            <input
              type="range"
              aria-label="卡片间距"
              aria-valuetext={gap + ' 像素'}
              min={0}
              max={posterMaxGap}
              value={gap}
              disabled={saving}
              onChange={e => space(e.currentTarget.valueAsNumber)}
            />
          </label>
          {expandable && (
            <label className="fl-disclosures">
              <input
                type="checkbox"
                aria-label="展开折叠内容"
                checked={expanded}
                disabled={saving}
                onChange={e => expand(e.currentTarget.checked)}
              />
              展开折叠内容
            </label>
          )}
          <button type="button" data-export="poster" disabled={!ready || saving} onClick={save}>
            <Icon name="export" />
            {saving ? '正在导出…' : '导出长图 PNG'}
          </button>
          <p role="status">
            {notice || (preview?.skipped ? '部分图片未能嵌入，请核对预览。' : '仅导出预览中的静态内容。')}
          </p>
        </section>
        <section className="fl-poster" aria-label="长图预览" tabIndex={0}>
          <h3>
            长图预览
            <small role="status">{!failure && (ready ? dimensions : progressText)}</small>
          </h3>
          {failure && (
            <p role="alert">
              {failure}
              <button type="button" onClick={() => retry(n => n + 1)}>
                重试
              </button>
            </p>
          )}
          {preview && !failure && (
            <img
              alt={order.map(w => editionTitle(w.title, w.issue, w.branch)).join('、')}
              src={preview.url}
              width={preview.width}
              height={preview.height}
              draggable={false}
              onLoad={() => markLoaded(preview.url)}
              onError={() => {
                if (!preview.signal.aborted) fail('浏览器无法显示长图，请减少卡片后重试')
              }}
            />
          )}
        </section>
      </div>
    </div>
  )
}
