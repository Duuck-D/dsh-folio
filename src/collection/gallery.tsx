import * as React from 'react'
import { Icon } from '../client/icon.tsx'
import { prepareSearch, initialFilter, normalizeTerm, workName, workLabel, type WorkFilter } from './model.ts'
import { Thumbnail, type Viewer } from './preview.tsx'
import { posterLimit } from './layout.ts'
import type { Work } from './types.ts'

export const pageSize = 36
interface Props {
  items: Work[]
  current: string
  viewer: Viewer
  filter: WorkFilter
  search: (filter: WorkFilter) => void
  page: number
  turn: (page: number) => void
  selected: string[]
  choose: (ids: string[]) => void
  open: (work: Work) => void
  compare: (work: Work) => void
  compose: (type: 'collage' | 'presentation' | 'album') => void
  refresh: () => void
  offset: React.MutableRefObject<number>
}

function facets(items: Work[], current: string) {
  const categories = new Map<string, { title: string; count: number }>()
  const tags = new Map<string, string>()
  const sessions = new Map<string, string>()
  for (const work of items) {
    const key = 'c:' + normalizeTerm(work.category)
    const entry = categories.get(key) || { title: work.category || '未分类', count: 0 }
    entry.count++
    categories.set(key, entry)
    for (const tag of work.tags) if (!tags.has(normalizeTerm(tag))) tags.set(normalizeTerm(tag), tag)
    const scope = work.origin?.scope || 'detached'
    if (!sessions.has(scope))
      sessions.set(
        scope,
        work.origin
          ? (scope === current ? '当前会话 · ' : '') + (work.sourceName || '会话 ' + scope.slice(0, 6))
          : '已解除关联',
      )
  }
  const names = new Set<string>()
  const repeated = new Set<string>()
  for (const name of sessions.values()) {
    if (names.has(name)) repeated.add(name)
    names.add(name)
  }
  for (const [scope, name] of sessions)
    if (repeated.has(name) && scope !== 'detached') sessions.set(scope, name + ' · ' + scope.slice(0, 5))
  return { categories: [...categories], tags: [...tags], sessions }
}

function limit<T>(rows: [string, T][], active: string, size: number, more: boolean) {
  if (more || rows.length <= size) return rows
  const result = rows.slice(0, size)
  if (active && !result.some(([key]) => key === active)) {
    const picked = rows.find(([key]) => key === active)
    if (picked) result.push(picked)
  }
  return result
}

const compactQuery = '(max-width:860px)'
const isCompact = () => matchMedia(compactQuery).matches
function onResize(change: () => void) {
  const query = matchMedia(compactQuery)
  query.addEventListener('change', change)
  return () => query.removeEventListener('change', change)
}

