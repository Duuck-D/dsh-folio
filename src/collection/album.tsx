import * as React from 'react'
import { workVersion } from './store.ts'
import { exporting } from '../client/assets.ts'
import { Icon } from '../client/icon.tsx'
import { errorText } from '../core/model.ts'
import { editionTitle } from '../core/reuse.ts'
import { download, nameFor } from '../core/tasks.ts'
import { albumCards, albumHtml, inks, type Book } from '../export/album.ts'
import { albumPdf } from '../export/album-pdf.ts'
import { movePosterCard } from './layout.ts'
import type { ToolProps, Work } from './types.ts'
import css from './album.css'

type Props = ToolProps & { latest: Work[]; refresh(): Promise<void>; onOrder(ids: string[]): void }
type Preview = { blob: Blob; url: string; book: Book }
type Kind = 'html' | 'pdf'

const labelFor = (w: Work) => editionTitle(w.title, w.issue, w.branch)

export function Album({
  items: initial,
  latest,
  refresh,
  engine,
  read: readWork,
  verifyCopies,
  catalog,
  authorize,
  onOrder,
  signal,
  back,
}: Props) {
  // Keep the reviewed versions and the user's edits separate. A library
  // refresh cannot replace a chapter or discard a custom heading.
  const [items, accept] = React.useState(initial)
  const [ids, reorder] = React.useState(() => initial.map(w => w.id))
  const order = React.useMemo(() => ids.map(id => items.find(w => w.id === id)!), [ids, items])
  const [labels, rename] = React.useState(() => new Map<string, string>())
  const current = React.useMemo(() => new Map(latest.map(w => [w.id, w])), [latest])
  const changes = order
    .map((work, index) => ({ work, index, next: current.get(work.id) }))
    .filter(({ work, next }) => workVersion(next) !== workVersion(work))
  const stale = changes.length > 0
  const missing = changes.some(change => !change.next)
  const [name, title] = React.useState('我的作品集')
  const [note, subtitle] = React.useState('')
  const [ink, theme] = React.useState(inks[0])
  const [cover, front] = React.useState(true)
  const [contents, directory] = React.useState(true)
  const [numbers, paginate] = React.useState(true)
  const [expanded, expand] = React.useState(false)
  // Reset the frame even if a reader has followed internal links since the
  // same chapter was last picked in the editor.
  const [{ target, jump }, turn] = React.useReducer(
    (from: { target: number; jump: number }, target: number) => ({ target, jump: from.jump + 1 }),
    { target: 0, jump: 0 },
  )
  const [cards, setCards] = React.useState<Awaited<ReturnType<typeof albumCards>>>()
  const [preview, show] = React.useState<Preview>()
  const [attempt, retry] = React.useState(0)
  const [error, fail] = React.useState('')
  const [busy, wait] = React.useState<Kind>()
  const [notice, report] = React.useState('')
  const [problem, warn] = React.useState('')
  const task = React.useRef<AbortController>()
  const list = React.useRef<HTMLOListElement>(null)
  const focus = React.useRef<{ index: number; button: 'up' | 'down' }>()
  const book = React.useMemo<Book>(
    () => ({
      title: name.trim() || '我的作品集',
      subtitle: note.trim(),
      ink,
      cover,
      contents,
      numbers,
      expanded,
      chapters: order.map(work => ({ work, label: labels.get(work.id)?.trim() || labelFor(work) })),
    }),
    [name, note, ink, cover, contents, numbers, expanded, order, labels],
  )
  const offset = Number(cover) + Number(contents)
  const count = order.length + offset

  // Missing a cross-window notification must not leave the only recovery
  // path behind a trip to the gallery, which would discard the arrangement.
  const read = React.useCallback(
    async (work: Work) => {
      try {
        return await readWork(work)
      } catch (e) {
        if (!signal.aborted) void refresh()
        throw e
      }
    },
    [readWork, refresh, signal],
  )

  React.useLayoutEffect(() => {
    setCards(undefined)
    fail('')
    if (stale) {
      task.current?.abort()
      task.current = undefined
      wait(undefined)
      return
    }
    const job = new AbortController()
    const active = AbortSignal.any([job.signal, signal])
    albumCards({ items, engine, catalog, read, signal: active }, expanded).then(
      result => {
        if (!active.aborted) setCards(result)
      },
      e => {
        if (!active.aborted) fail(errorText(e, '暂时无法读取作品。'))
      },
    )
    return () => job.abort()
  }, [items, engine, read, catalog, signal, expanded, attempt, stale])

  // The preview and the downloaded HTML are the same Blob, including the
  // offline navigation. Reordering changes only the wrapper, not the cards.
  React.useLayoutEffect(() => {
    report('')
    warn('')
    show(undefined)
    if (!cards || signal.aborted) return
    let url = ''
    const timer = setTimeout(() => {
      if (signal.aborted) return
      try {
        const blob = albumHtml(book, cards)
        url = URL.createObjectURL(blob)
        show({ book, blob, url })
      } catch (e) {
        fail(errorText(e, '无法生成作品集，请重试。'))
      }
    }, 130)
    return () => {
      clearTimeout(timer)
      if (url) URL.revokeObjectURL(url)
    }
  }, [book, cards, signal])

  function move(index: number, delta: -1 | 1) {
    if (task.current || stale) return
    const next = movePosterCard(ids, index, delta)
    if (ids === next) return
    focus.current = { index: index + delta, button: delta === 1 ? 'down' : 'up' }
    reorder(next)
    onOrder(next)
    turn(offset + index + delta)
  }

  React.useLayoutEffect(() => {
    const current = focus.current
    if (!current) return
    const row = list.current?.children[current.index]
    const action = row?.querySelector<HTMLButtonElement>('[data-album="' + current.button + '"]:enabled')
    const fallback = row?.querySelector<HTMLButtonElement>('[data-album=pick]')
    ;(action || fallback)?.focus()
    focus.current = undefined
  }, [order])

  React.useLayoutEffect(() => () => task.current?.abort(), [])
  async function save(kind: Kind) {
    if (stale || task.current || !preview || preview.book !== book || signal.aborted) return
    const job = (task.current = new AbortController())
    const active = AbortSignal.any([signal, job.signal])
    wait(kind)
    warn('')
    report('正在核对作品…')
    try {
      await authorize()
      active.throwIfAborted()
      let blob = preview.blob
      let skipped = !!cards?.skipped
      if (kind === 'pdf') {
        const api = await exporting()
        const pictures = await api.posterCards(
          { items: order, read, engine, catalog, signal: active },
          expanded,
          n => {
            if (!active.aborted) report('正在绘制 ' + n + ' / ' + order.length)
          },
          'pdf',
        )
        active.throwIfAborted()
        report('正在生成 PDF…')
        blob = await albumPdf(book, pictures, active)
        skipped = [...pictures.values()].some(p => p.skipped)
      }
      // A concurrent update can arrive while rasterizing, even on browsers
      // without BroadcastChannel. Verify membership again before download.
      active.throwIfAborted()
      await authorize()
      active.throwIfAborted()
      await verifyCopies(items, active)
      active.throwIfAborted()
      download(blob, nameFor(book.title) + '.' + kind)
      report(
        skipped
          ? '已导出，部分资源未能呈现，请核对文件。'
          : '已导出整本 ' + kind.toUpperCase() + ' · ' + count + ' 页',
      )
    } catch (e) {
      if (active.aborted) return
      report('')
      warn(errorText(e, '导出失败，请重试。'))
    } finally {
      if (task.current === job) {
        task.current = undefined
        if (!active.aborted) wait(undefined)
      }
    }
  }

  function cancel() {
    task.current?.abort()
    task.current = undefined
    report('已取消导出。')
    wait(undefined)
  }

  return (
    <div className="fl-album">
      <style>{css}</style>
      <div className="fa-grid">
        <section className="fa-config" aria-label="作品集设置">
          <h3>装帧</h3>
          <label className="fa-line">
            作品集名称
            <input
              data-album="title"
              value={name}
              maxLength={48}
              placeholder="我的作品集"
              disabled={!!busy}
              onChange={e => {
                title(e.target.value)
                turn(0)
              }}
            />
          </label>
          {cover && (
            <label className="fa-line">
              封面副标题
              <input
                data-album="subtitle"
                value={note}
                maxLength={72}
                disabled={!!busy}
                placeholder="可填作者、日期或一句话"
                onChange={e => {
                  subtitle(e.target.value)
                  turn(0)
                }}
              />
            </label>
          )}
          <div className="fa-palette" role="group" aria-label="主题色">
            {inks.map(color => (
              <button
                key={color.name}
                type="button"
                aria-pressed={ink === color}
                disabled={!!busy}
                onClick={() => {
                  theme(color)
                  turn(0)
                }}
              >
                <i
                  style={{
                    background: 'linear-gradient(135deg,' + color.light + ' 50%,' + color.dark + ' 50%)',
                  }}
                />
                {color.name}
              </button>
            ))}
          </div>
          <div className="fa-switches">
            <label>
              <input
                type="checkbox"
                data-album="cover"
                disabled={!!busy}
                checked={cover}
                onChange={e => {
                  front(e.target.checked)
                  turn(0)
                }}
              />
              封面
            </label>
            <label>
              <input
                type="checkbox"
                data-album="contents"
                disabled={!!busy}
                checked={contents}
                onChange={e => {
                  directory(e.target.checked)
                  turn(Number(cover))
                }}
              />
              目录
            </label>
            <label>
              <input
                type="checkbox"
                data-album="numbers"
                disabled={!!busy}
                checked={numbers}
                onChange={e => paginate(e.target.checked)}
              />
              页码
            </label>
            <label>
              <input
                type="checkbox"
                data-album="expanded"
                disabled={!!busy}
                checked={expanded}
                onChange={e => {
                  expand(e.target.checked)
                  turn(Math.max(offset, target))
                }}
              />
              展开折叠内容
            </label>
          </div>
          <h3>
            章节与顺序<small>每张作品一章</small>
          </h3>
          <ol ref={list}>
            {order.map((work, i) => (
              <li
                key={work.id}
                data-work={work.id}
                onKeyDown={e => {
                  if (
                    busy ||
                    e.nativeEvent.isComposing ||
                    !e.altKey ||
                    !['ArrowUp', 'ArrowDown'].includes(e.key)
                  )
                    return
                  e.preventDefault()
                  move(i, e.key === 'ArrowDown' ? 1 : -1)
                }}
              >
                <button
                  type="button"
                  data-album="pick"
                  disabled={stale}
                  title="预览本章"
                  aria-label={'预览第 ' + (i + 1) + ' 章'}
                  onClick={() => turn(i + offset)}
                >
                  {i + 1}
                </button>
                <input
                  data-album="chapter"
                  aria-label={'第 ' + (i + 1) + ' 章名称'}
                  value={labels.get(work.id) ?? labelFor(work)}
                  title={labelFor(work)}
                  placeholder={labelFor(work)}
                  maxLength={100}
                  disabled={!!busy}
                  onChange={e => {
                    rename(new Map(labels).set(work.id, e.target.value))
                    turn(i + offset)
                  }}
                />
                {([-1, 1] as const).map(delta => (
                  <button
                    key={delta}
                    type="button"
                    data-album={delta === 1 ? 'down' : 'up'}
                    aria-label={(delta === 1 ? '下移' : '上移') + '第 ' + (i + 1) + ' 章'}
                    title={delta === 1 ? '下移 (Alt+↓)' : '上移 (Alt+↑)'}
                    disabled={!!busy || stale || !order[i + delta]}
                    onClick={() => move(i, delta)}
                  >
                    <Icon name="down" />
                  </button>
                ))}
              </li>
            ))}
          </ol>
          <small>点击序号预览。章节名称只用于本次导出。</small>
        </section>
        <section className="fa-preview" aria-label="作品集预览">
          <h3>
            离线预览<small>共 {count} 页</small>
            {cover && !stale && (
              <button type="button" className="fl-link" onClick={() => turn(0)}>
                封面
              </button>
            )}
            {contents && !stale && (
              <button type="button" className="fl-link" onClick={() => turn(Number(cover))}>
                目录
              </button>
            )}
          </h3>
          {stale ? (
            <div className="fl-empty" role="alert" data-album="changes">
              <strong>所选作品有变化，已暂停导出</strong>
              {changes.map(({ work, index, next }) => (
                <p key={work.id}>
                  第 {index + 1} 章《{labelFor(work)}》
                  {!next
                    ? '已删除或暂时不可用'
                    : labelFor(next) === labelFor(work)
                      ? '已更新'
                      : '已更名为《' + labelFor(next) + '》'}
                </p>
              ))}
              {missing ? (
                <>
                  <p>缺少章节，无法导出整本。返回作品库后，本次装帧和章名将清空。</p>
                  <button type="button" onClick={back}>
                    返回作品库重选
                  </button>
                </>
              ) : (
                <>
                  <p>保留装帧、顺序和自定章名，默认章名随作品更新。</p>
                  <button
                    type="button"
                    data-album="accept"
                    onClick={() => {
                      accept(items.map(work => current.get(work.id)!))
                      turn(offset + changes[0].index)
                    }}
                  >
                    使用新版并预览
                  </button>
                </>
              )}
            </div>
          ) : error ? (
            <div className="fl-empty" role="alert">
              {error}
              <button type="button" data-album="retry" onClick={() => retry(n => n + 1)}>
                重试
              </button>
            </div>
          ) : preview ? (
            <iframe
              sandbox=""
              referrerPolicy="no-referrer"
              title="作品集离线预览"
              data-album="preview"
              key={jump}
              src={preview.url + '#p' + (target + 1)}
            />
          ) : (
            <div className="fl-empty" role="status">
              正在排版…
            </div>
          )}
        </section>
        <footer className="fa-export">
          {problem ? (
            <p role="alert">{problem}</p>
          ) : (
            <p role="status">
              {notice ||
                (cards?.skipped
                  ? '部分资源未能呈现，请核对预览。'
                  : 'HTML 可翻页和展开正文。PDF 为静态图像，按设置展开。')}
            </p>
          )}
          {busy ? (
            <button type="button" data-album="cancel" onClick={cancel}>
              取消导出
            </button>
          ) : (
            (['html', 'pdf'] as const).map(kind => (
              <button
                type="button"
                key={kind}
                disabled={stale || !preview || !!error}
                className={kind === 'html' ? 'fl-main' : ''}
                data-album={kind}
                onClick={() => void save(kind)}
              >
                <Icon name="export" />
                {kind === 'html' ? '离线 HTML' : '多页 PDF'}
              </button>
            ))
          )}
        </footer>
      </div>
    </div>
  )
}
