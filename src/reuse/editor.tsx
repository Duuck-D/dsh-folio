import * as React from 'react'
import { Icon } from '../client/icon.tsx'
import { exporting } from '../client/assets.ts'
import { useAutosave } from '../client/autosave.tsx'
import { fingerprint, type Candidate } from '../client/registry.ts'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { editionTitle, type MaterialProps, type ReuseRequest, type Template } from '../core/reuse.ts'
import type { Series } from '../core/series.ts'
import { Batch, AlsoCollect } from './batch.tsx'
import { collectIssues } from './collect.ts'
import { prepare, compose, check, renameRow, withReadings, draftValues, recoverValues } from './draft.ts'
import { Fields, Review, chartName } from './fields.tsx'
import { Preview, Difference, type PreviewHandle } from './preview.tsx'

export interface Start {
  card?: Candidate
  design?: ReuseRequest['design']
  template?: Template
  view?: boolean
  id: string
}
type Props = Omit<MaterialProps, 'frame' | 'apply' | 'prepareInsert'> & {
  start: Start
  next: (card: Candidate, view?: boolean) => void
  materials: (mode: 'template' | 'quote', frame: CardFrame) => void
}
const labels = { original: '上期原卡', preview: '本期预览', diff: '看差异' }
type Tab = keyof typeof labels

