import * as React from 'react'
import { useAutosave } from '../client/autosave.tsx'
import { newId } from '../client/library.ts'
import type { Candidate } from '../client/registry.ts'
import type { CollectionProps } from '../collection/snapshot.ts'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { maxSize } from '../core/tabular.ts'
import { periodText } from '../core/messages.ts'
import { collectIssues } from './collect.ts'
import { compose, type DraftSource } from './draft.ts'
import { chartName, Review } from './fields.tsx'
import { parsePeriods } from './periods.ts'
import { Preview } from './preview.tsx'

type Context = Omit<CollectionProps, 'request'>
type Options = {
  context: Context
  base: Candidate
  first: number
  frame: CardFrame
  identity: string
  model: DraftSource
  back(): void
  view(card: Candidate): void
}
type Period = ReturnType<typeof parsePeriods>[number] & {
  id: string
  prose: string[]
  reviewed: boolean[]
}

export function AlsoCollect({
  checked,
  set,
  disabled,
}: {
  checked: boolean
  set(value: boolean): void
  disabled?: boolean
}) {
  return (
    <label className="fr-also">
      <input
        type="checkbox"
        data-reuse="also-collect"
        disabled={disabled}
        checked={checked}
        onChange={e => set(e.currentTarget.checked)}
      />
      <span>
        同时存入作品库<small>同一 DSH 实例可跨会话查看静态副本</small>
      </span>
    </label>
  )
}

