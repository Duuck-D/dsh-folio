import * as React from 'react'
import { workVersion } from './store.ts'
import { Icon } from '../client/icon.tsx'
import { exporting } from '../client/assets.ts'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { editionTitle } from '../core/reuse.ts'
import { detachWork, existingWork, workTags, workLabel } from './model.ts'
import { Preview, type Mounted, type Viewer } from './preview.tsx'
import type { Selection } from '../client/selection.ts'
import { continueDesign, designParents, designSource } from './series.ts'
import type { Work } from './types.ts'

interface Props {
  original: Work
  selection: Selection
  scope: string
  close(): void
  extra?: React.ReactNode
  initial?: CardFrame
  latest?: Work
  viewer: Viewer
  current: string
  items: Work[]
  authorize: () => Promise<void>
  save: (work: Work, intent: AbortSignal, frame?: CardFrame) => Promise<void>
  remove: (work: Work, intent: AbortSignal) => Promise<void>
  locate: (work: Work) => boolean
  visit?: (signal: AbortSignal) => Promise<boolean>
  open: (work: Work) => void
  revise: (frame: CardFrame) => void
  trend?: () => void
  back: () => void
}

export function Detail({
  original,
  selection,
  scope,
  close,
  extra,
  initial,
  latest,
  items,
  viewer,
  current,
  authorize,
  save,
  remove,
  locate,
  visit,
  open,
  trend,
  revise,
  back,
}: Props) {
  const [frame, load] = React.useState(initial)
  const [title, name] = React.useState(original.title)
  const [category, categorize] = React.useState(original.category)
  const [tags, tag] = React.useState(original.tags.join('，'))
  const [source, label] = React.useState(original.sourceName)
  const [detached, unlink] = React.useState(false)
  const [confirm, ask] = React.useState(false)
  const [failure, fail] = React.useState('')
  const [message, notify] = React.useState('')
  const [error, problem] = React.useState('')
  const [busy, wait] = React.useState('')
  const [retry, again] = React.useState(0)
  const handle = React.useRef<Mounted>()
  const task = React.useRef<AbortController>()
  const creating = !!initial
  const changed = !creating && workVersion(latest) !== workVersion(original)
  const sameSession = original.origin?.scope === current
  const [parentId, selectParent] = React.useState('')
  const context = { selection, scope, work: original, items }
  const sourceOrigin = designSource(original, items)?.origin
  const designed = !!(original.designFrom || original.designOrigin)
  const parents = !creating && designed ? designParents(context) : []
  const usable = !!frame && /data-folio-(?:trend|bars)\s*=/i.test(frame.source)
  const canContinue = !creating && usable && sourceOrigin?.scope === current
  const parsed = workTags(tags)
  const dirty =
    detached ||
    title !== original.title ||
    category !== original.category ||
    tags !== original.tags.join('，') ||
    source !== original.sourceName
  const validity = !title.trim()
    ? '请填写作品名称。'
    : parsed.some(t => t.length > 24)
      ? '每个标签最多 24 个字符。'
      : parsed.length > 12
        ? '每张作品最多 12 个标签。'
        : ''
  const duplicate = React.useMemo(
    () => creating && !detached && existingWork(items, original),
    [creating, detached, items, original],
  )
  const choices = React.useMemo(
    () => Array.from(new Set(items.map(w => w.category).filter(Boolean))).slice(0, 100),
    [items],
  )
  // A stale view may otherwise outlive a navigation or download request.
  React.useLayoutEffect(() => () => task.current?.abort(), [changed])
  React.useEffect(() => {
    if (creating || changed) return
    let live = true
    fail('')
    viewer.read(original).then(
      value => {
        if (live) load(value)
      },
      err => {
        if (live) fail(errorText(err, '预览读取失败。'))
      },
    )
    return () => {
      live = false
    }
  }, [viewer.read, original, creating, changed, retry])

  async function run(action: 'save' | 'remove' | 'html' | 'png' | 'source' | 'visit' | 'next') {
    if (task.current || changed) return
    const job = (task.current = new AbortController())
    wait(action)
    problem('')
    notify('')
    try {
      if (action === 'save') {
        const work = {
          ...original,
          title: title.trim(),
          category: category.trim(),
          tags: parsed,
          sourceName: source.trim(),
        }
        await save(detached ? detachWork(work) : work, job.signal, initial)
      } else if (action === 'remove') await remove(original, job.signal)
      else {
        await authorize()
        if (job.signal.aborted) return
        if (action === 'next') {
          const verified = await viewer.read(original)
          if (job.signal.aborted) return
          if (!continueDesign({ ...context, close, frame: verified, parentId }))
            problem('来源未加载、已更改或无法唯一定位。请先在来源会话中加载原卡或期次。')
          return
        }
        if (action === 'visit') {
          if (!(await visit?.(job.signal)) && !job.signal.aborted)
            problem('暂时无法打开来源会话，已保留此副本。')
          return
        }
        if (action === 'source') {
          if (!locate(original)) problem('来源未加载、已更改或无法唯一定位。作品库中的副本仍可用。')
          return
        }
        const api = await exporting()
        const view = handle.current
        if (!view || job.signal.aborted) return
        await view.stable
        if (job.signal.aborted) return
        const skipped = await api.save(
          view.host,
          action,
          editionTitle(original.title, original.issue, original.branch),
          job.signal,
          () => viewer.verifyCopies([original], job.signal),
        )
        if (!job.signal.aborted)
          notify(skipped ? '已导出，部分资源未能嵌入。' : '已导出 ' + action.toUpperCase())
      }
    } catch (e) {
      if (!job.signal.aborted) problem(errorText(e, '操作失败，已保留当前内容。'))
    } finally {
      task.current = undefined
      if (!job.signal.aborted) wait('')
    }
  }
  if (changed)
    return (
      <section className="fl-paper fl-empty">
        <Icon name="refresh" size={30} />
        <p role="status">{latest ? '作品已在其他窗口或设备修改。' : '作品已从作品库删除。'}</p>
        <button type="button" onClick={() => (latest ? open(latest) : back())}>
          {latest ? '查看最新版本' : '返回作品库'}
        </button>
      </section>
    )
  return (
    <section className="fl-detail">
      <div className="fl-paper">
        {frame ? (
          <Preview {...viewer} frame={frame} handle={handle} />
        ) : (
          <div className="fl-empty" role="status">
            {failure || '正在读取作品…'}
            {failure && (
              <button type="button" onClick={() => again(retry + 1)}>
                重试
              </button>
            )}
          </div>
        )}
      </div>
      <div className="fl-inspector">
        <form
          onSubmit={e => {
            e.preventDefault()
            if (!changed && !busy && !duplicate && !validity && !confirm) void run('save')
          }}
        >
          <fieldset disabled={!!busy || changed || confirm}>
            <legend>{creating ? '保存独立副本' : '作品信息'}</legend>
            {workLabel(original) && <span className="fl-issue">{workLabel(original)}</span>}
            {creating && <p>仅存入这张卡片的静态版式、正文和读数。脚本、快捷回复、表单及外部资源不会保留。</p>}
            <label>
              作品名称
              <input
                data-library="name"
                required
                maxLength={80}
                value={title}
                onChange={e => name(e.currentTarget.value)}
              />
            </label>
            <label>
              分类
              <input
                data-library="edit-category"
                list="fl-categories"
                maxLength={24}
                placeholder="例如，周报"
                value={category}
                onChange={e => categorize(e.currentTarget.value)}
              />
            </label>
            <datalist id="fl-categories">
              {choices.map(c => (
                <option value={c} key={c} />
              ))}
            </datalist>
            <label>
              标签
              <input
                data-library="tags"
                maxLength={400}
                placeholder="用逗号分隔，例如，海岛，投递量"
                value={tags}
                onChange={e => tag(e.currentTarget.value)}
              />
            </label>
            {!!parsed.length && (
              <div className="fl-tags">
                {parsed.map(t => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            {original.origin ? (
              <>
                <div className="fl-from">
                  <strong>来源</strong>
                  <span>
                    {sameSession ? '当前会话' : '其他会话'} · {original.origin.edition ? '已存期次' : '原卡'}
                  </span>
                  {!creating && sameSession && !detached && (
                    <button
                      type="button"
                      className="fl-link"
                      data-library="trace"
                      onClick={() => void run('source')}
                    >
                      <Icon name="locate" size={14} />
                      {original.origin.edition ? '查看来源期次' : '回到原文'}
                    </button>
                  )}
                  {!creating && !sameSession && !detached && visit && (
                    <button
                      type="button"
                      className="fl-link"
                      data-library="visit"
                      onClick={() => void run('visit')}
                    >
                      <Icon name="locate" size={14} />
                      打开来源会话
                    </button>
                  )}
                </div>
                {!detached && (
                  <input
                    data-library="source-name"
                    aria-label="来源名称"
                    value={source}
                    maxLength={60}
                    placeholder="来源名称，可填写会话名"
                    onChange={e => label(e.currentTarget.value)}
                  />
                )}
                {!sameSession && !detached && <p>切回来源会话后，可在这里定位原卡或已存期次。</p>}
                <label className="fl-unlink">
                  <input
                    data-library="detach"
                    type="checkbox"
                    checked={detached}
                    onChange={e => unlink(e.currentTarget.checked)}
                  />
                  {creating ? '不保存来源关联' : '解除来源关联'}
                </label>
                {detached && (
                  <p className="fl-warning">保存后将移除来源名称和系列关系，此副本不再参与多期趋势。</p>
                )}
              </>
            ) : designed ? (
              <>
                <p>
                  {sourceOrigin
                    ? '已保留设计来源，可沿用此版式。设计版本不计入系列读数。'
                    : '这张作品与其他设计版本关联。'}
                </p>
                <label className="fl-unlink">
                  <input
                    type="checkbox"
                    data-library="detach"
                    checked={detached}
                    onChange={e => unlink(e.currentTarget.checked)}
                  />
                  解除设计关联
                </label>
                {detached && <p className="fl-warning">保存后将移除这份作品的设计来源和版本关联。</p>}
              </>
            ) : (
              <p>已解除来源关联</p>
            )}
          </fieldset>
          {creating ? (
            <p>
              <Icon name="shield" size={14} /> 保存在当前 DSH
              实例中，能使用作品库的人都可以查看、修改或删除作品。切换或退出账户不会移除作品。
            </p>
          ) : (
            <p>存入时间 · {new Date(original.created).toLocaleString('zh-CN', { hour12: false })}</p>
          )}
          {duplicate && (
            <p className="fl-warning">
              已在作品库中。
              <button type="button" className="fl-link" data-library="existing" onClick={() => open(duplicate)}>
                打开已有作品
              </button>
            </p>
          )}
          {validity && <p className="fl-error">{validity}</p>}
          {error && (
            <p role="alert" className="fl-error">
              {error}
            </p>
          )}
          {message && <p role="status">{message}</p>}
          {!confirm && (
            <button
              className="fl-main fl-submit"
              type="submit"
              data-library="save"
              disabled={!!(duplicate || changed || validity || busy)}
            >
              <Icon name="check" />
              {busy === 'save' ? '正在保存…' : creating ? '存入作品库' : '保存修改'}
            </button>
          )}
        </form>
        {!creating &&
          !confirm &&
          designed &&
          usable &&
          sourceOrigin &&
          (sourceOrigin.scope !== current ? (
            <p>在来源会话打开这张作品，可沿用版式做下一期。</p>
          ) : parents.length > 1 ? (
            <label>
              沿用此版式，选择数据来源
              <select
                style={{ width: '100%', marginTop: 6 }}
                data-library="parent"
                value={parentId}
                disabled={!!busy || dirty}
                onChange={e => selectParent(e.currentTarget.value)}
              >
                {parents.map(({ edition }, i) => (
                  <option key={i} value={i ? edition!.id : ''}>
                    {i
                      ? '第 ' +
                        edition!.issue +
                        ' 期 · ' +
                        (edition!.branch ? '分支 ' + edition!.branch : '主线')
                      : '改版时的原卡' + (original.issue ? ' · 第 ' + original.issue + ' 期' : '')}
                  </option>
                ))}
              </select>
            </label>
          ) : null)}
        {!creating &&
          !changed &&
          (confirm ? (
            <div role="alert" className="fl-confirm">
              <strong>从作品库删除《{original.title}》？</strong>
              <p>将永久删除此副本。原消息、已存期次、模板和其他作品会保留。</p>
              <button type="button" disabled={!!busy} data-library="cancel-delete" onClick={() => ask(false)}>
                取消
              </button>
              <button
                type="button"
                disabled={!!busy}
                className="fl-danger"
                data-library="confirm-delete"
                onClick={() => void run('remove')}
              >
                确认删除
              </button>
            </div>
          ) : (
            <div className="fl-tools">
              <button
                type="button"
                data-library="revise"
                disabled={!!busy || !frame || dirty}
                title={dirty ? '请先保存作品信息' : '修改选中区域并另存新版'}
                onClick={() => frame && revise(frame)}
              >
                <Icon name="spark" />
                局部创作
              </button>
              {canContinue && (
                <button
                  type="button"
                  data-library="next"
                  disabled={!!busy || dirty}
                  title={dirty ? '请先保存作品信息' : '使用此版式和所选期次的读数'}
                  onClick={() => void run('next')}
                >
                  <Icon name="plus" />
                  {designed ? '沿用版式续作' : '做下一期'}
                </button>
              )}
              {!!trend && (
                <button type="button" data-library="trend" disabled={!!busy} onClick={trend}>
                  <Icon name="trend" />
                  多期趋势
                </button>
              )}
              {(['html', 'png'] as const).map(k => (
                <button
                  type="button"
                  key={k}
                  data-library={k}
                  disabled={!frame || !!busy}
                  onClick={() => void run(k)}
                >
                  <Icon name={k} />
                  {k.toUpperCase()}
                </button>
              ))}
              <button
                type="button"
                data-library="delete"
                className="fl-danger"
                disabled={!!busy}
                onClick={() => ask(true)}
              >
                <Icon name="trash" />
                删除
              </button>
            </div>
          ))}
        {!creating && !changed && !confirm && !busy && !dirty && extra && (
          <div className="fl-tools">{extra}</div>
        )}
      </div>
    </section>
  )
}