export function Editor({
  selection,
  sessionTitle,
  engine,
  catalog,
  call,
  access,
  close,
  signal,
  start,
  next,
  materials,
}: Props) {
  const { card, template, view, id, design } = start
  const context = { selection, sessionTitle, engine, call, catalog, access, close, signal }
  const [batch, toggleBatch] = React.useState(false)
  const [also, include] = React.useState(false)
  const [collected, finish] = React.useState(false)
  const [saved, done] = React.useState(view ? card : undefined)
  const [base] = React.useState(() => (view && card ? selection.previous(card) : card))
  const [frame] = React.useState<CardFrame>(() =>
    template
      ? { source: template.source, override: '', page: false, streaming: false }
      : design?.frame || card!.frame,
  )
  const [layout] = React.useState(() => prepare(engine, frame, !!template))
  const [source] = React.useState(() => (base && (view || design) ? prepare(engine, base.frame) : undefined))
  const [linked] = React.useState(() => (source && design ? withReadings(layout, source) : layout))
  const model = linked || layout
  const [original] = React.useState(() => {
    if (!base) return
    const old = source || model
    return { frame: { ...base.frame, source: old.root.outerHTML, page: false }, groups: old.groups }
  })
  const [groups, change] = React.useState(model.groups)
  const unavailable =
    !linked || (!groups.length && !view && !(model.slots.length && (template || card?.edition)))
  const [touched, visit] = React.useState(new Set<number>())
  const [which, choose] = React.useState(groups.length === 1 ? 0 : -1)
  const [priorIssue] = React.useState(
    () => card?.edition?.issue || model.issue || (card && selection.rootIssue(card)),
  )
  const first = template ? 1 : view ? priorIssue! : (priorIssue || 1) + 1
  const [issue, setIssue] = React.useState(first)
  const [prose, write] = React.useState(() => model.slots.map(slot => slot.original))
  const [reviewed, review] = React.useState(() => model.slots.map(() => false))
  const [tab, show] = React.useState<Tab>('preview')
  const [paste, stage] = React.useState<string>()
  const [busy, wait] = React.useState('')
  const [error, fail] = React.useState('')
  const [notice, report] = React.useState('')
  const task = React.useRef<AbortController>()
  const handle = React.useRef<PreviewHandle>()
  const noticeTimer = React.useRef<number>()
  const content = React.useMemo(
    () =>
      view || unavailable
        ? {
            source: model.root.outerHTML,
            summary: card?.edition?.summary || '',
            title: card?.title || '画页',
            unbound: false,
            groups,
          }
        : compose(model, groups, prose, issue),
    [view, model, groups, prose, issue, card, unavailable],
  )
  const current = React.useMemo(() => ({ ...frame, page: false, source: content.source }), [frame, content])
  const group = groups[which]
  const pending = reviewed.filter(x => !x).length
  const missing = groups.map((_, i) => i).filter(i => !touched.has(i))
  const unconfirmed = groups.length > 1 && missing.length > 0
  const invalid = groups.findIndex(group => check(group))
  const validIssue = Number.isSafeInteger(issue) && issue >= (template ? 1 : 2) && issue <= 999999999
  const loading = !!busy
  const incomplete =
    !unavailable &&
    (!!pending || invalid >= 0 || !validIssue || paste !== undefined || unconfirmed || content.unbound)
  const readonly = !!saved
  const previous = saved ? selection.previous(saved) : undefined
  const [identity] = React.useState(() =>
    fingerprint(
      JSON.stringify([
        template?.id,
        card?.edition?.id,
        card?.node,
        card?.time,
        card?.part,
        card?.frame.source,
        frame.source,
      ]),
    ),
  )
  const values = React.useMemo(() => draftValues(groups, prose, issue), [groups, prose, issue])
  const autosave = useAutosave(
    access,
    'next',
    readonly || unavailable ? '' : identity,
    values,
    !readonly &&
      !unavailable &&
      (groups !== model.groups || issue !== first || prose.some((v, i) => v !== model.slots[i].original)),
    signal,
    value => {
      const restored = recoverValues(model, first, !!priorIssue, value)
      if (!restored || paste !== undefined || loading) return false
      change(restored.groups)
      write(restored.prose)
      setIssue(restored.issue)
      review(model.slots.map(() => false))
      visit(new Set())
      fail('')
      return true
    },
  )
  React.useLayoutEffect(
    () => () => {
      task.current?.abort()
      clearTimeout(noticeTimer.current)
    },
    [],
  )
  function update(value: Series) {
    change(groups.map((old, i) => (which === i ? value : old)))
    visit(new Set(touched).add(which))
    review(reviewed.map(() => false))
    fail('')
  }
  function edit(i: number, value: string) {
    const slot = model.slots[i]
    if (slot.rowLabel) {
      change(groups.map((g, j) => (j === slot.index ? renameRow(g, slot.original, value) : g)))
      visit(new Set(touched).add(slot.index))
      choose(slot.index)
    }
    write(prose.map((old, j) => (j === i ? value : old)))
    review(reviewed.map((item, j) => j === i || (item && (!slot.rowLabel || !!model.slots[j].rowLabel))))
  }
  async function act(kind: 'save' | 'html' | 'png') {
    if (task.current || signal.aborted || (!readonly && incomplete)) return
    const job = (task.current = new AbortController())
    const canceled = () => job.signal.aborted || signal.aborted || !selection.navigation.isCurrent(access.scope)
    wait(kind)
    fail('')
    report('')
    try {
      if (kind === 'save') {
        if (saved || unavailable) return
        const record = await selection.library.save(
          access,
          {
            id,
            source: content.source,
            title: content.title,
            summary: content.summary,
            base,
            issue,
            template: template?.name,
            layout: frame,
          },
          job.signal,
        )
        if (!canceled()) {
          autosave.clear()
          done(record)
          show('preview')
          if (also) {
            try {
              await collectIssues(context, [record], job.signal)
              if (!canceled()) finish(true)
            } catch (e) {
              if (!canceled()) fail('本期已保存，未能入库。' + errorText(e))
            }
          }
        }
      } else {
        show('preview')
        const [api] = await Promise.all([
          exporting(),
          new Promise<void>(resolve => requestAnimationFrame(() => resolve())),
        ])
        const view = handle.current
        if (!view || canceled()) return
        await view.surface.settle()
        if (canceled()) return
        const label = editionTitle(content.title, unavailable ? undefined : issue, saved?.edition?.branch)
        const skipped = await api.save(view.host, kind, label, job.signal)
        if (canceled()) return
        report(skipped ? '已导出，部分资源未能嵌入' : '已导出 ' + kind.toUpperCase())
        clearTimeout(noticeTimer.current)
        noticeTimer.current = window.setTimeout(() => report(''), 2600)
      }
    } catch (e) {
      if (!canceled()) fail(errorText(e, kind === 'save' ? '保存失败，草稿仍在。' : '导出失败，请重试。'))
    } finally {
      task.current = undefined
      if (!canceled()) wait('')
    }
  }
  function compareLast() {
    if (!saved) return
    const previous = selection.previous(saved)
    if (!previous) return fail('上期原文未加载或已删除，当前快照仍可查看。')
    close()
    selection.pair(previous, saved)
  }
  function trace() {
    if (saved && selection.trace(saved)) close()
    else fail('来源未加载或原消息已变更，无法定位。')
  }
  if (batch && card)
    return (
      <Batch
        {...{ context, model, frame, identity }}
        first={issue}
        base={card}
        back={() => toggleBatch(false)}
        view={record => next(record, true)}
      />
    )
  const status = readonly ? '已保存' : unavailable ? '静态副本' : '草稿'
  const tools = (
    <div className="fr-output" role="group" aria-label="导出本期">
      {(['html', 'png'] as const).map(key => (
        <button
          key={key}
          type="button"
          data-reuse={key}
          disabled={loading || (!readonly && incomplete)}
          title={'导出本期 ' + key.toUpperCase()}
          onClick={() => void act(key)}
        >
          <Icon name={key} size={15} />
          {busy === key ? '导出中…' : key.toUpperCase()}
        </button>
      ))}
    </div>
  )
  return (
    <>
      <div className="fr-layout">
        <section className="fr-canvas" aria-label="卡片核对">
          <div className="fr-switch">
            <div role="group" aria-label="切换预览">
              {(Object.keys(labels) as Tab[]).map(name => (
                <button
                  type="button"
                  key={name}
                  data-reuse={name}
                  aria-pressed={tab === name}
                  disabled={
                    loading ||
                    (name !== 'preview' && (!original || unavailable)) ||
                    (name === 'diff' && !groups.length)
                  }
                  onClick={() => show(name)}
                >
                  {labels[name]}
                </button>
              ))}
            </div>
            <span aria-live="polite">{notice}</span>
          </div>
          <div className="fr-paper" hidden={tab !== 'original'}>
            {original && <Preview {...{ engine, call, catalog }} frame={original.frame} kind="original" />}
          </div>
          <div className="fr-paper" hidden={tab !== 'preview'}>
            <Preview {...{ engine, call, catalog, handle }} frame={current} kind="preview" />
          </div>
          {tab === 'diff' && (
            <div className="fr-paper">
              {!group && <p>先选择要查看的图表。</p>}
              {original?.groups[which] && group && (
                <Difference key={which} base={original.groups[which]} current={content.groups[which]} />
              )}
            </div>
          )}
        </section>
        <aside className="fr-sidebar">
          <div className="fr-pane">
            <div className="fr-edition">
              <div>
                <small>
                  {template
                    ? '来自模板 · ' + template.name
                    : readonly
                      ? '会话卡片'
                      : unavailable
                        ? '保留静态版式'
                        : validIssue
                          ? '基于第 ' + (issue - 1) + ' 期'
                          : '做下一期'}
                </small>
                <h2>
                  {unavailable ? content.title : '第 ' + (validIssue || readonly ? issue : '—') + ' 期'}{' '}
                  <span data-saved={readonly || undefined}>{status}</span>
                </h2>
              </div>
              {!readonly && !priorIssue && !unavailable && (
                <label>
                  {template ? '本期期号' : '上期期号'}
                  <input
                    type="number"
                    min="1"
                    max={template ? 999999999 : 999999998}
                    aria-label={template ? '本期期号' : '上期期号'}
                    disabled={loading}
                    value={(template ? issue : issue - 1) || ''}
                    onChange={e => {
                      setIssue(Number(e.currentTarget.value) + (template ? 0 : 1))
                      review(reviewed.map(() => false))
                    }}
                  />
                </label>
              )}
            </div>
            {design && <p className="fr-design">沿用版式 · {design.title}</p>}
            {!readonly && !unavailable && autosave.banner}
            {content.summary && (
              <p className="fr-summary" aria-live="polite">
                {content.summary}
              </p>
            )}
            {readonly && saved && (
              <div className="fr-saved">
                <p>
                  {saved.edition?.parentIssue
                    ? '基于第 ' + saved.edition.parentIssue + ' 期'
                    : '来自模板 · ' + (saved.edition?.template || '我的模板')}
                  {saved.edition?.branch ? ' · 分支 ' + saved.edition.branch : ''}
                </p>
                {saved.edition?.parentIssue && (
                  <button
                    type="button"
                    data-reuse="previous"
                    onClick={compareLast}
                    disabled={!previous || loading}
                  >
                    <Icon name="compare" />
                    对比上期
                  </button>
                )}
                {saved.edition?.origin && (
                  <button type="button" data-reuse="trace" onClick={trace} disabled={loading}>
                    <Icon name="locate" />
                    返回原文
                  </button>
                )}
                {saved.edition?.parentIssue && !previous && (
                  <p>上期原文未加载或已删除，仍可继续使用这张快照。</p>
                )}
              </div>
            )}
            {groups.length > 1 && (
              <label className="fr-select">
                图表
                <select
                  data-chart=""
                  value={which < 0 ? '' : which}
                  onChange={e => choose(Number(e.currentTarget.value))}
                  disabled={paste !== undefined || loading}
                >
                  <option disabled value="">
                    选择要{readonly ? '查看' : '编辑'}的图表
                  </option>
                  {groups.map((g, i) => (
                    <option key={i} value={i}>
                      {chartName(g, i)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {unavailable ? (
              <div className="fr-problem">
                {!linked
                  ? '所选期次的图表与这个版式不匹配。请改选项目、单位和时间坐标一致的期次。'
                  : '这张卡没有可编辑的原生条形图或趋势图。可用「引用此卡」请 Agent 保留设计并改写。'}
              </div>
            ) : (
              !readonly && (
                <fieldset disabled={loading}>
                  {group && (
                    <Fields
                      key={which}
                      group={group}
                      base={model.groups[which]}
                      template={!!template}
                      update={update}
                      paste={paste}
                      preview={stage}
                    />
                  )}
                  {unconfirmed && which >= 0 && (
                    <div className="fr-problem">
                      <p>未改动 · {missing.map(i => chartName(groups[i], i)).join('、')}</p>
                      <button
                        type="button"
                        data-reuse="confirm-charts"
                        onClick={() => visit(new Set(groups.map((_, i) => i)))}
                      >
                        确认保留这些图的读数
                      </button>
                    </div>
                  )}
                  {!!model.unresolved && (
                    <p className="fr-problem">{model.unresolved} 处绑定无法唯一匹配，已按普通文字处理。</p>
                  )}
                  {model.draft !== model.root && (
                    <p className="fr-problem">样式生成的文字无法跟随读数更新，已从本期移除。请核对预览。</p>
                  )}
                  {paste === undefined && (
                    <Review
                      {...{ model, prose, reviewed, edit }}
                      confirm={() => review(reviewed.map(() => true))}
                    />
                  )}
                </fieldset>
              )
            )}
            {!readonly && !unavailable && access.libraryId && (
              <AlsoCollect checked={also} set={include} disabled={loading} />
            )}
            {collected && (
              <p role="status" className="fr-design">
                本期已存入作品库
              </p>
            )}
            <div className="fr-links">
              {card && !readonly && !unavailable && groups.length > 0 && (
                <button
                  type="button"
                  data-reuse="batch"
                  disabled={loading || paste !== undefined || !validIssue}
                  onClick={() => toggleBatch(true)}
                >
                  <Icon name="stack" size={15} />
                  批量做下一期
                </button>
              )}
              {saved && (
                <button
                  type="button"
                  data-reuse="revise"
                  disabled={loading}
                  onClick={() => {
                    close()
                    selection.openReuse({ mode: 'revise', card: saved, scope: access.scope })
                  }}
                >
                  <Icon name="spark" size={15} />
                  局部创作
                </button>
              )}
              {saved && !collected && (
                <button
                  type="button"
                  data-reuse="collect"
                  disabled={loading}
                  onClick={() => {
                    close()
                    selection.openReuse({ mode: 'collect', card: saved, scope: access.scope })
                  }}
                >
                  <Icon name="folder" size={15} />
                  存入作品库
                </button>
              )}
              <button
                type="button"
                data-reuse="quote"
                disabled={loading}
                onClick={() => materials('quote', current)}
              >
                <Icon name="edit" size={15} />
                引用此卡
              </button>
              <button
                type="button"
                data-reuse="template"
                disabled={loading}
                onClick={() => materials('template', current)}
              >
                <Icon name="stack" size={15} />
                保存为模板
              </button>
            </div>
            <p className="fr-storage">
              {access.problem || '期次保存在当前 DSH 实例，按会话归档。可在「会话卡片」中删除。'}
            </p>
          </div>
        </aside>
      </div>
      <footer className="fr-foot">
        {tools}
        <div className="fr-status" role={error ? 'alert' : 'status'}>
          {error ||
            (!readonly &&
              !unavailable &&
              (!validIssue
                ? '请填写有效期号'
                : invalid >= 0
                  ? '图表 ' + (invalid + 1) + ' · ' + check(groups[invalid])
                  : content.unbound
                    ? '有字段无法计算，请核对标签和指标。'
                    : paste !== undefined
                      ? '请先核对导入数据'
                      : pending
                        ? pending + ' 处文字待核对'
                        : unconfirmed
                          ? '请核对未改动的图表'
                          : '原消息保持不变'))}
        </div>
        {saved ? (
          <button
            type="button"
            className="fr-primary"
            data-reuse="continue"
            disabled={loading}
            onClick={() => next(saved)}
          >
            继续做下一期
            <Icon name="next" />
          </button>
        ) : (
          !unavailable && (
            <button
              type="button"
              className="fr-primary"
              data-reuse="save"
              disabled={incomplete || !access.libraryId || !!access.problem || loading}
              onClick={() => void act('save')}
            >
              {busy === 'save' ? '保存中…' : template ? '保存为第 ' + issue + ' 期' : '存为新一期'}
            </button>
          )
        )}
      </footer>
    </>
  )
}
