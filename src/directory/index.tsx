import * as React from 'react'
import { labelWithoutReading } from '../core/series.ts'
import type { Access } from '../core/reuse.ts'
import type { Selection } from '../client/selection.ts'
import type { Scope } from '../client/registry.ts'
import { Cover, Icon } from '../client/icon.tsx'
import {
  collect,
  editions,
  sections,
  seriesName,
  normalize,
  suggestions,
  type Describe,
  type Item,
} from './model.ts'
import css from './directory.css'

const filters = ['全部', '图表', '交互', '已收藏'] as const
const filterIcons = { 全部: 'stack', 图表: 'bars', 交互: 'touch', 已收藏: 'star' } as const
type Filter = (typeof filters)[number]
interface Props {
  selection: Selection
  scope: Scope
  describe: Describe
  close?: () => void
  visible?: boolean
}

function timestamp(time?: number) {
  if (!time || !Number.isFinite(time)) return ''
  const date = new Date(time)
  if (!Number.isFinite(date.valueOf())) return ''
  const now = new Date()
  const prefix =
    date.toDateString() === now.toDateString()
      ? '今天'
      : (date.getFullYear() === now.getFullYear() ? '' : date.getFullYear() + '/') +
        (date.getMonth() + 1) +
        '/' +
        date.getDate()
  return (
    prefix + ' ' + String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
  )
}

function detail(item: Item) {
  const { pair, kind, charts } = item
  const { metric, unit } = charts[pair?.second ?? 0] || {}
  const chart = pair && charts.length > 1 ? '图表 ' + (pair.second + 1) + ' / ' + charts.length : kind
  const show = metric && metric !== item.title
  return [chart, show ? metric + (unit ? '（' + unit + '）' : '') : unit].filter(Boolean).join(' · ')
}

// A small sample of source readings distinguishes reports with identical titles.
// No miniature renderer, rounding or inference from the card's visual geometry.
function Readings({ item }: { item: Item }) {
  const chart = item.charts[item.pair?.second ?? 0]
  const rows = chart?.rows
  if (!rows?.length || (item.charts.length > 1 && !item.pair)) return null
  return (
    <div className="fd-readings" aria-label="原卡读数">
      {rows.slice(0, 3).map(({ label, raw, value }, i) => {
        const text = value === null ? '缺失' : raw
        const name = value === null ? label : labelWithoutReading(label, raw, chart.unit)
        return (
          <span key={i} title={name === label ? label + ' ' + text : label}>
            <span>{name || '未命名'}</span>
            <b>{text}</b>
          </span>
        )
      })}
      {rows.length > 3 && <small>另 {rows.length - 3} 项</small>}
    </div>
  )
}

function Star({
  item,
  access,
  selection,
  notify,
}: {
  item: Item
  access?: Access
  selection: Selection
  notify: (message: string) => void
}) {
  const { starred, mark } = item
  const [busy, wait] = React.useState(false)
  const ready = !!mark && !!access?.libraryId && !access.blocked && !access.problem
  async function toggle() {
    if (!ready || busy) return
    wait(true)
    try {
      await selection.library.setStar(access, mark, !starred)
    } catch {
      notify('未能保存收藏，请重试。')
    } finally {
      wait(false)
    }
  }
  return (
    <button
      type="button"
      className="fd-star"
      aria-label={starred ? '取消收藏' : '收藏'}
      title={!ready ? '需可用的资料库和稳定的卡片标识' : starred ? '取消收藏' : '收藏到 DSH'}
      disabled={busy || !ready}
      aria-pressed={starred}
      onClick={() => void toggle()}
    >
      <Icon name="star" size={16} />
    </button>
  )
}

