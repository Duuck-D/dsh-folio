import * as React from 'react'
import { collecting, preloadRevision, rendering, reusing, themes } from './assets.ts'
import { Icon } from './icon.tsx'
import { Boundary } from './boundary.ts'
import { usePopover } from './popover.ts'
import type { Session } from './session.ts'
import type { Selection } from './selection.ts'
import { fingerprint, type Candidate, type Scope } from './registry.ts'
import type { MaterialProps, ReuseRequest } from '../core/reuse.ts'

interface Span {
  start: number
  end: number
  draftRev: number
}
interface InputState {
  draft: string
  draftRev: number
  phase: string
  occurrences?: readonly unknown[]
}
export interface Composer {
  workspace?: { openSession(id: string): void }
  inputActions?: {
    captureInsertion(): Span
    insertText(text: string, span: Span): boolean
    persistDraft?(): void
  }
  useInput?: <T>(select: (state: InputState) => T) => T
  useSessions?: <T>(
    select: (state: {
      byId: Record<string, { title?: string; projectionValues?: { agentPreset?: string } }>
    }) => T,
  ) => T
}

interface Ports {
  selection: Selection
  session: Session
}

function Menu({
  anchor,
  close,
  run,
}: {
  anchor: React.RefObject<HTMLElement>
  close: () => void
  run: (mode: ReuseRequest['mode']) => void
}) {
  const popup = usePopover(anchor, close)
  React.useLayoutEffect(() => {
    popup.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [popup])
  return (
    <div ref={popup} className="vcp-popup vcp-picker vcp-reuse-menu" role="group" aria-label="复用卡片">
      {(['next', 'revise', 'collect', 'template', 'quote'] as const).map((mode, i) => (
        <button type="button" key={mode} data-reuse={mode} onClick={() => run(mode)}>
          {['做下一期', '局部创作', '存入作品库', '保存为模板', '引用此卡'][i]}
          <Icon
            name={
              mode === 'next'
                ? 'plus'
                : mode === 'revise'
                  ? 'spark'
                  : mode === 'collect'
                    ? 'folder'
                    : mode === 'quote'
                      ? 'edit'
                      : 'stack'
            }
          />
        </button>
      ))}
    </div>
  )
}
export function ReuseButton({
  selection,
  card,
  disabled,
}: {
  selection: Selection
  card: Candidate
  disabled: boolean
}) {
  const bot = React.useSyncExternalStore(
    selection.registry.subscribe,
    () => !!card.scope && selection.isBot(card.scope),
  )
  if (bot) return null
  return <AvailableButton {...{ selection, card, disabled }} />
}
function AvailableButton({
  selection,
  card,
  disabled,
}: {
  selection: Selection
  card: Candidate
  disabled: boolean
}) {
  const [open, toggle] = React.useState(false)
  const anchor = React.useRef<HTMLButtonElement>(null)
  const close = () => toggle(false)
  return (
    <>
      <button
        ref={anchor}
        type="button"
        className="vcp-use"
        data-action="reuse"
        disabled={disabled}
        title="复用卡片"
        aria-label="复用卡片"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Icon name="stack" size={15} />
        <span>复用</span>
      </button>
      {open && !disabled && (
        <Menu
          anchor={anchor}
          close={close}
          run={mode => {
            close()
            anchor.current?.focus({ preventScroll: true })
            if (card.scope && selection.registry.find(card))
              selection.openReuse({ card, scope: card.scope, mode })
          }}
        />
      )}
    </>
  )
}

// A fallback directory can itself be a modal. Keep cancel and retry in the
// top layer, accessible even if the optional editor chunk never arrives.
function Notice({ error, again, close }: { error: string; again?: () => void; close: () => void }) {
  const dialog = React.useRef<HTMLDialogElement>(null)
  React.useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="vcp-compare-hint vcp-reuse-notice"
      aria-label="复用卡片"
      ref={dialog}
      onCancel={e => {
        e.preventDefault()
        close()
      }}
      onClick={e => e.stopPropagation()}
    >
      <span role="status">{error || '正在准备静态副本…'}</span>
      {error && again && (
        <button type="button" onClick={again}>
          重试
        </button>
      )}
      <button type="button" onClick={close}>
        关闭
      </button>
    </dialog>
  )
}
type Loaded = Pick<MaterialProps, 'access' | 'engine' | 'catalog'> & {
  Workbench: typeof import('../reuse/index.tsx').Workbench
}
function Panel({
  selection,
  session,
  request,
  composer,
}: { request: ReuseRequest; composer?: Composer } & Ports) {
  const [view, set] = React.useState<Loaded>()
  const [error, fail] = React.useState('')
  const [retry, again] = React.useReducer(x => x + 1, 0)
  const { desk, library, navigation } = selection
  const { scope } = request
  const life = React.useRef(new AbortController())
  const state = composer?.useInput?.(input => input)
  const archive =
    request.mode === 'workspace' ||
    request.mode === 'collect' ||
    request.mode === 'collection' ||
    request.mode === 'revise'
  const sessions = composer?.useSessions?.(s => (archive ? s.byId : undefined))
  const sessionTitle =
    request.mode === 'collect' && typeof scope === 'string' ? sessions?.[scope]?.title : undefined
  const catalog = React.useRef(sessions)
  const latest = React.useRef(state)
  React.useLayoutEffect(() => {
    latest.current = state
    catalog.current = sessions
  }, [state, sessions])
  React.useLayoutEffect(() => {
    if (life.current.signal.aborted) life.current = new AbortController()
    const current = life.current
    return () => current.abort()
  }, [])
  React.useEffect(() => {
    let live = true
    fail('')
    if (request.mode === 'revise') preloadRevision(life.current.signal)
    Promise.all([archive ? collecting() : reusing(), rendering(), themes(), library.access(scope)]).then(
      ([{ Workbench }, engine, catalog, access]) => {
        if (!live || request !== desk.get()) return
        if (access.blocked) return fail(archive ? '此会话不支持作品库。' : '此会话不支持复用或引用卡片。')
        if (archive && (!access.libraryId || access.problem))
          return fail(access.problem || '无法确认当前实例，请检查连接后重新打开作品库。')
        set({ Workbench, engine, catalog, access })
      },
      () => {
        if (live) fail(archive ? '未能加载作品库，请检查连接后重试。' : '未能加载编辑器，请检查连接后重试。')
      },
    )
    return () => {
      live = false
    }
  }, [retry, scope, request, library, desk, archive])
  // Match only against the host's already visible session list. No additional
  // history lookup, stored session IDs or title-based fallback.
  function sourceSession(digest: string) {
    const workspace = composer?.workspace
    if (!workspace?.openSession || !view?.access.libraryId) return
    function resolve(rows: typeof sessions) {
      if (!rows) return
      const matches = Object.keys(rows).filter(id => fingerprint(id) === digest)
      if (matches.length !== 1) return
      const id = matches[0]
      if (
        id === scope ||
        selection.isBot(id) ||
        /^aurabot(?:-|$)/i.test(rows[id]?.projectionValues?.agentPreset || '')
      )
        return
      return id
    }
    const id = resolve(sessions)
    if (!id) return
    const libraryId = view.access.libraryId
    const version = library.version
    return async (signal: AbortSignal) => {
      const ready = () =>
        !signal.aborted &&
        !life.current.signal.aborted &&
        request === desk.get() &&
        version === library.version &&
        navigation.isCurrent(scope) &&
        !selection.isBot(scope) &&
        session.snapshot.render &&
        id === resolve(catalog.current)
      if (!ready()) return false
      try {
        const access = await session.call('reuse-access', { sessionId: id }, signal)
        if (!ready() || access.blocked !== false || access.libraryId !== libraryId) return false
        workspace.openSession(id)
        if (request === desk.get()) desk.close()
        return true
      } catch {
        return false
      }
    }
  }
  function prepareInsert(text: string) {
    const api = composer?.inputActions
    if (!text.trim() || !view?.access.libraryId || !api) return
    const version = library.version
    // Capture before the asynchronous audience check. A valid end position
    // in a newer revision is not permission to write into that new draft.
    const read = () => {
      const input = latest.current
      if (
        !input ||
        input.phase !== 'plain' ||
        typeof input.draft !== 'string' ||
        !Number.isSafeInteger(input.draftRev) ||
        input.occurrences?.length ||
        request !== desk.get() ||
        version !== library.version ||
        life.current.signal.aborted ||
        !session.snapshot.render ||
        !navigation.isCurrent(scope) ||
        selection.isBot(scope)
      )
        return
      const { start, end, draftRev } = api.captureInsertion()
      if (draftRev !== input.draftRev || start !== end || end !== input.draft.length) return
      return { draft: input.draft, span: { start, end, draftRev } }
    }
    const captured = read()
    if (!captured) return
    return () => {
      const live = read()
      if (!live || live.draft !== captured.draft || live.span.draftRev !== captured.span.draftRev) return false
      if (!api.insertText((captured.draft ? '\n\n' : '') + text, captured.span)) return false
      try {
        api.persistDraft?.()
      } catch {
        /* The edit already succeeded. Never insert twice. */
      }
      return true
    }
  }
  if (!view) return <Notice error={error} again={again} close={desk.close} />
  return (
    <Boundary
      version={String(retry)}
      fallback={() => <Notice error="无法解析这张卡片，原消息保持不变。" close={desk.close} />}
    >
      <view.Workbench
        {...view}
        {...{ selection, request, prepareInsert, sessionTitle, sourceSession }}
        call={session.call}
        close={desk.close}
        signal={life.current.signal}
      />
    </Boundary>
  )
}

export function ReuseHost({
  selection,
  session,
  scope,
  card,
  composer,
}: { scope?: Scope; card?: Candidate; composer?: Composer } & Ports) {
  const { desk } = selection
  const [key] = React.useState(() => Symbol())
  React.useLayoutEffect(() => {
    if (card) return () => desk.detachCard(card.id)
    if (scope) return desk.register(scope, key)
  }, [card, desk, scope, key])
  const request = React.useSyncExternalStore(desk.subscribe, () => desk.forHost(key, scope, card?.id))
  return request ? <Panel key={request.mode} {...{ selection, session, request, composer }} /> : null
}
