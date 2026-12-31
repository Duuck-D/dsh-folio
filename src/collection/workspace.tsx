import * as React from 'react'
import { workVersion } from './store.ts'
import { Icon } from '../client/icon.tsx'
import { newId } from '../client/library.ts'
import type { CardFrame } from '../core/ports.ts'
import type { Template } from '../core/reuse.ts'
import { errorText } from '../core/model.ts'
import { normalizeTerm, workName } from './model.ts'
import { Revision } from './revise.tsx'
import type { RevisionProps } from '../revision/index.tsx'
import { Preview, type Viewer } from './preview.tsx'
import type { Work } from './types.ts'
import css from './workspace.css'

const landscape = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 194" width="100%" role="img" aria-label="晨光里的海湾" style="display:block;border-radius:15px">
<rect width="620" height="194" fill="#C9E5ED"/><circle cx="440" cy="77" r="48" fill="#FFF3C0"/>
<path fill="#88B8C5" d="M0 90 Q50 44 124 81 T266 90 Q345 54 421 101 Q495 92 552 53 T620 34 V145 H0Z"/>
<path fill="#568B9F" d="M0 48 Q56 49 123 94 T298 119 H0Z M620 70 Q570 60 525 96 T420 120 H620Z"/>
<path fill="#5DB1BD" d="M0 118H620V194H0Z"/><path fill="#FFE7AC" d="M412 118h55l17 5-64 2 46 6-55 3 40 6-28 3 12 3-4 5-26 3 11-6-18-8 24-3-29-7 44-5z"/>
<path fill="#216577" d="M0 114q83 2 175 48t200 32H0Z M620 138q-70 5-132 56h132Z"/>
<path d="M225 58q9-3 16 5 2-10 13-12m-67-16q8 0 10 6 3-8 11-9m152 136h39m94-38h33m-346 5h40" fill="none" stroke="#285269" stroke-width="3" stroke-linecap="round"/>
<path d="M302 83l-27 41h27z" fill="#FFFCF1"/><path d="M306 95v29h15z" fill="#F98863"/><path d="M270 127h58l-9 7h-40z" fill="#2D4860"/></svg>`
const example = `<div id="vcp-root" style="padding:clamp(20px,5cqi,42px);border-radius:22px;background:#fffdf7;color:#183c4b;line-height:1.75;overflow-wrap:anywhere">
<p style="color:var(--vcp-accent,#2D737B);font-size:13px;letter-spacing:3px;margin:0 0 8px">海岸来信　/　001</p>
<h2 style="font:600 clamp(23px,5.5cqi,39px)/1.35 serif;margin:0 0 20px">在潮水转向以前</h2>
${landscape}
<p style="font-size:16px;margin:20px 0 0">早上六点，第一艘帆船走出了海湾。岸边的灯还亮着，海面已经被晨光染成了金色。</p></div>`
const plain =
  '<div id="vcp-root" style="padding:28px;background:#ffffff;color:#243558;border-radius:18px;overflow-wrap:anywhere"><h2>新卡片</h2><p>写下你的第一段文字。</p></div>'

type Sheet = { work: Work; frame: CardFrame; fresh?: 'note' | 'blank' }
function start(kind: Sheet['fresh']): Sheet {
  const id = newId()
  const now = Date.now()
  const title = kind === 'note' ? '在潮水转向以前' : '新卡片'
  return {
    work: {
      id,
      key: 'local-' + id,
      title,
      summary: '',
      category: '',
      tags: [],
      metrics: [],
      sourceName: '',
      created: now,
      updated: now,
      revision: 1,
    },
    frame: { source: kind === 'note' ? example : plain, page: false, streaming: false, override: '' },
    fresh: kind,
  }
}
export function familyOf(work: Work, list: Work[]) {
  const key = work.designFrom || work.key
  return list
    .filter(row => (row.designFrom || row.key) === key)
    .sort((a, b) => b.created - a.created || b.id.localeCompare(a.id))
}
type Props = Viewer &
  Pick<RevisionProps, 'signal' | 'libraryId' | 'sessionId' | 'back' | 'authorize'> & {
    list: Work[]
    initial?: Work
    templates: Template[]
    apply(template: Template): void
    save(work: Work, intent: AbortSignal, frame: CardFrame, base?: Work): Promise<Work>
  }
export function Workspace(props: Props) {
  const { read, list, initial, templates, authorize, signal, save, apply, ...common } = props
  const [sheet, set] = React.useState<Sheet | undefined>(() => (initial ? undefined : start('note')))
  const [query, search] = React.useState('')
  const [error, fail] = React.useState('')
  const [loading, wait] = React.useState(false)
  const [section, tab] = React.useState<'works' | 'templates' | 'history' | 'materials'>('works')
  const [expanded, expand] = React.useState(false)
  const token = React.useRef(0)
  const insert = React.useRef<(frame: CardFrame) => void>()
  async function retain(frame: CardFrame, title: string, intent: AbortSignal) {
    const current = token.current
    const entry = start('blank').work
    await save({ ...entry, title, category: '画页素材' }, intent, frame, sheet?.fresh ? undefined : sheet?.work)
    if (current === token.current && !intent.aborted) {
      tab('materials')
      search('')
    }
  }
  async function openTemplate(template: Template) {
    const current = ++token.current
    wait(false)
    try {
      await authorize()
      if (current === token.current && !signal.aborted) apply(template)
    } catch (e) {
      if (current === token.current && !signal.aborted) fail(errorText(e, '未能打开模板，请重试。'))
    }
  }
  async function put(work: Work) {
    const current = ++token.current
    wait(false)
    try {
      await authorize()
      const frame = await read(work)
      if (current !== token.current || signal.aborted) return
      if (!insert.current) throw Error('请先打开一张卡片。')
      insert.current(frame)
      expand(false)
      fail('')
    } catch (e) {
      if (current === token.current) fail(errorText(e, '未能插入素材。'))
    }
  }
  const source = sheet?.work
  const history = source && !sheet?.fresh ? familyOf(source, list) : []
  const load = React.useCallback(
    async (work: Work) => {
      const current = ++token.current
      fail('')
      wait(true)
      try {
        await authorize()
        const frame = await read(work)
        if (current === token.current && !signal.aborted) {
          set({ work, frame })
          expand(false)
        }
      } catch (e) {
        if (current === token.current) fail(errorText(e, '作品无法读取，请重新打开。'))
      } finally {
        if (current === token.current) wait(false)
      }
    },
    [authorize, read, signal],
  )
  React.useEffect(() => {
    if (initial) void load(initial)
    return () => {
      token.current++
    }
  }, [initial, load])
  const needle = normalizeTerm(query)
  const matches =
    section === 'history'
      ? history
      : list.filter(
          w =>
            (section === 'materials' ? w.category === '画页素材' : w.category !== '画页素材') &&
            normalizeTerm([w.title, w.category, ...w.tags].join(' ')).includes(needle),
        )
  const [count, limit] = React.useState(32)
  const patterns = templates.filter(t => normalizeTerm(t.name + ' ' + t.category).includes(needle))
  const menu = (
    <aside className="fw-navigator" data-open={expanded || undefined}>
      <button
        type="button"
        className="fw-trigger"
        data-workspace="toggle"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        <Icon name="folder" />
        {source?.title || '选择作品'}
        <Icon name="down" />
      </button>
      <div className="fw-list">
        <div className="fw-new">
          <button type="button" data-workspace="blank" onClick={() => fresh('blank')}>
            <Icon name="plus" />
            空白卡
          </button>
          <button type="button" data-workspace="note" onClick={() => fresh('note')}>
            海岸来信
          </button>
        </div>
        <div className="fw-tabs">
          {(['works', 'materials', 'templates', 'history'] as const).map((name, n) => (
            <button
              type="button"
              key={name}
              aria-pressed={section === name}
              data-workspace={name}
              onClick={() => {
                tab(name)
                search('')
                limit(32)
              }}
            >
              {['作品', '素材', '模板', '历史'][n]}
            </button>
          ))}
        </div>
        {section === 'history' ? (
          <p>选择旧版本继续编辑。保存后会新增一份作品。</p>
        ) : (
          <input
            type="search"
            placeholder={section === 'templates' ? '查找我的模板' : '搜索名称、分类、标签'}
            aria-label="查找素材"
            value={query}
            onChange={e => {
              search(e.currentTarget.value)
              limit(32)
            }}
          />
        )}
        {section === 'templates' ? (
          <>
            {patterns.map(t => (
              <button
                type="button"
                className="fw-work"
                key={t.id}
                onClick={() => void openTemplate(t)}
                data-workspace="template"
              >
                <Icon name="stack" />
                <span>
                  {t.name}
                  <small>套用模板 · {t.category || '未分类'}</small>
                </span>
              </button>
            ))}
            {!patterns.length && (
              <p>{needle ? '没有匹配的模板。' : '从卡片的「复用」菜单保存模板后，可在这里填写数据。'}</p>
            )}
          </>
        ) : (
          <>
            {matches.slice(0, count).map(w => (
              <button
                type="button"
                className="fw-work"
                key={w.id}
                aria-current={source?.id === w.id}
                data-workspace={section === 'materials' ? 'material' : 'work'}
                onClick={() => (section === 'materials' ? void put(w) : void load(w))}
              >
                <Icon name={w.metrics.length ? 'bars' : 'poster'} />
                <span>
                  {section === 'materials' ? '＋ ' : ''}
                  {workName(w)}
                  <small>
                    {section === 'history'
                      ? new Date(w.created).toLocaleString('zh-CN', {
                          month: 'numeric',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : w.category || '未分类'}
                    {w.issue ? ' · 第 ' + w.issue + ' 期' : ''}
                  </small>
                </span>
              </button>
            ))}
            {matches.length > count && (
              <button type="button" className="fl-link" onClick={() => limit(count + 32)}>
                显示更多
              </button>
            )}
            {!matches.length && (
              <p>
                {section === 'history'
                  ? '保存首份作品后可回看版本。'
                  : needle
                    ? '没有匹配的作品。'
                    : section === 'materials'
                      ? '选中文字或插画，在右侧「素材」里保存。点此处的素材可插入当前卡片。'
                      : '保存的作品会出现在这里。'}
              </p>
            )}
          </>
        )}
      </div>
    </aside>
  )
  function fresh(kind: Sheet['fresh']) {
    ++token.current
    fail('')
    wait(false)
    set(start(kind))
    expand(false)
    tab('works')
  }
  async function commit(work: Work, intent: AbortSignal, frame: CardFrame) {
    const current = ++token.current
    wait(false)
    const result = await save(work, intent, frame, sheet?.fresh ? undefined : source)
    if (intent.aborted || signal.aborted || current !== token.current) return
    set({ work: result, frame })
    tab('history')
    search('')
  }
  const outdated =
    sheet &&
    !sheet.fresh &&
    !list.some(w => w.id === sheet.work.id && workVersion(w) === workVersion(sheet.work))
  return (
    <div className="fw-shell">
      <style>{css}</style>
      {menu}
      {error && (
        <div className="fw-alert" role="alert">
          {error}
          <button type="button" onClick={() => fail('')}>
            关闭
          </button>
        </div>
      )}
      {outdated ? (
        <div className="fl-empty" role="alert">
          作品已修改或删除，请重新选择作品。
        </div>
      ) : sheet ? (
        <Revision
          key={sheet.work.id}
          {...common}
          signal={signal}
          paused={false}
          original={sheet.work}
          frame={sheet.frame}
          workspace={{ landscape, fresh: sheet.fresh, insert, retain }}
          authorize={async () => {
            await authorize()
            if (!sheet.fresh) await read(sheet.work)
          }}
          save={commit}
        />
      ) : (
        <div className="fl-empty">{loading ? '正在打开作品…' : '请选择作品或新建卡片。'}</div>
      )}
    </div>
  )
}

export function History({
  original,
  items,
  viewer,
  save,
  open,
  signal,
  authorize,
}: {
  original: Work
  items: Work[]
  viewer: Viewer
  signal: AbortSignal
  authorize: () => Promise<void>
  save: Props['save']
  open: (work: Work) => void
}) {
  const family = familyOf(original, items)
  const [chosen, select] = React.useState(family.find(w => w.id !== original.id)?.id)
  const other = family.find(w => w.id === chosen)
  const [pair, show] = React.useState<CardFrame[]>()
  const [failure, fail] = React.useState('')
  const [busy, wait] = React.useState(false)
  const [job] = React.useState(() => new AbortController())
  React.useLayoutEffect(() => () => job.abort(), [job])
  const { read } = viewer
  React.useEffect(() => {
    let active = true
    show(undefined)
    fail('')
    if (other)
      Promise.all([read(original), read(other)]).then(
        both => {
          if (active) show(both)
        },
        e => {
          if (active) fail(errorText(e, '版本已不可用。'))
        },
      )
    return () => {
      active = false
    }
  }, [original, other, read])
  async function restore() {
    if (!pair || !other || busy) return
    wait(true)
    try {
      await authorize()
      await read(original)
      const id = newId()
      const now = Date.now()
      const title = other.title.slice(0, 70).replace(/[\uD800-\uDBFF]$/, '') + ' · 恢复版'
      const work: Work = {
        ...other,
        id,
        key: 'local-' + id,
        created: now,
        updated: now,
        title,
        revision: 1,
        origin: undefined,
        series: undefined,
        branch: undefined,
        parent: undefined,
        sourceName: '',
        designFrom: other.designFrom || other.key,
        designParent: other.id,
      }
      const stored = await save(work, job.signal, pair[1], other)
      if (!signal.aborted && !job.signal.aborted) open(stored)
    } catch (e) {
      fail(errorText(e, '无法恢复所选版本。'))
    } finally {
      wait(false)
    }
  }
  return (
    <section className="fw-history">
      <style>{css}</style>
      <header>
        <label>
          对照版本
          <select
            data-workspace="compare"
            disabled={busy}
            value={chosen}
            onChange={e => select(e.currentTarget.value)}
          >
            {family
              .filter(w => w.id !== original.id)
              .map(w => (
                <option key={w.id} value={w.id}>
                  {w.title} · {new Date(w.created).toLocaleString('zh-CN')}
                </option>
              ))}
          </select>
        </label>
        <button
          type="button"
          className="fl-main"
          data-workspace="restore"
          disabled={!pair || !other || busy}
          onClick={() => void restore()}
        >
          恢复为新副本
        </button>
      </header>
      {failure && (
        <p role="alert" className="fl-error">
          {failure}
        </p>
      )}
      {!other ? (
        <p>找不到这一版，请重新选择。</p>
      ) : (
        pair && (
          <div className="fw-pair">
            {[original, other].map((work, i) => (
              <section className="fl-paper" key={work.id}>
                <h3>
                  {i ? '所选版本' : '当前作品'} · {work.title}
                </h3>
                <Preview {...viewer} frame={pair[i]} />
              </section>
            ))}
          </div>
        )
      )}
    </section>
  )
}
