import * as React from 'react'
import { mountPreview } from '../client/preview.ts'
import { Icon } from '../client/icon.tsx'
import { newId } from '../client/library.ts'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { sameTemplate, type MaterialProps, type Template } from '../core/reuse.ts'
import { download, nameFor } from '../core/tasks.ts'
import { artworkDefault, templateSource } from './template.ts'
import css from './templates.css'

type View = Pick<MaterialProps, 'engine' | 'catalog' | 'call'>

export function ArtworkChoice({
  checked,
  disabled,
  choose,
  quote,
}: {
  checked: boolean
  disabled: boolean
  choose: (value: boolean) => void
  quote?: boolean
}) {
  return (
    <label className="fm-check fm-art">
      <input
        type="checkbox"
        data-template={quote ? undefined : 'artwork'}
        data-quote={quote ? 'artwork' : undefined}
        checked={checked}
        disabled={disabled}
        onChange={e => choose(e.currentTarget.checked)}
      />
      <span>
        保留插画和自定义样式
        <small>手绘图形和样式可能包含旧比例或走势，改数时不会自动更新。取消勾选可移除。</small>
      </span>
    </label>
  )
}

function Sample({ engine, catalog, call, source, small }: View & { source: string; small?: boolean }) {
  const host = React.useRef<HTMLDivElement>(null)
  const [problem, fail] = React.useState('')
  React.useLayoutEffect(() => {
    const el = host.current!
    // Even a thumbnail is rendered from the stripped template, never a screenshot
    // of the original. Keep its surface dormant until the list scrolls into view.
    let surface: ReturnType<typeof engine.mount> | undefined
    function draw() {
      if (surface) return
      surface = mountPreview(engine, el, call, fail)
      surface.update({ source, catalog, page: false, streaming: false, override: '' })
    }
    fail('')
    let timer = 0
    let disposed = false
    const observer =
      small &&
      window.IntersectionObserver &&
      new IntersectionObserver(entries => {
        if (disposed) return
        clearTimeout(timer)
        if (entries.at(-1)?.isIntersecting) draw()
        else if (surface)
          timer = window.setTimeout(() => {
            surface?.destroy()
            surface = undefined
          }, 900)
      })
    el.inert = !!small
    // The outer thumbnail has a fixed height even after its child is recycled.
    if (observer) observer.observe(el.parentElement!)
    else draw()
    return () => {
      disposed = true
      clearTimeout(timer)
      if (observer) observer.disconnect()
      surface?.destroy()
    }
  }, [engine, catalog, call, source, small])
  return (
    <div
      className={small ? 'fm-mini' : 'fm-sample'}
      aria-hidden={small}
      aria-label={small ? undefined : '模板预览'}
    >
      <div ref={host} data-template={small ? 'thumbnail' : 'preview'} />
      {problem && !small && <p role="alert">{problem}</p>}
    </div>
  )
}

