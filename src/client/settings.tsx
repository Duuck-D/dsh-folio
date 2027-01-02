import * as React from 'react'
import type { StudioProps } from '../core/studio.ts'
import type { Catalog } from '../core/ports.ts'
import { useSession, type Session, type State, type Setting } from './session.ts'
import { themes, studio } from './assets.ts'
import { Cover, Icon } from './icon.tsx'
import { usePopover } from './popover.ts'
import { Boundary } from './boundary.ts'
import { Sheet } from './directory.tsx'
import type { Selection } from './selection.ts'
import type { Scope } from './registry.ts'
import { ReuseHost, type Composer } from './reuse.tsx'

interface PanelProps {
  selection: Selection
  scope: Scope
  session: Session
  current: State
  anchor: React.RefObject<HTMLButtonElement>
  close: () => void
  open: () => void
  loading: boolean
  error: string
}
function Panel({ session, current, anchor, close, open, loading, error, selection, scope }: PanelProps) {
  const ref = usePopover(anchor, close)
  const { registry, navigation, library } = selection
  React.useSyncExternalStore(registry.subscribe, registry.get)
  const read = current.render && typeof scope === 'string' && !selection.isBot(scope)
  const access = library.status(scope)
  React.useEffect(() => {
    if (read) void library.access(scope)
  }, [read, library, scope, library.version])
  const loaded = registry.size(scope)
  const count =
    read && !access
      ? '读取中…'
      : access?.problem && !access.blocked
        ? '原卡 ' + loaded + ' 张'
        : loaded + library.saved(scope).length + ' 张'
  const [more, options] = React.useState(false)
  function setting(key: Setting, name: string, info: string) {
    return (
      <button
        type="button"
        className="vcp-setting"
        data-setting={key}
        role="switch"
        aria-label={name}
        aria-checked={current[key]}
        disabled={!current.render && key !== 'render'}
        onClick={() => session.toggle(key)}
      >
        <span className="vcp-setting-icon">
          <Icon name={key === 'render' ? 'preview' : key === 'trusted' ? 'shield' : 'spark'} size={17} />
        </span>
        <span className="vcp-setting-copy">
          <b>{name}</b>
          <small>{info}</small>
        </span>
        <i aria-hidden="true" />
      </button>
    )
  }
  return (
    <div
      ref={ref}
      id={__FOLIO_ID__ + '-panel'}
      className="vcp-popup vcp-settings"
      role="group"
      aria-label="画页设置"
      onClick={e => e.stopPropagation()}
    >
      <div className="vcp-head">
        <Cover />
        <strong>Folio · 画页</strong>
        <span>v{__FOLIO_VERSION__}</span>
        <button
          type="button"
          aria-expanded={more}
          title="更多操作"
          aria-label="更多操作"
          onClick={() => options(!more)}
        >
          <Icon name="more" size={18} />
        </button>
      </div>
      {more && (
        <div className="vcp-more">
          <button
            type="button"
            onClick={() => {
              void session.restore()
              options(false)
            }}
          >
            重新读取偏好
          </button>
          <button type="button" onClick={() => window.location.reload()}>
            重新加载 DSH 页面
          </button>
        </div>
      )}
      <button
        type="button"
        className="vcp-list-cards"
        data-action="directory"
        disabled={!current.render}
        onClick={() => {
          close()
          navigation.open(scope)
        }}
      >
        <Icon name="stack" size={18} />
        <span>会话卡片</span>
        <small>{count}</small>
        <Icon name="next" size={14} />
      </button>
      {read && !access?.blocked && (
        <button
          type="button"
          className="vcp-list-cards vcp-library"
          data-action="collection"
          onClick={() => {
            close()
            selection.openReuse({ scope, mode: 'collection' })
          }}
        >
          <Icon name="folder" size={18} />
          <span>作品库</span>
          <small>实例共享</small>
          <Icon name="next" size={14} />
        </button>
      )}
      {read && !access?.blocked && (
        <button
          type="button"
          className="vcp-list-cards"
          data-action="workspace"
          onClick={() => {
            close()
            selection.openReuse({ scope, mode: 'workspace' })
          }}
        >
          <Icon name="edit" size={18} />
          <span>画页工作室</span>
          <small>创作与排版</small>
          <Icon name="next" size={14} />
        </button>
      )}
      {setting('render', '渲染 HTML', '预览带 vcp-root 标记的卡片，外部图片等资源可能自动联网')}
      {setting('aesthetic', '美学注入', '让模型主动用画页汇报结果，优先适配桌面和窄屏')}
      <button type="button" className="vcp-browse" disabled={loading} onClick={open}>
        <span className="vcp-swatches">
          {(current.swatches.length ? current.swatches : ['#596de6', '#1dc4b2', '#ff8a76', '#ffcd5a'])
            .slice(0, 4)
            .map((color, i) => (
              <i key={i} style={{ backgroundColor: color }} />
            ))}
        </span>
        <span>{loading ? '正在加载…' : current.styleLabel || '自由设计'}</span>
        <small>风格库</small>
        <Icon name="next" size={14} />
      </button>
      {setting(
        'trusted',
        '可信模式',
        '本页已确认的普通会话可自动运行完整卡片的脚本，包括历史卡片。受限或未确认的会话不会自动运行',
      )}
      {current.hostVersion && current.hostVersion !== __FOLIO_VERSION__ && (
        <p className="vcp-alert vcp-version-notice" role="status">
          画页服务仍为{current.hostVersion}。请重启 dsh web 并重新打开页面，以同步全部功能。
        </p>
      )}
      {current.trusted && (
        <p className="vcp-alert">仅对可信内容开启。刷新页面、连接重置或切换作品库后自动关闭。</p>
      )}
      <p className="vcp-pref-problem" role="alert" hidden={!current.problem && !error}>
        {error || current.problem}
      </p>
    </div>
  )
}
interface Ready {
  Studio: React.ComponentType<StudioProps>
  catalog: Catalog
}

