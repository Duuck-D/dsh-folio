import * as React from 'react'
import { themeText } from '../core/messages.ts'
import type { Catalog, Report, Runtime, RenderModule, ExportModule } from '../core/ports.ts'
import { bareChart, needsScript, requestedTheme } from '../core/segments.ts'
import { errorText, type Call, type PersonalTheme } from '../core/model.ts'
import { useSession, type Session } from './session.ts'
import { Icon, type Glyph } from './icon.tsx'
import { Paper, Sandbox, type Handle } from './surface.tsx'
import { rendering, exporting, themes } from './assets.ts'
import { useFullView } from './viewport.tsx'
import { sourceFloor, holdReaderRow } from './reader-layout.ts'
import { usePopover } from './popover.ts'
import { ReuseButton, ReuseHost } from './reuse.tsx'
import type { Candidate, Selection } from './selection.ts'

async function copySource(source: string) {
  try {
    await navigator.clipboard.writeText(source)
    return
  } catch {
    /* permissions may be restricted on HTTP */
  }
  const previous = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none'
  textarea.value = source
  document.body.append(textarea)
  try {
    textarea.select()
    if (!document.execCommand('copy')) throw Error('请打开源码后手动复制')
  } finally {
    textarea.remove()
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
  }
}

type Engine = { paper: RenderModule } | { sandbox: ExportModule; themed: boolean }
const pending: Report = { theme: '', title: '', warnings: [] }
let serial = 0
interface Props {
  card: Candidate
  selection: Selection
  session: Session
  runtime: Runtime
  source: string
  page: boolean
  running: boolean
  complete: boolean
}
interface Choice {
  slug: string
  personal?: { label: string; css: string }
}
interface MenuProps {
  anchor: React.RefObject<HTMLButtonElement>
  current: string
  call: Call
  onClose: () => void
  select: (choice: Choice, catalog: Catalog) => void
}
function ThemeMenu({ anchor, current, onClose, select, call }: MenuProps) {
  const [mine, list] = React.useState<PersonalTheme[]>([])
  const popup = usePopover(anchor, onClose)
  const [catalog, setCatalog] = React.useState<Catalog>()
  const [failed, fail] = React.useState(false)
  React.useEffect(() => {
    let live = true
    themes().then(
      m => {
        if (live) setCatalog(m)
      },
      () => {
        if (live) fail(true)
      },
    )
    // Fetch local names and visual parameters only when the reader opens this menu.
    call('personal-themes').then(
      ({ styles }) => {
        if (live && Array.isArray(styles)) list(styles)
      },
      () => {},
    )
    return () => {
      live = false
    }
  }, [call])
  return (
    <div ref={popup} className="vcp-popup vcp-picker" aria-label={themeText.picker} role="group">
      <strong>{themeText.currentCard}</strong>
      {!catalog ? (
        <span>{failed ? themeText.retry : themeText.loading}</span>
      ) : (
        <>
          <button type="button" aria-pressed={!current} onClick={() => select({ slug: '' }, catalog)}>
            {themeText.original}
            {!current && <Icon name="check" />}
          </button>
          {mine.length > 0 && (
            <>
              <strong>{themeText.personal}</strong>
              {mine.map(({ slug, name, visual, fontCats }) => (
                <button
                  type="button"
                  key={slug}
                  data-personal={slug}
                  aria-pressed={current === slug}
                  title={name}
                  onClick={() =>
                    select(
                      {
                        slug,
                        personal: { label: name, css: catalog.previewCss(slug, visual, 'vcp-root', fontCats) },
                      },
                      catalog,
                    )
                  }
                >
                  <i
                    style={{ background: `linear-gradient(120deg,${visual.paper} 45%,${visual.accent} 45%)` }}
                  />
                  <span>{name}</span>
                  {slug === current && <Icon name="check" />}
                </button>
              ))}
              <strong>{themeText.builtins}</strong>
            </>
          )}
          {Object.entries(catalog.builtins).map(([slug, item]) => (
            <button
              type="button"
              key={slug}
              data-theme={slug}
              aria-pressed={slug === current}
              onClick={() => select({ slug }, catalog)}
            >
              <i style={{ background: `linear-gradient(120deg,${item.paper} 45%,${item.accent} 45%)` }} />
              {item.label}
              {slug === current && <Icon name="check" />}
            </button>
          ))}
        </>
      )}
    </div>
  )
}