function SaveTemplate(props: MaterialProps & { frame: CardFrame; back?: () => void }) {
  const { access, frame, engine, catalog, selection, signal, close, back } = props
  const [name, setName] = React.useState('')
  const [category, setCategory] = React.useState('')
  const [names, keep] = React.useState(false)
  const [graphics, choose] = React.useState<boolean>()
  const [busy, wait] = React.useState(false)
  const [error, fail] = React.useState('')
  const [id] = React.useState(newId)
  const [saved, done] = React.useState(false)
  const source = React.useMemo(() => {
    let artwork = graphics
    try {
      const root = engine.staticCard(frame.source, frame.page, true)
      artwork ??= artworkDefault(root)
      const html = templateSource(root, engine, catalog, {
        override: frame.override,
        keepNames: names,
        artwork,
      })
      return { html, artwork, error: '' }
    } catch (e) {
      return { html: '', artwork, error: errorText(e, '无法提取模板') }
    }
  }, [frame, engine, catalog, names, graphics])
  const groups = React.useMemo(
    () => (source.html ? engine.describeCard(source.html, false).charts : []),
    [engine, source],
  )
  const disabled = busy || saved || !access.libraryId || !!source.error
  async function save() {
    if (disabled || !name.trim() || signal.aborted) return
    wait(true)
    fail('')
    try {
      await selection.library.saveTemplate(
        access,
        {
          id,
          name: name.trim(),
          category: category.trim() || '未分类',
          source: source.html,
          created: Date.now(),
        },
        signal,
      )
      if (!signal.aborted) done(true)
    } catch (e) {
      if (!signal.aborted) fail(errorText(e, '保存失败，可下载模板文件'))
    } finally {
      if (!signal.aborted) wait(false)
    }
  }
  function exportFile() {
    const file = new Blob(['<!doctype html><meta charset="utf-8">', source.html], {
      type: 'text/html;charset=utf-8',
    })
    download(file, nameFor(name, '画页模板') + '.html')
  }
  return (
    <div className="fm-body fm-builder">
      <div className="fm-stage">
        {source.html ? <Sample {...props} source={source.html} /> : <p role="alert">{source.error}</p>}
      </div>
      <div className="fm-side">
        <div className="fm-cover">
          {source.html && <Sample {...props} source={source.html} small />}
          <div>
            <h3>保存为模板</h3>
            <small>缩略图与预览使用同一份空白版式</small>
          </div>
        </div>
        <p>保留版式结构、折叠区和有效绑定。画页图表读数、原正文和表单值已清空。</p>
        {source.artwork !== undefined && (
          <ArtworkChoice checked={source.artwork} disabled={saved || busy} choose={choose} />
        )}
        <label className="fm-field">
          模板名称
          <input
            data-template="name"
            maxLength={48}
            value={name}
            placeholder="例如，海岛周报"
            disabled={saved || busy}
            onChange={e => setName(e.currentTarget.value)}
          />
        </label>
        <label className="fm-field">
          分类
          <input
            data-template="category"
            maxLength={24}
            value={category}
            placeholder="未分类"
            disabled={saved || busy}
            onChange={e => setCategory(e.currentTarget.value)}
          />
        </label>
        {!!groups.length && (
          <>
            <label className="fm-check">
              <input
                type="checkbox"
                data-template="names"
                checked={names}
                disabled={saved || busy}
                onChange={e => keep(e.currentTarget.checked)}
              />{' '}
              保留原指标、单位、项目名和时间坐标
            </label>
            <small>
              {names ? '请核对这些字段中是否含有个人信息、日期或读数。' : '套用时可以重新填写每张图的字段。'}
            </small>
            <ul className="fm-charts">
              {groups.map((g, i) => (
                <li key={i}>
                  <Icon name={g.kind} size={15} />
                  {g.metric} {g.unit ? '（' + g.unit + '）' : ''} · {g.rows.length} 项
                </li>
              ))}
            </ul>
          </>
        )}
        {source.html && (
          <details className="fm-inspect">
            <summary>查看将保存的内容</summary>
            <pre>{source.html}</pre>
          </details>
        )}
        <p className="fm-privacy">保存在当前 DSH 实例，所有能访问此实例的人均可跨会话套用、管理和删除。</p>
        {(error || access.problem) && <p role="alert">{error || access.problem}</p>}
        {saved && <p role="status">已保存到「我的模板」</p>}
        <div className="fm-actions">
          {saved ? (
            <button type="button" className="fm-primary" data-template="done" onClick={back || close}>
              完成
            </button>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={back || close}>
                取消
              </button>
              {!!source.html && (
                <button type="button" data-template="download" disabled={busy} onClick={exportFile}>
                  下载模板
                </button>
              )}
              <button
                type="button"
                className="fm-primary"
                data-template="save"
                disabled={disabled || !name.trim()}
                onClick={() => void save()}
              >
                {busy ? '保存中…' : '保存模板'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Shelf(props: MaterialProps) {
  const { selection, engine, catalog, apply, signal } = props
  const { library, registry } = selection
  const revision = React.useSyncExternalStore(registry.subscribe, registry.get)
  const live = library.status(props.access.scope)
  const access = !props.access.libraryId && live?.libraryId ? live : props.access
  const [preview, keepPreview] = React.useState<Template>()
  const [card, choose] = React.useState<CardFrame>()
  const [filter, setFilter] = React.useState('')
  const [selected, select] = React.useState('')
  const [removing, remove] = React.useState<Template>()
  const [busy, wait] = React.useState(false)
  const [error, fail] = React.useState('')
  const [picker, show] = React.useState(false)
  const cards = React.useMemo(
    () =>
      picker
        ? registry
            .entries(access.scope)
            .reverse()
            .map(({ card }, i) => {
              const label =
                card.title || engine.describeCard(card.frame.source, card.frame.page).title || '未命名卡片'
              return { frame: card.frame, label: i + 1 + ' · ' + label }
            })
        : [],
    [picker, registry, revision, access, engine],
  )
  const problem = live?.problem
  React.useEffect(() => {
    if (!problem) keepPreview(undefined)
  }, [problem])
  // Only the preview the user just tried to apply may survive a transient
  // outage. Applying it still requires a fresh read and an exact match.
  const records = problem && preview && !live.blocked ? [preview] : library.templates(access)
  const templates = React.useMemo(() => {
    // Rebuild previews from an inert tree, including templates restored by another device.
    return records.map(t => {
      try {
        return {
          ...t,
          original: t,
          source: templateSource(engine.staticCard(t.source, false, true), engine, catalog, {
            keepNames: true,
          }),
        }
      } catch {
        return { ...t, original: t, source: '' }
      }
    })
  }, [records, engine, catalog])
  const categories = Array.from(new Set(templates.map(t => t.category)))
  const choices =
    filter && categories.includes(filter) ? templates.filter(t => t.category === filter) : templates
  const current = choices.find(t => t.id === selected) || choices[0]
  function pick(id: string) {
    select(id)
    keepPreview(undefined)
    remove(undefined)
    fail('')
  }
  // Compare the record the user saw, not its sanitized thumbnail markup.
  async function run({ original, ...t }: (typeof templates)[number], deleting: boolean) {
    if (busy || signal.aborted) return
    wait(true)
    fail('')
    try {
      if (deleting) {
        await library.removeTemplate(access, original, signal)
        if (signal.aborted) return
        pick('')
      } else {
        keepPreview(original)
        const live = await library.access(access.scope)
        if (signal.aborted) return
        if (!access.libraryId || live.blocked || (live.libraryId && live.libraryId !== access.libraryId)) {
          selection.resetAccess()
          return
        }
        if (!live.libraryId || live.problem) throw Error('暂时无法读取 DSH 模板，请稍后重试。')
        if (!library.templates(live).some(item => sameTemplate(item, original)))
          throw Error('模板已删除或更改，请重新选择。')
        apply(t)
      }
    } catch (e) {
      if (!signal.aborted) {
        remove(undefined)
        fail(errorText(e))
      }
    } finally {
      if (!signal.aborted) wait(false)
    }
  }
  if (card)
    return (
      <SaveTemplate
        {...props}
        access={access}
        frame={card}
        back={() => {
          choose(undefined)
          setFilter('')
          pick('')
        }}
      />
    )
  return (
    <div className="fm-body fm-library">
      <div className="fm-side">
        <button
          type="button"
          data-template="new"
          className="fm-primary"
          aria-expanded={picker}
          disabled={busy}
          onClick={() => show(!picker)}
        >
          <Icon name="plus" /> 保存为模板
        </button>
        {picker && (
          <div className="fm-picker">
            {cards.length ? (
              <label className="fm-field">
                从本会话选一张原卡
                <select
                  aria-label="选择模板原卡"
                  value=""
                  onChange={e => {
                    choose(cards[Number(e.currentTarget.value)].frame)
                    show(false)
                  }}
                >
                  <option value="" disabled>
                    选择卡片
                  </option>
                  {cards.map(({ label }, i) => (
                    <option value={i} key={i}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p>本会话还没有已完成的原卡。</p>
            )}
          </div>
        )}
        {categories.length > 1 && (
          <select
            data-template="filter"
            aria-label="筛选模板分类"
            value={filter}
            disabled={busy}
            onChange={e => {
              setFilter(e.currentTarget.value)
              pick('')
            }}
          >
            <option value="">全部分类</option>
            {categories.map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
        <div className="fm-list" aria-label="我的模板">
          {choices.map(t => (
            <button
              type="button"
              data-template="item"
              key={t.id}
              disabled={busy}
              aria-pressed={current === t}
              onClick={() => pick(t.id)}
            >
              {t.source && <Sample {...props} source={t.source} small />}
              <span>
                <strong>{t.name}</strong>
                <small>{t.category}</small>
              </span>
            </button>
          ))}
        </div>
        <small>模板保存在 DSH，同一实例的各会话共享。</small>
      </div>
      <div className="fm-preview">
        {current ? (
          <>
            <div className="fm-title">
              <h3>{current.name}</h3>
              <span>{current.category}</span>
            </div>
            <div className="fm-stage">
              {current.source ? (
                <Sample {...props} source={current.source} />
              ) : (
                <p role="alert">模板格式不受支持</p>
              )}
            </div>
            {removing && sameTemplate(removing, current.original) ? (
              <div className="fm-actions">
                <p>确定删除此模板？已存期次会保留。</p>
                <button type="button" disabled={busy} onClick={() => remove(undefined)}>
                  取消
                </button>
                <button
                  type="button"
                  className="fm-delete"
                  data-template="confirm"
                  disabled={busy}
                  onClick={() => void run(current, true)}
                >
                  确认删除
                </button>
              </div>
            ) : (
              <div className="fm-actions">
                <button
                  type="button"
                  data-template="delete"
                  disabled={busy}
                  onClick={() => remove(current.original)}
                >
                  <Icon name="trash" size={15} /> 删除模板
                </button>
                <button
                  type="button"
                  className="fm-primary"
                  data-template="apply"
                  disabled={busy || !current.source}
                  onClick={() => void run(current, false)}
                >
                  套用模板
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="fm-empty">
            <Icon name="stack" size={30} />
            <h3>还没有卡片模板</h3>
            <p>从「保存为模板」选择一张原卡，核对版式后保存。</p>
          </div>
        )}
        {(error || problem) && <p role="alert">{error || problem}</p>}
        {problem && !current && (
          <button
            data-template="retry"
            type="button"
            disabled={busy}
            onClick={() => {
              fail('')
              void library.access(access.scope)
            }}
          >
            重试
          </button>
        )}
      </div>
    </div>
  )
}

export function Templates(props: MaterialProps) {
  if (props.access.blocked) return null
  return (
    <div className="fm-materials">
      <style>{css}</style>
      {props.frame ? <SaveTemplate {...props} frame={props.frame} /> : <Shelf {...props} />}
    </div>
  )
}