function Actions({
  item,
  access,
  selection,
  matching,
  notify,
}: {
  item: Item
  access?: Access
  selection: Selection
  matching: boolean
  notify: (message: string) => void
}) {
  const { card, title, pair } = item
  const { edition, scope } = card
  const [options, show] = React.useState<'export' | 'delete'>()
  const [busy, wait] = React.useState(false)
  const task = React.useRef<AbortController>()
  React.useEffect(() => () => task.current?.abort(), [])
  function cancel() {
    task.current?.abort()
    wait(false)
    show(undefined)
  }
  async function remove() {
    if (!access || busy) return
    const job = (task.current = new AbortController())
    wait(true)
    try {
      await selection.library.remove(access, card, job.signal)
      if (!job.signal.aborted) notify('已删除本期，其余卡片保留。')
    } catch (error) {
      if (!job.signal.aborted) notify(error instanceof Error ? error.message : '删除失败')
    } finally {
      if (!job.signal.aborted) cancel()
    }
  }
  async function save(kind: 'html' | 'png') {
    const job = new AbortController()
    task.current = job
    wait(true)
    try {
      const skipped = await selection.save(card, kind, title, job.signal)
      if (!job.signal.aborted) notify(skipped ? '已导出，部分资源未能嵌入' : '已导出 ' + kind.toUpperCase())
    } catch {
      if (!job.signal.aborted) notify('导出失败，请打开原卡重试')
    } finally {
      if (!job.signal.aborted) cancel()
    }
  }
  return (
    <div className="fd-actions">
      {options === 'delete' ? (
        <>
          <span>仅删除第 {edition?.issue} 期？</span>
          <button type="button" data-dir="confirm-delete" disabled={busy} onClick={() => void remove()}>
            确认删除
          </button>
          <button type="button" onClick={cancel}>
            取消
          </button>
        </>
      ) : options === 'export' ? (
        <>
          <span>静态导出</span>
          <button type="button" disabled={busy} onClick={() => void save('html')}>
            HTML
          </button>
          <button type="button" disabled={busy} onClick={() => void save('png')}>
            PNG
          </button>
          <button type="button" aria-label="取消导出" onClick={cancel}>
            <Icon name="close" size={14} />
          </button>
        </>
      ) : (
        <>
          {edition && !matching && scope && (
            <div className="fd-snapshot">
              <button
                type="button"
                data-dir="view"
                onClick={() => selection.openReuse({ scope, card, mode: 'view' })}
              >
                <Icon name="preview" size={14} />
                查看本期
              </button>
              {edition.parentIssue && (
                <button
                  type="button"
                  data-dir="previous"
                  onClick={() => {
                    const previous = selection.previous(card)
                    if (previous) selection.pair(previous, card)
                    else
                      notify(
                        edition.parent ? '上期已删除，仍可查看本期。' : '原消息未加载或已变更，请先加载原文。',
                      )
                  }}
                >
                  对比上期
                </button>
              )}
              <button
                type="button"
                aria-label="删除本期"
                title="删除本期"
                data-dir="delete"
                onClick={() => show('delete')}
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          )}
          {!edition?.template && (
            <button
              type="button"
              data-dir="source"
              onClick={() => {
                if (!selection.trace({ ...card, title })) notify('原消息未加载或已变更，请先加载原文。')
              }}
            >
              <Icon name="locate" size={14} />
              原文
            </button>
          )}
          <button type="button" data-dir="export" onClick={() => show('export')}>
            <Icon name="export" size={14} />
            导出
          </button>
          <button
            type="button"
            data-dir="compare"
            onClick={() => void selection.choose(card, title)}
            title={matching ? (pair ? '与基准卡对比' : '并排查看原卡') : '将这张卡片设为对比基准'}
          >
            <Icon name="compare" size={14} />
            {matching && !pair ? '并排看' : '对比'}
          </button>
          {scope &&
            !matching &&
            access &&
            !selection.isBot(scope) &&
            !access.blocked &&
            (item.reusable ? (
              <button
                type="button"
                data-dir="next"
                onClick={() => selection.openReuse({ scope, card, mode: 'next' })}
              >
                做下一期
              </button>
            ) : (
              <button
                type="button"
                data-dir="quote"
                onClick={() => selection.openReuse({ scope, card, mode: 'quote' })}
              >
                引用此卡
              </button>
            ))}
        </>
      )}
    </div>
  )
}

