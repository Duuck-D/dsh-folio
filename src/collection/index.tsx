import * as React from 'react'
import { useDialog } from '../client/dialog.ts'
import { Cover, Icon } from '../client/icon.tsx'
import { fingerprint } from '../client/registry.ts'
import { errorText } from '../core/model.ts'
import type { CardFrame } from '../core/ports.ts'
import { sameTemplate } from '../core/reuse.ts'
import { Workspace, History, familyOf } from './workspace.tsx'
import { Backup } from './backup.tsx'
import { Album } from './album.tsx'
import { Collage } from './collage.tsx'
import { Detail } from './detail.tsx'
import { Revision } from './revise.tsx'
import { Gallery } from './gallery.tsx'
import { Presentation } from './presentation.tsx'
import { initialFilter, locateWork, workSeries } from './model.ts'
import { draftWork, plainFrame, type CollectionProps } from './snapshot.ts'
import { CollectionStore, workVersion } from './store.ts'
import { Trends } from './trends.tsx'
import type { Work } from './types.ts'
import css from './collection.css'

type Page =
  | { type: 'gallery' }
  | { type: 'backup' }
  | { type: 'workspace'; initial?: Work }
  | { type: 'history'; work: Work }
  | { type: 'collect'; work: Work; frame: CardFrame }
  | { type: 'view'; work: Work }
  | { type: 'revise'; work: Work; frame: CardFrame; stored: boolean }
  | { type: 'trend' | 'collage' | 'presentation' | 'album'; items: Work[]; focus: Work; returnTo?: Work }
const titles = {
  gallery: '作品库',
  workspace: '画页工作室',
  history: '设计历史',
  backup: '备份与恢复',
  album: '作品集',
  collect: '存入作品库',
  view: '查看作品',
  revise: '局部创作',
  trend: '多期趋势',
  collage: '拼成长图',
  presentation: '多卡演示',
}

