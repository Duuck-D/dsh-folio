import * as React from 'react'
import { errorText, type StyleDocument, type Theme } from '../core/model.ts'
import type { StudioProps } from '../core/studio.ts'
import { Cover, Icon, type Glyph } from '../client/icon.tsx'
import { Modal } from './modal.tsx'
import { Editor, type Editing } from './editor.tsx'
import { FontLibrary, useAliases } from './fonts.tsx'
import { Preview, sampleOf, type Mode } from './preview.tsx'
import css from './studio.css'

function badge(theme: Theme) {
  return (
    <span
      className="aes-badge"
      style={{
        color: theme.ink,
        background: theme.paper,
        borderColor: theme.ink + '18',
        fontFamily:
          theme.face === 'serif'
            ? 'Georgia,serif'
            : theme.face === 'mono'
              ? 'ui-monospace,monospace'
              : 'system-ui',
      }}
    >
      Aa
      <i style={{ background: theme.accent }} />
    </span>
  )
}
function icon(name: Glyph, label: string, run: () => void, disabled = false) {
  return (
    <button
      type="button"
      className="aes-icon aes-op-btn"
      aria-label={label}
      title={label}
      onClick={run}
      disabled={disabled}
    >
      <Icon name={name} size={17} />
    </button>
  )
}