export function Directory({ selection, scope, close, describe, visible }: Props) {
  const { registry, navigation, library } = selection
  const revision = React.useSyncExternalStore(registry.subscribe, registry.get)
  const bot = selection.isBot(scope)
  const selected = React.useSyncExternalStore(selection.subscribe, selection.get)
  const base = selected?.scope === scope ? selected : undefined
  const access = library.status(scope)
  const [retrying, setRetrying] = React.useState(false)
  const unavailable = !!access?.problem && !access.blocked
  const loading = !access || retrying
  const [collapsed, fold] = React.useState<Set<string>>(new Set())
  const [query, search] = React.useState('')
  const [filter, choose] = React.useState<Filter>('全部')
  const [status, setStatus] = React.useState('')
  const { version } = library
  const context = React.useRef({ scope, version })
  context.current = { scope, version }
  const notify = React.useCallback(
    (message: string) => {
      if (context.current.scope === scope && context.current.version === version && library.version === version)
        setStatus(message)
    },
    [scope, library, version],
  )
  const list = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  React.useLayoutEffect(() => {
    setRetrying(false)
    search('')
    choose('全部')
    setStatus('')
    fold(new Set())
  }, [scope, library.version])
  React.useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 3000)
    return () => clearTimeout(timer)
  }, [status])
  React.useEffect(() => {
    if (visible === false || bot || typeof scope !== 'string') return
    void library.access(scope)
  }, [scope, library, library.version, visible, bot])
  React.useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = 0
  }, [query, filter, base])
  const items = React.useMemo(() => {
    const saved = library.saved(scope).map((card, i) => ({ card, serial: -1 - i }))
    const rows = collect([...registry.entries(scope), ...saved], describe, library.stars(scope))
    return editions(rows, c => registry.source(c))
  }, [registry, scope, describe, revision, library])
  const ordered = React.useMemo(() => suggestions(items, base, describe), [items, base, describe])
  const term = normalize(query)
  const rows = ordered.filter(item => {
    if (
      term &&
      !item.keywords.includes(term) &&
      !normalize(
        [
          item.title,
          item.issue && '第 ' + item.issue + ' 期',
          item.card.edition?.summary,
          item.card.edition?.template,
        ].join(' '),
      ).includes(term)
    )
      return false
    return (
      filter === '全部' ||
      (filter === '图表' ? item.chart : filter === '交互' ? item.interactive : item.starred)
    )
  })
  const filtered = !!term || filter !== '全部'
  function reset() {
    search('')
    choose('全部')
  }
  async function retry() {
    if (retrying) return
    setRetrying(true)
    try {
      await library.access(scope)
    } finally {
      setRetrying(false)
    }
  }
  return (
    <section className="vcp-directory" data-matching={(!!base && visible) || undefined} aria-label="会话卡片">
      <style>{css}</style>
      <div className="fd-tools">
        <div className="fd-title">
          <Icon name="stack" size={19} />
          <strong>会话卡片</strong>
          <span title={unavailable ? '仅统计已加载的原卡' : '本会话已加载的完整卡片和保存在 DSH 的期次'}>
            {loading ? '…' : items.length}
          </span>
          {!bot && typeof scope === 'string' && !access?.blocked && !base && (
            <button
              type="button"
              data-dir="collection"
              title="作品库"
              aria-label="作品库"
              onClick={() => selection.openReuse({ scope, mode: 'collection' })}
            >
              <Icon name="folder" size={16} />
              <b>作品库</b>
            </button>
          )}
          {close && (
            <button type="button" aria-label="关闭目录" onClick={close}>
              <Icon name="close" />
            </button>
          )}
        </div>
        <div className="fd-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            ref={input}
            placeholder="搜索标题、指标或单位"
            aria-label="搜索会话卡片"
            onChange={e => search(e.currentTarget.value)}
            onKeyDown={e => {
              if (e.key === 'Escape' && query) {
                e.preventDefault()
                e.stopPropagation()
                search('')
              }
            }}
          />
          {query && (
            <button
              type="button"
              aria-label="清空搜索"
              onClick={() => {
                search('')
                input.current?.focus()
              }}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        <div role="group" aria-label="筛选会话卡片" className="fd-filters">
          {filters.map(name => (
            <button
              key={name}
              type="button"
              data-kind={filterIcons[name]}
              aria-pressed={filter === name}
              onClick={() => choose(name)}
            >
              <Icon name={filterIcons[name]} size={15} />
              {name}
            </button>
          ))}
        </div>
        {unavailable && (
          <div className="fd-access" role="status">
            <span>
              {retrying
                ? '正在读取期次和收藏…'
                : access.libraryId
                  ? 'DSH 存储不可用，无法读取期次和收藏。'
                  : '暂时无法连接 DSH 资料库，无法读取期次和收藏。'}
            </span>
            <button type="button" data-dir="retry" disabled={retrying} onClick={() => void retry()}>
              重试
            </button>
          </div>
        )}
        {base && (
          <div className="fd-base">
            <Icon name="compare" size={15} />
            <span>基准</span>
            <strong title={base.title}>{base.title || '已选卡片'}</strong>
            <button type="button" aria-label="取消对比" onClick={selection.clear}>
              <Icon name="close" size={15} />
            </button>
          </div>
        )}
      </div>
      <div className="fd-list" ref={list}>
        {!rows.length && (
          <div className="fd-empty" role="status">
            {filter === '已收藏' || term ? (
              <Icon name={filter === '已收藏' ? 'star' : 'search'} size={24} />
            ) : (
              <Cover size={28} />
            )}
            <strong>
              {!items.length
                ? loading
                  ? '正在读取期次和收藏…'
                  : unavailable
                    ? '暂无已加载的原卡'
                    : '本会话暂无卡片'
                : filtered
                  ? '没有符合条件的卡片'
                  : '还需要一张卡片'}
            </strong>
            {filtered ? (
              <button type="button" onClick={reset}>
                清除筛选
              </button>
            ) : (
              !loading && !unavailable && <span>这里显示当前会话中已加载的完整卡片和保存在 DSH 的期次。</span>
            )}
          </div>
        )}
        {sections(rows, !!base, filtered).map(({ series, label, items: group }) => {
          const hidden = !!series && collapsed.has(series)
          return (
            <React.Fragment key={series ? 'series:' + series : label}>
              {series ? (
                <button
                  type="button"
                  className="fd-section fd-series"
                  data-dir="series"
                  aria-expanded={!hidden}
                  onClick={() => {
                    const next = new Set(collapsed)
                    if (hidden) next.delete(series)
                    else next.add(series)
                    fold(next)
                  }}
                >
                  <Icon name={hidden ? 'next' : 'down'} size={14} />
                  <strong>{label}</strong>
                  <span>系列 · {group.length} 张</span>
                </button>
              ) : (
                <div className="fd-section">
                  {label}
                  <span>{group.length}</span>
                </div>
              )}
              {!hidden &&
                group.map(item => {
                  const { card, number, title, pair } = item
                  const { edition } = card
                  const date = timestamp(card.time)
                  const info = detail(item)
                  const icon = item.charts.at(pair?.second ?? 0)?.kind ?? (item.interactive ? 'touch' : 'folio')
                  return (
                    <article
                      key={edition?.id ?? item.serial}
                      className="fd-item"
                      data-issue={item.issue}
                      data-saved={edition ? true : undefined}
                      data-branch={edition?.branch}
                      data-kind={icon}
                      aria-label={title}
                      aria-current={navigation.current === card.id || undefined}
                      data-recommend={pair ? (pair.confirm ? 'confirm' : 'match') : undefined}
                    >
                      <div className="fd-line">
                        <span className="fd-icon">
                          {icon === 'folio' ? <Cover size={22} /> : <Icon name={icon} size={19} />}
                        </span>
                        <div className="fd-about">
                          <strong title={title}>{seriesName(item)}</strong>
                          <small title={info}>{info}</small>
                        </div>
                        {!bot && typeof scope === 'string' && !access?.blocked && !base && (
                          <button
                            type="button"
                            aria-label="存入作品库"
                            title="存入作品库"
                            data-dir="collect"
                            onClick={() => selection.openReuse({ scope, card, mode: 'collect' })}
                          >
                            <Icon name="folder" size={16} />
                          </button>
                        )}
                        <Star item={item} access={access} selection={selection} notify={notify} />
                      </div>
                      <div className="fd-meta">
                        {item.issue ? (
                          <b>
                            第 {item.issue} 期{edition ? '' : ' · 原卡'}
                          </b>
                        ) : (
                          <span>第 {number} 张</span>
                        )}
                        {edition?.branch && <span>分支 {edition.branch}</span>}
                        {edition?.parentIssue && <span>来自第 {edition.parentIssue} 期</span>}
                        {edition?.template && !edition.parent && <span>来自模板「{edition.template}」</span>}
                        {date && <span>{date}</span>}
                        {item.interactive && item.kind !== '交互卡片' && (
                          <span className="fd-interactive">交互</span>
                        )}
                      </div>
                      {edition?.summary && <div className="fd-summary">{edition.summary}</div>}
                      <Readings item={item} />
                      {pair && (
                        <div className="fd-reason">
                          {pair.confirm ? '缺少指标或单位，请核对' : '同指标、同单位'} · {pair.count} /{' '}
                          {pair.total} 项可比
                        </div>
                      )}
                      <Actions
                        item={item}
                        selection={selection}
                        matching={!!base}
                        notify={notify}
                        access={access}
                      />
                    </article>
                  )
                })}
            </React.Fragment>
          )
        })}
      </div>
      {status && (
        <div role="status" className="fd-status">
          {status}
        </div>
      )}
    </section>
  )
}