export function Workbench(props: CollectionProps) {
  const { request, access, engine, catalog, call, selection, close, signal } = props
  const scope = String(request.scope)
  const current = fingerprint(scope)
  const [version] = React.useState(selection.library.version)
  const [problem, fail] = React.useState('')
  const [list, set] = React.useState<Work[]>()
  const [damaged, setDamaged] = React.useState(0)
  const [message, report] = React.useState('')
  const [filter, search] = React.useState(initialFilter)
  const [page, turn] = React.useState(0)
  const [selected, choose] = React.useState<string[]>([])
  const [draft] = React.useState(() => {
    if (request.mode !== 'collect' && request.mode !== 'revise') return
    try {
      return draftWork(props)
    } catch (e) {
      return { error: errorText(e, '无法保留这张卡片的静态版式。') }
    }
  })
  const [view, show] = React.useState<Page>(() =>
    draft && 'work' in draft && draft.work
      ? request.mode === 'revise'
        ? { type: 'revise', work: draft.work, frame: draft.frame, stored: false }
        : { type: 'collect', work: draft.work, frame: draft.frame }
      : request.mode === 'workspace'
        ? { type: 'workspace' }
        : { type: 'gallery' },
  )
  const offset = React.useRef(0)
  const serial = React.useRef(0)
  const returnToStage = React.useRef(false)
  const currentView = React.useRef(view)
  currentView.current = view
  const back = () => {
    if (view.type === 'gallery' || view.type === 'collect') close()
    else if (view.type === 'history') show({ type: 'view', work: view.work })
    else if (view.type === 'workspace' && view.initial) show({ type: 'view', work: view.initial })
    else if (view.type === 'revise') {
      if (view.stored) show({ type: 'view', work: view.work })
      else close()
    } else if (view.type === 'trend' && view.returnTo) show({ type: 'view', work: view.returnTo })
    else {
      returnToStage.current = view.type === 'presentation'
      show({ type: 'gallery' })
    }
  }
  const dialog = useDialog(back)
  const active = React.useCallback(
    () =>
      !signal.aborted &&
      selection.library.version === version &&
      !selection.isBot(scope) &&
      selection.navigation.isCurrent(scope),
    [signal, version, selection, scope],
  )
  const authorize = React.useCallback(async () => {
    if (!active() || !access.libraryId) throw Error('实例或会话已切换。')
    const confirmed = await selection.library.access(scope)
    if (
      !active() ||
      confirmed.blocked ||
      confirmed.problem ||
      confirmed.libraryId !== access.libraryId ||
      confirmed.scope !== scope
    ) {
      // A late response can deny one operation while a newer authorization
      // has already succeeded. Only the current audience can close the work.
      const latest = selection.library.status(scope)
      if (
        !signal.aborted &&
        (latest?.blocked || (!!latest?.libraryId && latest.libraryId !== access.libraryId))
      )
        close()
      throw Error('无法确认当前实例，请检查连接后重试。')
    }
  }, [scope, active, access.libraryId, selection, signal, close])
  const connection = React.useRef<CollectionStore>()
  const displayed = React.useRef<number>()
  const originals = React.useRef(new Map<string, Work>())
  React.useLayoutEffect(() => {
    const store = (connection.current = new CollectionStore(call, access, authorize, signal, false))
    return () => {
      store.close()
      displayed.current = undefined
      connection.current = undefined
    }
  }, [call, access, authorize, signal])
  const read = React.useCallback(
    async (work: Work, preview = false) => {
      if (!active()) throw Error('会话已切换。')
      // A root may have a display-only issue inferred from a child.
      const row = originals.current.get(work.id)
      if (!row || workVersion(row) !== workVersion(work)) throw Error('作品已更改，请刷新后重试。')
      const store = connection.current!
      const frame = await (preview ? store.readPreview(row) : store.read(row))
      if (!active()) throw Error('会话已切换。')
      return plainFrame(engine, frame).frame
    },
    [engine, active],
  )
  const readPreview = React.useCallback((work: Work) => read(work, true), [read])
  const refresh = React.useCallback(
    async (reauthenticate: boolean | 'visible' = true, saved = false) => {
      const id = ++serial.current
      try {
        if (reauthenticate) await authorize()
        // Starting from a message does not need to open or scan the
        // instance library. The first write is the explicit Save action.
        const page = currentView.current
        if (page.type === 'revise' && !page.stored && !saved) {
          if (active() && serial.current === id) fail('')
          return
        }
        if (!active() || serial.current !== id) return
        const store = connection.current!
        // Compare with the actual displayed list. A superseded read or a
        // pending post-save refresh may already have advanced the store.
        const before = displayed.current
        if (reauthenticate === 'visible' && before !== undefined) {
          const { revision, domains } = await store.vaultRead({ op: 'revision' })
          if (!active() || serial.current !== id) return
          if (revision === before || (revision > before && domains && domains.works <= before)) return
        }
        const { works: next, damaged, revision } = await store.listWithStatus()
        if (!active() || serial.current !== id) return
        displayed.current = revision
        const existing = new Map(next.map(work => [work.id, work]))
        set(next)
        setDamaged(damaged)
        choose(prev => prev.filter(w => existing.has(w)))
        const mode = currentView.current
        if (
          ((mode.type === 'collage' || mode.type === 'trend' || mode.type === 'presentation') &&
            mode.items.some(w => workVersion(existing.get(w.id)) !== workVersion(w))) ||
          (mode.type === 'revise' &&
            mode.stored &&
            workVersion(existing.get(mode.work.id)) !== workVersion(mode.work))
        ) {
          show({ type: 'gallery' })
          report('所选作品已更改，请重新打开。')
        }
        fail('')
      } catch (e) {
        if (active() && serial.current === id) {
          displayed.current = undefined
          originals.current.clear()
          set(undefined)
          setDamaged(0)
          choose([])
          fail(errorText(e, '暂时无法读取作品库。'))
        }
      }
    },
    [authorize, active],
  )
  React.useEffect(() => {
    const changed = () => void refresh()
    const unsubscribe = connection.current!.subscribe(changed)
    void refresh(false)
    return () => {
      serial.current++
      unsubscribe()
    }
  }, [refresh, call, access])
  // Own the visibility event here instead of also polling the store. A
  // message draft has no list watcher, and equal revisions do not prove access.
  React.useEffect(() => {
    const visible = () => {
      if (document.visibilityState === 'visible') void refresh('visible')
    }
    document.addEventListener('visibilitychange', visible)
    return () => document.removeEventListener('visibilitychange', visible)
  }, [refresh])
  React.useLayoutEffect(() => {
    const target = dialog.current!
    const restore = view.type === 'gallery' && returnToStage.current
    returnToStage.current = false
    if (!matchMedia('(pointer:coarse)').matches)
      target
        .querySelector<HTMLElement>(
          view.type === 'presentation'
            ? '[data-stage=start]'
            : view.type === 'gallery'
              ? restore
                ? '[data-library=presentation]:enabled'
                : '[data-library=search]'
              : view.type === 'collect'
                ? '[data-library=name]'
                : '[data-library=back]',
        )
        ?.focus({ preventScroll: true })
  }, [view, !!list])
  React.useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => report(''), 3600)
    return () => clearTimeout(timer)
  }, [message])
  originals.current = React.useMemo(() => new Map((list || []).map(w => [w.id, w])), [list])
  const works = React.useMemo(() => workSeries(list || []), [list])
  const verifyCopies = React.useCallback(
    async (items: Work[], intent: AbortSignal) => {
      intent.throwIfAborted()
      if (!active()) throw Error('会话已切换。')
      try {
        await connection.current!.verifyCopies(items, intent)
      } catch (e) {
        // An interrupted slide export reports the conflict in-place. Do not
        // close an ongoing presentation just to refresh the gallery.
        if (active() && !intent.aborted && currentView.current.type !== 'presentation') void refresh(false)
        throw e
      }
      intent.throwIfAborted()
      if (!active()) throw Error('会话已切换。')
    },
    [active, refresh],
  )
  const viewer = { engine, catalog, call, read, readPreview, verifyCopies }
  function open(work: Work) {
    const original = list?.find(w => w.id === work.id)
    if (original) show({ type: 'view', work: original })
  }
  function trend(work: Work) {
    const focus = works.find(row => row.id === work.id)
    if (!focus?.series) return
    show({
      type: 'trend',
      items: works.filter(w => w.series === focus.series),
      focus,
      returnTo: view.type === 'view' ? work : undefined,
    })
  }
  function compose(type: 'collage' | 'presentation' | 'album') {
    const items = selected.map(id => works.find(row => row.id === id)).filter((w): w is Work => !!w)
    report('')
    if (items.length > 1) show({ type, items, focus: items[0] })
  }
  function locate(work: Work) {
    const resolved = locateWork(
      work,
      scope,
      selection.registry.entries(scope).map(row => row.card),
      selection.library.saved(scope),
      list,
    )
    if (!resolved) return false
    if (resolved.edition) {
      close()
      selection.openReuse({ mode: 'view', scope, card: resolved })
    } else {
      if (!selection.trace(resolved)) return false
      close()
    }
    return true
  }
  async function save(work: Work, intent: AbortSignal, frame?: CardFrame) {
    const store = connection.current!
    const editing = view.type === 'revise'
    const base = editing && view.stored ? view.work : undefined
    const updated = frame ? await store.add(work, frame, intent, base) : await store.update(work, intent)
    if (!active()) return
    if (intent.aborted) return refresh(false)
    serial.current++
    set(previous => [updated, ...(previous || []).filter(w => w.id !== updated.id)])
    if (frame) {
      search(initialFilter)
      turn(0)
      offset.current = 0
    }
    show(editing ? { type: 'view', work: updated } : { type: 'gallery' })
    report(editing ? '新版已存入作品库，原卡保持不变。' : frame ? '已存入作品库' : '作品信息已更新')
    // A direct revision has no library index until the first successful save.
    void refresh(false, editing)
  }
  async function storeDesign(work: Work, intent: AbortSignal, frame: CardFrame, base?: Work) {
    const stored = await connection.current!.add(work, frame, intent, base)
    if (!active() || intent.aborted) return stored
    serial.current++
    set(rows => [stored, ...(rows || []).filter(w => w.id !== stored.id)])
    report('已保存到作品库')
    void refresh(false)
    return stored
  }
  async function remove(work: Work, intent: AbortSignal) {
    await connection.current!.remove(work, intent)
    if (!active()) return
    if (intent.aborted) return refresh(false)
    serial.current++
    set(previous => previous?.filter(w => w.id !== work.id))
    choose(previous => previous.filter(id => id !== work.id))
    show({ type: 'gallery' })
    report('已删除库内副本，原卡保持不变。')
    void refresh(false)
  }
  const Tool = view.type === 'trend' ? Trends : Collage
  const label = titles[view.type]
  const library = view.type === 'gallery'
  const invalid = draft && 'error' in draft && draft.error
  return (
    <dialog
      data-folio-dialog=""
      className="vcp-collection"
      ref={dialog}
      aria-label={label}
      data-page={view.type}
      onClick={e => e.stopPropagation()}
      onKeyDown={e => e.stopPropagation()}
      onCancel={e => {
        e.preventDefault()
        back()
      }}
    >
      <style>{css}</style>
      <header className="fl-head">
        {library || view.type === 'collect' || (view.type === 'revise' && !view.stored) ? (
          <Cover size={24} />
        ) : (
          <button type="button" data-library="back" aria-label="返回" onClick={back}>
            <Icon name="next" size={17} />
          </button>
        )}
        <strong>{label}</strong>
        {library && list && <small data-library="count">{list.length}</small>}
        <span title="保存在当前 DSH 实例中，能使用作品库的人都可以查看、修改或删除作品。">
          <Icon name="shield" size={15} />
          实例保存 · 共享访问
        </span>
        {library && list && (
          <>
            <button type="button" data-library="workspace" onClick={() => show({ type: 'workspace' })}>
              <Icon name="edit" />
              工作室
            </button>
            <button type="button" data-library="backup" onClick={() => show({ type: 'backup' })}>
              <Icon name="export" />
              备份与恢复
            </button>
          </>
        )}
        <button type="button" data-library="close" aria-label="关闭作品库" onClick={close}>
          <Icon name="close" size={18} />
        </button>
      </header>
      <div className="fl-body">
        {problem && !invalid && (
          <div role="alert" className="fl-empty">
            <Icon name="shield" size={26} />
            <p>{problem}</p>
            <button type="button" data-library="retry" onClick={() => void refresh()}>
              <Icon name="refresh" />
              重新读取
            </button>
          </div>
        )}
        {invalid ? (
          <div role="alert" className="fl-empty">
            {invalid}
          </div>
        ) : view.type === 'revise' ? (
          <Revision
            key={view.work.id}
            {...{ engine, catalog, call, signal, save, back }}
            stored={view.stored}
            paused={!!problem}
            libraryId={access.libraryId!}
            sessionId={scope}
            original={view.work}
            frame={view.frame}
            authorize={async () => {
              await authorize()
              if (view.stored) await read(view.work)
            }}
          />
        ) : problem ? null : !list ? (
          <div className="fl-empty" role="status">
            正在读取作品库…
          </div>
        ) : view.type === 'backup' ? (
          <Backup
            {...{ engine, access, signal, authorize, selected, damaged }}
            items={list}
            store={connection.current!}
            refresh={() => refresh()}
          />
        ) : view.type === 'workspace' ? (
          <Workspace
            {...viewer}
            {...{ signal, authorize, back, list }}
            libraryId={access.libraryId!}
            sessionId={scope}
            templates={selection.library.templates(access)}
            initial={view.initial}
            apply={template => {
              if (!selection.library.templates(access).some(item => sameTemplate(item, template))) {
                void refresh(false)
                throw Error('模板已删除或更改，请重新选择。')
              }
              close()
              selection.openReuse({ mode: 'shelf', scope, template })
            }}
            save={storeDesign}
          />
        ) : view.type === 'history' ? (
          <History
            {...{ viewer, signal, authorize }}
            original={view.work}
            items={list}
            save={storeDesign}
            open={work => show({ type: 'view', work })}
          />
        ) : view.type === 'album' ? (
          <Album
            {...viewer}
            {...{ signal, authorize, back, refresh }}
            items={view.items}
            latest={works}
            focus={view.focus}
            onOrder={choose}
          />
        ) : view.type === 'gallery' ? (
          <Gallery
            {...{ viewer, current, filter, search, page, turn, selected, choose, open, compose, offset }}
            items={works}
            compare={trend}
            refresh={() => void refresh()}
          />
        ) : view.type === 'collect' || view.type === 'view' ? (
          <Detail
            key={view.type + view.work.id + workVersion(view.work)}
            original={view.work}
            {...{ selection, scope, close }}
            extra={
              <div className="fl-tools">
                <button
                  type="button"
                  data-library="edit-work"
                  onClick={() => show({ type: 'workspace', initial: view.work })}
                >
                  <Icon name="edit" />
                  工作室
                </button>
                {familyOf(view.work, list).length > 1 && (
                  <button
                    type="button"
                    data-library="history"
                    onClick={() => show({ type: 'history', work: view.work })}
                  >
                    <Icon name="compare" />
                    设计历史
                  </button>
                )}
              </div>
            }
            revise={frame => show({ type: 'revise', work: view.work, frame, stored: true })}
            initial={view.type === 'collect' ? view.frame : undefined}
            latest={list.find(w => w.id === view.work.id)}
            {...{ viewer, authorize, save, remove, locate, open, back, current }}
            visit={
              view.work.origin && view.work.origin.scope !== current
                ? props.sourceSession?.(view.work.origin.scope)
                : undefined
            }
            items={list}
            trend={works.find(row => row.id === view.work.id)?.series ? () => trend(view.work) : undefined}
          />
        ) : view.type === 'presentation' ? (
          <Presentation
            {...viewer}
            {...{ signal, authorize, back }}
            items={view.items}
            focus={view.focus}
            onOrder={choose}
          />
        ) : (
          <Tool {...viewer} {...{ signal, authorize, back }} items={view.items} focus={view.focus} />
        )}
      </div>
      {message && (
        <div className="fl-toast" role="status">
          {message}
        </div>
      )}
    </dialog>
  )
}