export function Gallery({
  items,
  viewer,
  current,
  filter,
  search,
  page,
  turn,
  selected,
  choose,
  open,
  compare,
  compose,
  refresh,
  offset,
}: Props) {
  const { categories, tags, sessions } = React.useMemo(() => facets(items, current), [items, current])
  const find = React.useMemo(() => prepareSearch(items, filter.order), [items, filter.order])
  const results = React.useMemo(() => find(filter), [find, filter])
  const pages = Math.max(1, Math.ceil(results.length / pageSize))
  const active = Math.min(page, pages - 1)
  const list = React.useRef<HTMLDivElement>(null)
  const [filters, expand] = React.useState(false)
  const [moreTags, showTags] = React.useState(false)
  const [moreGroups, showGroups] = React.useState(false)
  const compact = React.useSyncExternalStore(onResize, isCompact)
  const opener = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (!filters) return
    if (!compact) {
      expand(false)
      return
    }
    const anchor = opener.current
    const section = anchor?.closest('section')
    if (section) section.inert = true
    panel.current?.querySelector('button')?.focus()
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return
      e.preventDefault()
      e.stopPropagation()
      expand(false)
    }
    window.addEventListener('keydown', escape, true)
    return () => {
      window.removeEventListener('keydown', escape, true)
      if (section) section.inert = false
      if (anchor?.isConnected) anchor.focus({ preventScroll: true })
    }
  }, [filters, compact])
  const hasFilters = !!(filter.category || filter.source || filter.tag)
  const chosen = selected.length
  const start = active * pageSize
  React.useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = offset.current
  }, [active, filter, offset])
  function change(fields: Partial<WorkFilter>) {
    offset.current = 0
    search({ ...filter, ...fields })
    turn(0)
    if (list.current) list.current.scrollTop = 0
  }
  // A removed option otherwise leaves the select showing "all" while an
  // invisible filter still excludes every card. Keep the other criteria.
  React.useLayoutEffect(() => {
    const category = categories.some(([key]) => key === filter.category) ? filter.category : ''
    const tag = tags.some(([key]) => key === filter.tag) ? filter.tag : ''
    const source = sessions.has(filter.source) ? filter.source : ''
    if (category !== filter.category || tag !== filter.tag || source !== filter.source)
      change({ category, tag, source })
  }, [categories, tags, sessions, filter])
  function go(i: number) {
    offset.current = 0
    turn(i)
    list.current?.focus()
  }
  const category = (key: string, name: string, count: number) => (
    <button
      type="button"
      key={key}
      data-library="category"
      aria-pressed={filter.category === key}
      onClick={() => change({ category: filter.category === key ? '' : key })}
    >
      <Icon name={key ? 'folder' : 'stack'} />
      <span>{name}</span>
      <small>{count}</small>
    </button>
  )
  if (!items.length)
    return (
      <section className="fl-empty" data-library="empty">
        <div className="fl-covers" aria-hidden="true">
          <i />
          <i />
          <i>
            <Icon name="folder" size={38} />
          </i>
        </div>
        <h2>把喜欢的卡片放在一起</h2>
        <p>打开卡片的「复用」菜单，选择「存入作品库」。也可以在会话目录中点卡片旁的文件夹。</p>
        <p>只收录你主动存入的作品。原有星标、期次和模板不会自动加入。</p>
        <button type="button" data-library="refresh" onClick={refresh}>
          <Icon name="refresh" />
          重新读取
        </button>
      </section>
    )
  return (
    <div className="fl-gallery">
      {filters && compact && <div aria-hidden="true" className="fl-curtain" onClick={() => expand(false)} />}
      <div className="fl-filters" ref={panel} data-open={filters || undefined}>
        {(!compact || filters) && (
          <>
            <div className="fl-facet">
              <strong>分类</strong>
              {category('', '全部作品', items.length)}
              {limit(categories, filter.category, 18, moreGroups).map(([key, { title, count }]) =>
                category(key, title, count),
              )}
              {categories.length > 18 && (
                <button
                  type="button"
                  className="fl-link"
                  data-library="more-categories"
                  aria-expanded={moreGroups}
                  onClick={() => showGroups(!moreGroups)}
                >
                  {moreGroups ? '收起分类' : '全部 ' + categories.length + ' 个分类'}
                </button>
              )}
            </div>
            <label className="fl-facet">
              来源
              <select
                aria-label="筛选来源"
                data-library="source"
                value={filter.source}
                onChange={e => change({ source: e.currentTarget.value })}
              >
                <option value="">所有会话</option>
                {[...sessions].map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            {!!tags.length && (
              <div className="fl-facet">
                <strong>标签</strong>
                <div className="fl-tags">
                  {limit(tags, filter.tag, 36, moreTags).map(([key, name]) => (
                    <button
                      type="button"
                      key={key}
                      data-library="tag"
                      aria-pressed={filter.tag === key}
                      onClick={() => change({ tag: filter.tag === key ? '' : key })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                {tags.length > 36 && (
                  <button
                    type="button"
                    className="fl-link"
                    data-library="more-tags"
                    aria-expanded={moreTags}
                    onClick={() => showTags(!moreTags)}
                  >
                    {moreTags ? '收起标签' : '全部 ' + tags.length + ' 个标签'}
                  </button>
                )}
              </div>
            )}
            {hasFilters && (
              <button
                type="button"
                className="fl-link"
                onClick={() => change({ source: '', category: '', tag: '' })}
              >
                清除筛选
              </button>
            )}
            <button type="button" className="fl-filter-done fl-main" onClick={() => expand(false)}>
              查看 {results.length} 张作品
            </button>
          </>
        )}
      </div>
      <section className="fl-list">
        <div className="fl-bar">
          <label className="fl-search">
            <Icon name="search" size={17} />
            <input
              type="search"
              aria-label="搜索作品库"
              data-library="search"
              value={filter.text}
              placeholder="搜索标题、指标、标签或来源"
              onChange={e => change({ text: e.currentTarget.value })}
            />
          </label>
          <button
            type="button"
            data-library="filters"
            ref={opener}
            aria-expanded={filters}
            data-active={hasFilters || undefined}
            onClick={() => expand(!filters)}
          >
            <Icon name="sliders" />
            筛选{hasFilters ? ' ·' : ''}
          </button>
          <select
            aria-label="排列方式"
            data-library="sort"
            value={filter.order}
            onChange={e => change({ order: e.currentTarget.value as WorkFilter['order'] })}
          >
            <option value="newest">最新存入</option>
            <option value="oldest">最早存入</option>
            <option value="updated">最近修改</option>
            <option value="title">按标题</option>
          </select>
          <button type="button" data-library="refresh" title="重新读取" aria-label="重新读取" onClick={refresh}>
            <Icon name="refresh" />
          </button>
        </div>
        <div
          className="fl-results"
          tabIndex={-1}
          ref={list}
          onScroll={e => {
            offset.current = e.currentTarget.scrollTop
          }}
        >
          {(filter.text || hasFilters) && !!results.length && (
            <div className="fl-count">
              <span>找到 {results.length} 张作品</span>
              <button type="button" className="fl-link" onClick={() => change(initialFilter)}>
                清除筛选
              </button>
            </div>
          )}
          {!results.length ? (
            <div className="fl-empty" data-library="no-match">
              <Icon name="search" size={26} />
              <h2>没找到相符的作品</h2>
              <button type="button" onClick={() => change(initialFilter)}>
                清除搜索和筛选
              </button>
            </div>
          ) : (
            <div className="fl-grid">
              {results.slice(start, start + pageSize).map(work => {
                const index = selected.indexOf(work.id)
                const label = workLabel(work)
                return (
                  <article
                    className="fl-tile"
                    data-work={work.id}
                    data-issue={work.issue}
                    data-selected={index >= 0 || undefined}
                    key={work.id}
                    aria-label={work.title}
                  >
                    <button type="button" data-library="view" className="fl-card" onClick={() => open(work)}>
                      <Thumbnail work={work} viewer={viewer} />
                      <span className="fl-card-text">
                        <strong title={work.title}>{workName(work)}</strong>
                        <small>
                          {[label, work.summary || work.metrics[0] || work.sourceName || '静态卡片']
                            .filter(Boolean)
                            .join(' · ')}
                        </small>
                      </span>
                    </button>
                    <button
                      type="button"
                      data-library="pick"
                      className="fl-pick"
                      aria-pressed={index >= 0}
                      aria-label={(index >= 0 ? '取消选择 ' : '选择 ') + work.title}
                      disabled={index < 0 && chosen >= posterLimit}
                      onClick={() =>
                        choose(index < 0 ? [...selected, work.id] : selected.filter(id => id !== work.id))
                      }
                    >
                      {index < 0 ? <Icon name="plus" size={15} /> : index + 1}
                    </button>
                    <div className="fl-caption">
                      <span title={[work.category, ...work.tags].filter(Boolean).join(' · ')}>
                        {work.category || '未分类'}
                        {work.tags.length ? ' · #' + work.tags.join(' #') : ''}
                      </span>
                      {work.series && (
                        <button
                          type="button"
                          className="fl-link"
                          data-library="trend"
                          onClick={() => compare(work)}
                        >
                          <Icon name="trend" size={14} />
                          趋势
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          {pages > 1 && (
            <nav className="fl-pages" aria-label="作品库分页">
              <button type="button" data-library="prev-page" disabled={!active} onClick={() => go(active - 1)}>
                上一页
              </button>
              <span>
                第 {active + 1} / {pages} 页
              </span>
              <button
                type="button"
                data-library="next-page"
                disabled={active === pages - 1}
                onClick={() => go(active + 1)}
              >
                下一页
              </button>
            </nav>
          )}
        </div>
        <footer className="fl-batch">
          <span aria-live="polite">
            {chosen ? '已选 ' + chosen + ' / ' + posterLimit + ' 张' : '点右上角的 + 选择作品'}
          </span>
          {!!chosen && (
            <button type="button" className="fl-link" aria-label="清空选择" onClick={() => choose([])}>
              清空选择
            </button>
          )}
          <button
            type="button"
            data-library="presentation"
            disabled={chosen < 2}
            onClick={() => compose('presentation')}
          >
            <Icon name="play" size={16} />
            多卡演示
          </button>
          <button type="button" data-library="album" disabled={chosen < 2} onClick={() => compose('album')}>
            <Icon name="stack" size={16} />
            作品集
          </button>
          <button
            type="button"
            className="fl-main"
            data-library="collage"
            disabled={chosen < 2}
            onClick={() => compose('collage')}
          >
            <Icon name="poster" size={17} />
            拼成长图
          </button>
        </footer>
      </section>
    </div>
  )
}