export function Settings({
  session,
  selection,
  sessionId,
  composer,
  cancelReply,
}: {
  session: Session
  selection: Selection
  sessionId?: string
  composer?: Composer
  cancelReply: () => void
}) {
  const anchor = React.useRef<HTMLButtonElement>(null)
  const current = useSession(session)
  const { registry, navigation } = selection
  const sheet = React.useSyncExternalStore(registry.subscribe, () => navigation.sheet)
  const scope = React.useSyncExternalStore(registry.subscribe, () =>
    registry.toolbarScope(sessionId || navigation.right?.mounted?.getSnapshot(), anchor.current),
  )
  const preset = composer?.useSessions?.(s =>
    typeof scope === 'string' ? s.byId[scope]?.projectionValues?.agentPreset : undefined,
  )
  const bot = typeof preset === 'string' && /^aurabot(?:-|$)/i.test(preset)
  const blocked = React.useSyncExternalStore(registry.subscribe, () => selection.isBot(scope))
  React.useLayoutEffect(() => cancelReply, [scope, cancelReply])
  const last = React.useRef(scope)
  React.useLayoutEffect(() => {
    if (last.current !== scope) {
      last.current = scope
      selection.switchSession(scope)
    }
  }, [selection, scope])
  React.useLayoutEffect(() => selection.setBot(scope, bot), [bot, selection, scope])
  const [open, toggle] = React.useState(false)
  const [loading, wait] = React.useState(false)
  const [ready, browse] = React.useState<Ready>()
  const [error, fail] = React.useState('')
  const request = React.useRef(0)
  const close = React.useCallback(() => {
    browse(undefined)
    anchor.current?.focus({ preventScroll: true })
  }, [])
  const closePanel = () => {
    request.current++
    toggle(false)
    wait(false)
  }
  React.useLayoutEffect(() => {
    browse(undefined)
    wait(false)
    fail('')
    return () => {
      request.current++
    }
  }, [current.instance])
  async function launch() {
    fail('')
    wait(true)
    const current = ++request.current
    try {
      const [{ Studio }, catalog] = await Promise.all([studio(), themes()])
      if (request.current !== current) return
      browse({ Studio, catalog })
      closePanel()
    } catch {
      if (request.current !== current) return
      fail('风格库未加载，请再试一次')
      wait(false)
    }
  }
  if (current.disposed) return null
  return (
    <>
      <button
        type="button"
        className="vcp-open"
        ref={anchor}
        id={__FOLIO_ID__ + '-toggle'}
        title={current.trusted ? '可信模式已开启，刷新页面后关闭' : 'Folio · 画页设置'}
        aria-label={current.trusted ? '画页设置，可信模式已开启' : '画页设置'}
        data-trusted={current.trusted}
        aria-expanded={open}
        data-active={current.render}
        onClick={e => {
          e.stopPropagation()
          if (open) closePanel()
          else toggle(true)
        }}
      >
        <Cover size={19} />
        <span>画页</span>
        {current.trusted && <b>可信</b>}
      </button>
      {open && (
        <Panel
          {...{ session, current, anchor, loading, error, selection, scope }}
          open={() => void launch()}
          close={closePanel}
        />
      )}
      {current.render && sheet === scope && <Sheet {...{ selection, session, scope }} />}
      {current.render && <ReuseHost {...{ selection, session, scope, composer }} />}
      {ready && (
        <Boundary
          version="studio"
          fallback={() => (
            <button type="button" onClick={close}>
              风格库加载失败，点此关闭
            </button>
          )}
        >
          <ready.Studio
            call={session.call}
            current={current}
            choose={slug => session.choose(slug)}
            sync={() => session.restore()}
            close={close}
            catalog={ready.catalog}
            templates={
              current.render && !bot && !blocked
                ? () => {
                    close()
                    selection.openReuse({ scope, mode: 'shelf' })
                  }
                : undefined
            }
          />
        </Boundary>
      )}
    </>
  )
}