// Page trust never substitutes for a host audience check. The card's scope
// is assigned during registration, after its initial render. Bind approvals to
// a single mounted card and discard stale replies on any access change.
function useAutomaticScript(
  selection: Selection,
  card: Candidate,
  enabled: boolean,
  revision: number,
  refresh: number,
) {
  const { library, registry } = selection
  const version = React.useSyncExternalStore(registry.subscribe, () =>
    enabled && registry.find(card) ? library.scriptVersion(card.scope) : undefined,
  )
  const attempt = React.useMemo(
    () => (version !== undefined && typeof card.scope === 'string' ? { scope: card.scope } : undefined),
    [card, version, revision, refresh],
  )
  const [approved, approve] = React.useState<typeof attempt>()
  React.useEffect(() => {
    if (!attempt) return
    const life = new AbortController()
    void library.checkScripts(attempt.scope, life.signal).then(ok => {
      if (!life.signal.aborted && ok) approve(attempt)
    })
    return () => life.abort()
  }, [attempt, library])
  return !!attempt && approved === attempt
}

export function Card({ session, runtime, source, page, running, complete, card, selection }: Props) {
  const state = useSession(session)
  const first = React.useSyncExternalStore(selection.subscribe, selection.get)
  const selected = first?.id === card.id
  // Registration assigns scope after the render that completes a stream.
  // An unchanged final frame need not produce another renderer report.
  const pairing = React.useSyncExternalStore(
    selection.registry.subscribe,
    () => !!first && complete && first.scope === card.scope,
  )
  const shell = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const view = React.useRef<Handle>({ host: null })
  const screen = useFullView(shell)
  const [id] = React.useState(() => `vcp-msg-${++serial}`)
  const [engine, setEngine] = React.useState<Engine>()
  const [catalog, setCatalog] = React.useState<Catalog>()
  const [choice, style] = React.useState<Choice>({ slug: '' })
  const { slug: override, personal } = choice
  const [picker, open] = React.useState(false)
  const [failed, fail] = React.useState(false)
  const [revision, reload] = React.useReducer(x => x + 1, 0)
  const [original, keepOriginal] = React.useState<string>()
  const [sourceHeight, setSourceHeight] = React.useState<number>()
  const code = sourceHeight !== undefined
  const [report, feedback] = React.useState<Report>(pending)
  const [status, notice] = React.useState('')
  const [busy, wait] = React.useState(false)
  const [local, grant] = React.useState<{ id: symbol; revision: number; run: boolean }>()
  const scripted = needsScript(source)
  const canRun = scripted && complete && !running && state.render && !state.disposed
  const permission = local?.id === card.id && local.revision === state.revision ? local.run : undefined
  const automatic = useAutomaticScript(
    selection,
    card,
    canRun && state.trusted && permission === undefined,
    state.revision,
    revision,
  )
  const interactive = canRun && (permission ?? automatic)
  // Local SVG paint references and embedded data don't make a request.
  // Running scripts can create additional images after the initial render.
  const network =
    interactive ||
    /(?:\s(?:src|poster|background)\s*=|<(?:image|use|feimage)\b[^<>]*\bhref\s*=|\b(?:url|image-set)\s*\()(?!\s*(?:['"]\s*)?(?:#|data:|blob:|about:blank))/i.test(
      source,
    )
  const link = report.externalLink || /<(?:a|area)\b[^<>]*\bhref\s*=\s*(?:['"]\s*)?https?:\/\//i.test(source)
  const fields = /<(?:input|textarea|select)\b/i.test(source)
  const risk = [
    network ? '外部图片等资源可能自动联网。' : link && '点击外部链接将访问其他网站。',
    interactive
      ? '下载的 HTML 保留交互脚本，再次打开时会在隔离框中运行。'
      : fields && '下载的 HTML 可能包含当前输入值和勾选状态，分享前请检查。',
  ]
    .filter(Boolean)
    .join('')
  const wantsTheme = !!requestedTheme(source) || (!interactive && bareChart(source))
  const job = React.useRef<AbortController>()
  const [request, setRequest] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!canRun || local?.id !== card.id || local?.revision !== state.revision) grant(undefined)
  }, [card.id, canRun, state.revision, local])
  React.useLayoutEffect(() => {
    job.current?.abort()
    wait(false)
    notice('')
    return () => job.current?.abort()
  }, [source, revision, interactive, choice, original, state.instance])

  React.useEffect(() => {
    let live = true
    fail(false)
    const get = interactive
      ? exporting().then(sandbox => ({ sandbox, themed: wantsTheme }))
      : rendering().then(paper => ({ paper }))
    const palette = wantsTheme ? themes().catch(() => undefined) : undefined
    Promise.all([get, palette]).then(
      ([next, list]) => {
        if (!live) return
        if (wantsTheme) setCatalog(list)
        setEngine(next)
      },
      () => {
        if (live) fail(true)
      },
    )
    return () => {
      live = false
    }
  }, [interactive, wantsTheme, request])
  React.useEffect(() => {
    if (!status || busy) return
    const timer = setTimeout(() => notice(''), 3200)
    return () => clearTimeout(timer)
  }, [status, busy])

  const desktop =
    complete && !running && !page && !scripted && !override
      ? original === source
        ? 'original'
        : 'auto'
      : undefined
  const frame = React.useMemo<Candidate['frame']>(
    () => ({ source, page, streaming: running, override, personal, catalog, desktop }),
    [source, page, running, override, personal, catalog, desktop],
  )
  const canReply = () =>
    complete &&
    !running &&
    !!card.scope &&
    !!selection.registry.find(card)?.anchor.isConnected &&
    selection.navigation.isCurrent(card.scope) &&
    !selection.isBot(card.scope) &&
    session.snapshot.instance === state.instance
  const common = { frame, view, id, runtime, report: feedback, canReply }
  const surfaceKey = state.instance + ':' + revision
  React.useLayoutEffect(() => {
    card.frame = frame
    card.title = report.title.slice(0, 100)
  }, [card, frame, report.title])
  // Never start an interactive document while its new theme is still in flight.
  // Changing srcdoc a second time would execute the same script twice.
  const ready =
    !!engine && (interactive ? 'sandbox' in engine && engine.themed === wantsTheme : 'paper' in engine)
  const retry = () => {
    feedback(pending)
    setSourceHeight(undefined)
    if (failed || report.themeState === 'unavailable') {
      setEngine(undefined)
      setRequest(n => n + 1)
    }
    reload()
  }
  async function action(kind: 'copy' | 'html' | 'png') {
    if (busy) return
    job.current?.abort()
    const task = (job.current = new AbortController())
    const current = view.current
    wait(true)
    notice(kind === 'copy' ? '正在复制…' : '正在导出…')
    try {
      if (kind === 'copy') {
        await copySource(source)
        if (!task.signal.aborted) notice('源码已复制')
      } else {
        const [api] = await Promise.all([exporting(), current.surface?.settle()])
        if (!current.host || task.signal.aborted) return
        const skipped = await api.save(current.host, kind, report.title, task.signal)
        if (!task.signal.aborted)
          notice(skipped ? '已下载，部分外部资源未嵌入' : '已下载 ' + kind.toUpperCase())
      }
    } catch (e) {
      if (!task.signal.aborted) notice('操作失败 · ' + errorText(e))
    } finally {
      if (!task.signal.aborted) wait(false)
    }
  }
  const tool = (name: Glyph, label: string, click: () => void, disabled = false, glyph: Glyph = name) => (
    <button
      type="button"
      data-action={name}
      onClick={click}
      title={name === 'html' && risk ? label + ' · ' + risk : label}
      aria-label={label}
      aria-pressed={name === 'source' ? code : name === 'expand' ? screen.full : undefined}
      disabled={disabled}
    >
      <Icon name={glyph} />
    </button>
  )
  const error = failed || report.failure
  if (error)
    return (
      <div className="vcp-failure">
        <button type="button" onClick={retry}>
          重新加载卡片
        </button>
        <details>
          <summary>查看原始 HTML</summary>
          <pre className="vcp-source">{source}</pre>
        </details>
      </div>
    )
  const theme =
    report.themeState === 'unknown' || report.themeState === 'unavailable'
      ? themeText[report.themeState]
      : report.theme
  const label = theme || (page ? '整页 HTML' : interactive ? '交互卡片' : 'HTML 卡片')
  return (
    <div
      ref={shell}
      data-folio-customized={override || picker || original === source || permission !== undefined || undefined}
      className={'vcp-shell' + (screen.full ? ' vcp-full' : '')}
      aria-busy={busy || !ready || report === pending}
    >
      <div className="vcp-bar">
        {page || interactive ? (
          <span className="vcp-kind">{label}</span>
        ) : (
          <button
            type="button"
            className="vcp-kind"
            ref={trigger}
            onClick={() => open(v => !v)}
            aria-expanded={picker}
            title={themeText.switchCard}
          >
            <span>{label}</span>
            <Icon name="down" size={13} />
          </button>
        )}
        {desktop && report.compact !== undefined && (
          <button
            type="button"
            className="vcp-layout"
            data-action="compact"
            aria-label="紧凑排版"
            aria-pressed={report.compact}
            disabled={busy || code}
            title={report.compact ? '当前为桌面紧凑排版，点击恢复原版' : '按桌面宽度紧凑排版'}
            onClick={() => keepOriginal(report.compact ? source : undefined)}
          >
            {report.compact ? '恢复原版' : '紧凑排版'}
          </button>
        )}
        {picker && !page && !interactive && (
          <ThemeMenu
            call={runtime.call}
            anchor={trigger}
            current={override}
            onClose={() => open(false)}
            select={(choice, list) => {
              setCatalog(list)
              style(choice)
              open(false)
              trigger.current?.focus({ preventScroll: true })
            }}
          />
        )}
        {complete && (
          <ReuseButton
            card={card}
            selection={selection}
            disabled={!ready || busy || screen.full || state.disposed || !state.render}
          />
        )}
        <div className="vcp-tools" role="group" aria-label="卡片工具">
          <button
            type="button"
            data-action="compare"
            aria-pressed={selected}
            aria-label={selected ? '取消基准卡' : pairing ? '与基准卡对比' : '对比'}
            data-pairing={pairing || undefined}
            title={
              !complete
                ? '完整卡片可参与对比'
                : screen.full
                  ? '退出全屏后对比'
                  : selected
                    ? '取消基准卡'
                    : pairing
                      ? '与基准卡对比'
                      : '设为基准卡，选择另一张对比'
            }
            disabled={!complete || !ready || busy || screen.full || state.disposed || !state.render}
            onMouseDown={e => {
              // A pointer-selected baseline should not pin an otherwise idle
              // history row through :focus-within. Keep keyboard focus intact.
              if (!pairing && e.button === 0) e.preventDefault()
            }}
            onClick={() => void selection.choose(card)}
          >
            <Icon name="compare" />
            <span>{selected ? '基准' : pairing ? '与基准对比' : '对比'}</span>
          </button>
          {tool(
            'source',
            code ? '返回预览' : '查看源码',
            () => {
              if (code) holdReaderRow(shell.current)
              setSourceHeight(code ? undefined : sourceFloor(shell.current))
            },
            false,
            code ? 'preview' : 'source',
          )}
          {tool('copy', '复制源码', () => void action('copy'), busy)}
          {tool('refresh', '重新渲染', retry, busy)}
          {tool('html', '下载 HTML', () => void action('html'), !ready || busy || running || code)}
          {tool('png', '下载 PNG', () => void action('png'), !ready || busy || running || code)}
          {tool(
            'expand',
            screen.full ? '退出全屏' : '全屏查看',
            () => void screen.toggle(),
            false,
            screen.full ? 'collapse' : 'expand',
          )}
        </div>
      </div>
      {screen.full && (
        <div className="vcp-zoom">
          <button type="button" aria-label="缩小" onClick={() => screen.resize(-10)}>
            <Icon name="minus" />
          </button>
          <button type="button" aria-label="还原缩放" onClick={() => screen.resize(0)}>
            {screen.zoom}%
          </button>
          <button type="button" aria-label="放大" onClick={() => screen.resize(10)}>
            <Icon name="plus" />
          </button>
        </div>
      )}
      {risk && (
        <div className="vcp-alert" data-folio-risk="" role="note" style={{ fontSize: 12, margin: '4px 0 8px' }}>
          {risk}
        </div>
      )}
      {canRun && (
        <div className="vcp-run">
          <span>{interactive ? '脚本在隔离框中运行' : '已暂停脚本，仅预览静态内容'}</span>
          <button
            type="button"
            onClick={() => grant({ id: card.id, revision: state.revision, run: !interactive })}
            title={
              interactive ? '返回静态预览' : '请先检查来源和源码。脚本在隔离框中运行，可能通过外部图片联网。'
            }
          >
            <Icon name={interactive ? 'stop' : 'play'} size={13} />
            {interactive ? '停止运行' : '仅运行此卡'}
          </button>
        </div>
      )}
      <div className="vcp-content">
        <div className="vcp-rendered" style={{ zoom: screen.zoom / 100 }} hidden={code}>
          {ready && engine ? (
            'paper' in engine ? (
              <Paper key={surfaceKey} {...common} engine={engine.paper} />
            ) : (
              <Sandbox key={surfaceKey} {...common} engine={engine.sandbox} />
            )
          ) : (
            <div className="vcp-wait">正在排版…</div>
          )}
        </div>
        {code && (
          <pre
            className="vcp-source"
            tabIndex={0}
            style={
              sourceHeight && !screen.full ? { minHeight: 'min(' + sourceHeight + 'px, 64dvh)' } : undefined
            }
          >
            {source}
          </pre>
        )}
      </div>
      {report.warnings.length > 0 && (
        <div className="vcp-warning">{report.warnings.join('、')}未加载，可重新渲染</div>
      )}
      <span className="vcp-status" role="status">
        {status}
      </span>
      {complete && <ReuseHost {...{ card, session, selection }} />}
    </div>
  )
}