interface ShelfProps {
  docs: StyleDocument[]
  selected: string
  select: (slug: string) => void
  current: string
}
function Shelf({ docs, selected, select, current }: ShelfProps) {
  const [query, type] = React.useState('')
  const [personal, filter] = React.useState(false)
  const matches = docs.filter(
    d =>
      (!personal || d.custom) &&
      [d.slug, d.name, d.tags, d.scene].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  const list = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (!selected) return
    list.current
      ?.querySelector('.aes-style[aria-pressed=true]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selected])
  return (
    <aside className="aes-sidebar">
      <div className="aes-find">
        <Icon name="search" />
        <input
          type="search"
          placeholder="搜索名称或场景"
          value={query}
          aria-label="搜索风格"
          onInput={e => type(e.currentTarget.value)}
        />
      </div>
      <div className="aes-filters" role="group" aria-label="筛选">
        <button type="button" aria-pressed={!personal} onClick={() => filter(false)}>
          全部 {docs.length}
        </button>
        <button type="button" aria-pressed={personal} onClick={() => filter(true)}>
          自定义 {docs.filter(d => d.custom).length}
        </button>
      </div>
      <div ref={list} className="aes-list" aria-label="风格列表">
        {!personal && !query.trim() && (
          <button
            type="button"
            className="aes-style aes-auto"
            aria-pressed={!selected}
            onClick={() => select('')}
          >
            <span className="aes-badge">
              <Icon name="spark" size={18} />
            </span>
            <span>自由设计</span>
            {!current && <Icon name="check" size={15} />}
          </button>
        )}
        {matches.map(doc => (
          <button
            type="button"
            className="aes-style"
            key={doc.slug}
            data-slug={doc.slug}
            aria-pressed={selected === doc.slug}
            onClick={() => select(doc.slug)}
            title={doc.scene}
          >
            {badge(doc.visual)}
            <span>
              {doc.name}
              {doc.custom && <small>自定义</small>}
            </span>
            {current === doc.slug && <Icon name="check" size={15} />}
          </button>
        ))}
        {!matches.length && (
          <div className="aes-empty">
            {personal && !query ? '可从内置风格复制第一份自定义风格' : '没有匹配的风格'}
          </div>
        )}
      </div>
    </aside>
  )
}

export function Studio(props: StudioProps) {
  const { call, current, choose, catalog, sync, close } = props
  const [selected, select] = React.useState(current.preferredStyle || '')
  const [mode, switchMode] = React.useState<Mode>('report')
  const [docs, setDocs] = React.useState<StyleDocument[]>([])
  const [fonts, manage] = React.useState(false)
  const [edit, modify] = React.useState<Editing>()
  const [removing, remove] = React.useState(false)
  const [busy, wait] = React.useState(false)
  const [error, fail] = React.useState('')
  const sample = sampleOf(mode)
  const display = docs.find(d => d.slug === selected)
  const active = current.preferredStyle === selected && current.aesthetic
  useAliases(call, display?.fontCats)
  const refresh = React.useCallback(async () => {
    const { styles } = await call('list-styles')
    if (!styles?.length) throw Error('DSH 主机上的风格目录为空')
    setDocs(styles)
    select(slug => (styles.some(doc => doc.slug === slug) ? slug : ''))
    return styles
  }, [call])
  React.useEffect(() => {
    void refresh().catch(e => fail(errorText(e)))
  }, [refresh])
  function browse(slug: string) {
    select(slug)
    fail('')
    remove(false)
  }
  async function save(slug: string) {
    await refresh()
    await sync()
    modify(undefined)
    browse(slug)
  }
  async function perform(work: () => Promise<unknown>) {
    if (busy) return
    fail('')
    wait(true)
    try {
      await work()
    } catch (e) {
      fail(errorText(e))
    } finally {
      wait(false)
    }
  }
  async function erase() {
    if (!display?.custom) return
    await call('delete-style', { slug: display.slug })
    remove(false)
    await refresh()
    await sync()
    browse('')
  }
  const label = fonts ? '字体管理' : '风格库'
  const currentName = current.styleLabel || '自由设计'
  return (
    <Modal className="aes-view" id={__FOLIO_ID__ + '-aes-viewer'} label={label} close={close}>
      <style>{css}</style>
      <div className="aes-panel">
        <header className="aes-head">
          {fonts ? (
            icon('next', '返回风格库', () => manage(false))
          ) : (
            <span className="aes-logo">
              <Cover size={26} />
            </span>
          )}
          <strong>{label}</strong>
          {!fonts && (
            <>
              {current.render && props.templates && (
                <button
                  type="button"
                  className="aes-btn aes-templates"
                  aria-label="我的模板"
                  title="我的模板"
                  onClick={props.templates}
                >
                  <Icon name="stack" />
                  <span>我的模板</span>
                </button>
              )}
              <button
                type="button"
                className="aes-btn aes-font-action"
                aria-label="字体管理"
                onClick={() => manage(true)}
              >
                Aa <span>字体管理</span>
              </button>
              <button
                type="button"
                className="aes-btn aes-new"
                aria-label="新建风格"
                onClick={() => modify({ kind: 'create' })}
              >
                <Icon name="plus" />
                <span>新建风格</span>
              </button>
            </>
          )}
          {icon('close', '关闭', close)}
        </header>
        {fonts ? (
          <FontLibrary {...{ call, sync }} />
        ) : !docs.length ? (
          <div className="aes-empty">
            {error || '正在读取风格库…'}
            {error && (
              <button className="aes-btn" type="button" onClick={() => void perform(refresh)}>
                重试
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="aes-grid">
              <Shelf
                {...{ docs, selected }}
                select={browse}
                current={current.aesthetic ? current.preferredStyle : '-'}
              />
              <section className="aes-detail">
                <div className="aes-detail-head">
                  <div>
                    <h2>{display?.name || '自由设计'}</h2>
                  </div>
                  {display && (
                    <div className="aes-actions">
                      {icon('copy', '复制此风格并编辑', () => modify({ kind: 'copy', source: display }), busy)}
                      {display.custom &&
                        icon('edit', '编辑自定义风格', () => modify({ kind: 'edit', source: display }), busy)}
                      {icon(
                        'folder',
                        '在 DSH 主机的文件夹中显示',
                        () => void perform(() => call('open-style-folder', { slug: display.slug })),
                        busy,
                      )}
                      {display.custom && icon('trash', '删除自定义风格', () => remove(true), busy)}
                    </div>
                  )}
                </div>
                <p className="aes-lead-in">
                  {display
                    ? display.scene
                    : `Agent 按每次回答的内容设计结构与配色。${Object.keys(catalog.builtins).length} 套预设仅供参考和兜底。`}
                </p>
                {display ? (
                  <Preview
                    {...{ mode, switchMode, catalog }}
                    slug={display.slug}
                    theme={display.visual}
                    fonts={display.fontCats}
                  />
                ) : (
                  <Preview {...{ mode, switchMode, call }} />
                )}
                <div className="aes-caption" aria-live="polite">
                  {display && (
                    <span className="aes-dots">
                      {[
                        display.visual.paper,
                        display.visual.ink,
                        display.visual.accent,
                        display.visual.secondary,
                      ].map((color, i) => (
                        <i key={i} title={color} style={{ background: color }} />
                      ))}
                    </span>
                  )}
                  <b>{display ? '版式说明' : '设计思路'}</b>
                  <span>{display ? display.visual.layout : sample.hint}</span>
                </div>
                {display && (
                  <details className="aes-inspect">
                    <summary>设计与使用建议</summary>
                    <p>{display.desc || display.scene}</p>
                    <p>
                      {display.visual.chart} · {display.visual.motion}
                    </p>
                    <p>{display.fonts}</p>
                  </details>
                )}
              </section>
            </div>
            <div className="aes-footbar">
              <span className={'aes-state' + (error ? ' aes-error' : '')} role="status">
                {error ||
                  (!current.render
                    ? '请先开启 HTML 渲染'
                    : current.aesthetic
                      ? '使用中 · ' + currentName
                      : '尚未开启美学注入')}
              </span>
              {selected && (
                <button type="button" className="aes-btn" onClick={() => browse('')}>
                  返回自由设计
                </button>
              )}
              <button
                type="button"
                className="aes-btn aes-btn-primary"
                disabled={active || busy || !current.render}
                onClick={() => void perform(() => choose(selected))}
              >
                {active ? '已应用' : busy ? '请稍候…' : selected ? '应用风格' : '启用自由设计'}
              </button>
            </div>
          </>
        )}
      </div>
      {edit && <Editor {...{ call, catalog, docs, edit }} close={() => modify(undefined)} saved={save} />}
      {removing && display?.custom && (
        <Modal className="aes-picker" label="删除自定义风格" close={() => remove(false)} blockClose={busy}>
          <div className="aes-color-panel">
            <strong>删除「{display.name}」？</strong>
            <p>同一 DSH 实例的所有使用者都会失去此风格，已生成的卡片保持原样。</p>
            {error && (
              <p role="alert" className="aes-error">
                {error}
              </p>
            )}
            <div className="aes-inline">
              <button className="aes-btn" type="button" onClick={() => remove(false)} disabled={busy}>
                取消
              </button>
              <button
                className="aes-btn aes-danger"
                type="button"
                onClick={() => void perform(erase)}
                disabled={busy}
              >
                确认删除
              </button>
            </div>
          </div>
        </Modal>
      )}
    </Modal>
  )
}