function makeSample(model: DraftSource, first: number) {
  const quote = (text: string) => (/[,"\t\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text)
  const labels = model.groups[0].rows.map(row => quote(row.label))
  const flat =
    model.groups.length === 1 &&
    labels.length <= 31 &&
    !labels.includes('期号') &&
    !(labels.includes('项目') && labels.includes('本期'))
  if (flat)
    return ['期号,' + labels.join(','), ...[first, first + 1].map(n => n + ','.repeat(labels.length))].join(
      '\n',
    )
  const lines = ['期号,图号,项目,本期']
  for (const issue of [first, first + 1])
    model.groups.forEach((g, i) => {
      for (const row of g.rows) lines.push([issue, i + 1, quote(row.label), ''].join(','))
    })
  return lines.join('\n')
}

export function Batch({ context, base, first, frame, model, identity, back, view }: Options) {
  const { selection, engine, call, catalog, signal, access } = context
  const [text, write] = React.useState('')
  const [periods, plan] = React.useState<Period[]>([])
  const [index, select] = React.useState(0)
  const [error, fail] = React.useState('')
  const [busy, wait] = React.useState('')
  const [collect, include] = React.useState(false)
  const [stored, save] = React.useState<Candidate[]>([])
  const [collected, finish] = React.useState(false)
  const [sample] = React.useState(() => makeSample(model, first))
  const ticket = React.useRef(0)
  const task = React.useRef<AbortController>()
  const locked = !!stored.length
  const period = periods[index]
  const pending = periods.filter(p => p.reviewed.includes(false)).length
  const review = (value: Partial<Period>) => plan(periods.map((p, i) => (i === index ? { ...p, ...value } : p)))
  const render = (p: Period, i: number) =>
    compose(i ? { ...model, groups: periods[i - 1].groups } : model, p.groups, p.prose, p.issue)
  const current = React.useMemo(() => period && render(period, index), [model, periods, index])
  const source = current?.source || model.root.outerHTML
  const card = React.useMemo(() => ({ ...frame, source, page: false }), [frame, source])
  const preview = React.useRef<HTMLDivElement>(null)
  const panel = React.useRef<HTMLElement>(null)
  const message = React.useRef<HTMLParagraphElement>(null)
  const previewing = !!period
  React.useLayoutEffect(() => {
    const layout = panel.current?.parentElement
    if (!layout || !matchMedia('(max-width: 800px)').matches) return
    layout.scrollTop = previewing ? 0 : layout.firstElementChild?.clientHeight || 0
  }, [previewing])
  React.useLayoutEffect(() => {
    if (error) message.current?.scrollIntoView({ block: 'nearest' })
  }, [error])
  const temporary = React.useMemo(() => ({ text, prose: periods.map(p => p.prose) }), [periods, text])
  const autosave = useAutosave(
    access,
    'periods',
    identity + '-' + first,
    temporary,
    !!text && !locked,
    signal,
    value => {
      const draft = value as typeof temporary
      if (busy || locked || !draft || typeof draft.text !== 'string' || !Array.isArray(draft.prose))
        return false
      if (draft.prose.length) {
        const items = prepare(draft.text)
        if (
          items.length !== draft.prose.length ||
          !draft.prose.every(
            p => Array.isArray(p) && p.length === model.slots.length && p.every(v => typeof v === 'string'),
          )
        )
          return false
        plan(items.map((p, i) => ({ ...p, prose: draft.prose[i] })))
      } else plan([])
      select(0)
      fail('')
      write(draft.text)
      return true
    },
  )
  React.useLayoutEffect(
    () => () => {
      ticket.current++
      task.current?.abort()
    },
    [],
  )
  function prepare(value: string) {
    if (model.slots.some(slot => slot.rowLabel)) throw Error('有项目名含上期数字，请先单期更名，再批量续作。')
    return parsePeriods(model.groups, value, first).map(p => ({
      ...p,
      id: newId(),
      prose: model.slots.map(s => s.original),
      reviewed: model.slots.map(() => false),
    }))
  }
  function check() {
    fail('')
    try {
      const result = prepare(text)
      plan(result)
      select(0)
    } catch (e) {
      fail(errorText(e))
    }
  }
  async function read(file: File) {
    const current = ++ticket.current
    fail('')
    wait('file')
    try {
      if (file.size > maxSize) throw Error('文件超过 1 MB，请分批导入。')
      const bytes = await file.arrayBuffer()
      const csv = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
      if (current === ticket.current) write(csv)
    } catch {
      if (current === ticket.current)
        fail(file.size > maxSize ? '文件超过 1 MB，请分批导入。' : '无法读取，请选择 UTF-8 编码的 CSV 或 TSV。')
    } finally {
      if (current === ticket.current) wait('')
    }
  }
  async function commit() {
    if (!period || pending || busy || task.current || signal.aborted || (locked && (!collect || collected)))
      return
    const job = (task.current = new AbortController())
    const active = () => !job.signal.aborted && !signal.aborted && selection.navigation.isCurrent(access.scope)
    wait('save')
    fail('')
    let records = stored
    try {
      if (!locked) {
        const drafts = periods.map((p, i) => {
          const result = render(p, i)
          if (result.unbound) {
            select(i)
            throw Error('第 ' + p.issue + ' 期有无法计算的字段，请检查数据。')
          }
          return {
            id: p.id,
            base: i ? undefined : base,
            issue: p.issue,
            source: result.source,
            title: result.title,
            summary: result.summary,
            layout: frame,
          }
        })
        records = await selection.library.saveBatch(access, drafts, job.signal)
        if (!active()) return
        autosave.clear()
        save(records)
      }
      if (collect) {
        await collectIssues(context, records, job.signal)
        if (active()) finish(true)
      }
    } catch (e) {
      if (active()) fail((records.length ? '期次已保存，未能入库。' : '') + errorText(e))
    } finally {
      task.current = undefined
      if (active()) wait('')
    }
  }
  const range =
    periods.length > 1 ? '第 ' + first + ' 至 ' + periods.at(-1)!.issue + ' 期' : '第 ' + first + ' 期'
  const status = locked
    ? '已保存 ' + stored.length + ' 期' + (collected ? '并存入作品库' : '')
    : pending
      ? pending + ' 期文字待核对'
      : period
        ? range + (collect ? ' · 同时入库' : ' · 仅本会话')
        : '原卡与单期草稿保持不变'
  return (
    <>
      <div className="fr-layout">
        <section className="fr-canvas" aria-label="逐期预览">
          <div className="fr-switch">
            <strong>
              {period ? '第 ' + period.issue + ' 期 · ' + (locked ? '已保存' : '预览') : '上期版式'}
            </strong>
          </div>
          <div className="fr-paper" ref={preview}>
            <Preview {...{ engine, catalog, call }} frame={card} kind="preview" />
          </div>
        </section>
        <aside className="fr-sidebar" ref={panel}>
          <div className="fr-pane">
            <div className="fr-line">
              <strong>批量做下一期</strong>
              {!locked && (
                <button type="button" disabled={!!busy} data-reuse="batch-back" onClick={back}>
                  返回单期
                </button>
              )}
            </div>
            {!locked && autosave.banner}
            {!period ? (
              <fieldset disabled={!!busy}>
                <p>
                  从第 {first} 期开始，每批最多 24
                  期。请列出各期所有项目，缺测留空。单期草稿里的改动不带入批量预览。
                </p>
                <div className="fr-plan">
                  {model.groups.map((g, i) => (
                    <p key={i}>图 {chartName(g, i)}</p>
                  ))}
                </div>
                <textarea
                  data-batch="text"
                  aria-label="多期数据"
                  rows={7}
                  value={text}
                  placeholder={sample.slice(0, 350)}
                  onChange={e => {
                    write(e.currentTarget.value)
                    fail('')
                  }}
                />
                <div className="fr-line">
                  <small>可粘贴表格或导入 CSV</small>
                  <button type="button" data-batch="example" disabled={!!text} onClick={() => write(sample)}>
                    填入空表
                  </button>
                </div>
                <input
                  type="file"
                  aria-label="选择多期数据文件"
                  accept=".csv,.tsv,text/csv,text/tab-separated-values"
                  onChange={e => {
                    const file = e.currentTarget.files?.[0]
                    e.currentTarget.value = ''
                    if (file) void read(file)
                  }}
                />
                <p>{periodText.hint}</p>
              </fieldset>
            ) : (
              <>
                <div className="fr-periods" role="group" aria-label="选择预览期次">
                  {periods.map((p, i) => (
                    <button
                      key={p.id}
                      type="button"
                      data-period={p.issue}
                      disabled={!!busy}
                      aria-pressed={index === i}
                      onClick={() => {
                        select(i)
                        if (preview.current) preview.current.scrollTop = 0
                      }}
                    >
                      第 {p.issue} 期{p.reviewed.includes(false) ? ' · 待核对' : ''}
                    </button>
                  ))}
                </div>
                <p className="fr-summary">{current.summary}</p>
                {period.groups.map((g, i) => (
                  <div className="fr-plan" key={i}>
                    <strong>{chartName(g, i)}</strong>
                    {g.rows.map((r, j) => (
                      <div className="fr-line" key={j}>
                        <span>{r.label}</span>
                        <b>
                          {(index ? periods[index - 1].groups : model.groups)[i].rows[j].raw || '缺失'} →{' '}
                          {r.raw || '缺失'}
                        </b>
                      </div>
                    ))}
                  </div>
                ))}
                {!locked && (
                  <fieldset disabled={!!busy}>
                    <Review
                      key={period.id}
                      {...{ model }}
                      prose={period.prose}
                      reviewed={period.reviewed}
                      edit={(i, value) =>
                        review({
                          prose: period.prose.map((v, j) => (i === j ? value : v)),
                          reviewed: period.reviewed.map((r, j) => i === j || r),
                        })
                      }
                      confirm={() => review({ reviewed: period.reviewed.map(() => true) })}
                    />
                    <AlsoCollect checked={collect} set={include} />
                    <button
                      type="button"
                      data-batch="replace"
                      onClick={() => {
                        plan([])
                        select(0)
                        fail('')
                      }}
                    >
                      {model.slots.length ? '返回表格，重置逐期核对' : '重新编辑表格'}
                    </button>
                  </fieldset>
                )}
                {locked && collect && !collected && !busy && (
                  <button type="button" data-batch="retry" onClick={() => void commit()}>
                    重试存入作品库
                  </button>
                )}
              </>
            )}
            {error && (
              <p className="fr-problem" role="alert" ref={message}>
                {error}
              </p>
            )}
          </div>
        </aside>
      </div>
      <footer className="fr-foot fr-batch-foot">
        <div className="fr-status" role="status">
          {busy === 'file' ? '正在读取…' : status}
        </div>
        {locked ? (
          <button
            type="button"
            className="fr-primary"
            data-batch="view"
            disabled={!!busy}
            onClick={() => view(stored[index])}
          >
            查看第 {period.issue} 期
          </button>
        ) : period ? (
          <button
            type="button"
            className="fr-primary"
            data-batch="save"
            disabled={!!busy || !!pending || !access.libraryId || !!access.problem}
            onClick={() => void commit()}
          >
            {busy ? '保存中…' : '连续保存 ' + periods.length + ' 期'}
          </button>
        ) : (
          <button
            type="button"
            className="fr-primary"
            data-batch="preview"
            disabled={!!busy || !text.trim()}
            onClick={check}
          >
            逐期预览
          </button>
        )}
      </footer>
    </>
  )
}
