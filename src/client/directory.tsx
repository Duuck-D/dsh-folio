import * as React from 'react'
import { directory, type DirectoryView } from './assets.ts'
import { directoryKind, type Sidebar } from './navigation.ts'
import type { Selection } from './selection.ts'
import type { Scope } from './registry.ts'
import { type Session, useSession } from './session.ts'
import type { Slots } from './index.tsx'
import { Cover } from './icon.tsx'
import { Boundary } from './boundary.ts'

type Stop = () => void
interface TabServices {
  get(key: 'sidebarRight'): Sidebar | undefined
  get(key: 'sidebarRightTabs'):
    | {
        register: (definition: {
          id: string
          kind: string
          title: () => string
          guide: {
            id: string
            order: number
            title: () => string
            description: () => string
            icon: React.ComponentType
          }[]
        }) => Stop
      }
    | undefined
}

export interface OptionalSidebar {
  inject?: (keys: string[], mount: (ctx: TabServices) => Stop | void) => { dispose: Stop }
}

export const injectScope = (folioScope: string) => ({ folioScope })
interface Props {
  selection: Selection
  session: Session
  scope: Scope
  close?: () => void
  visible?: boolean
}

function Directory({ selection, session, scope, close, visible = true }: Props) {
  const [module, loaded] = React.useState<DirectoryView>()
  const [failed, fail] = React.useState(false)
  const [attempt, again] = React.useReducer(x => x + 1, 0)
  const current = useSession(session)
  React.useEffect(() => {
    if (!current.render || !visible || module) return
    let valid = true
    fail(false)
    directory().then(
      value => {
        if (valid) loaded(value)
      },
      () => {
        if (valid) fail(true)
      },
    )
    return () => {
      valid = false
    }
  }, [attempt, current.render, module, visible])
  if (!visible && !module) return null
  const fallback = () => (
    <button type="button" className="vcp-directory-empty" onClick={again}>
      目录加载失败，点此重试
    </button>
  )
  if (!current.render)
    return (
      <div className="vcp-directory-empty">
        请在画页设置中开启「渲染 HTML」
        {close && (
          <button type="button" onClick={close}>
            关闭
          </button>
        )}
      </div>
    )
  if (!module)
    return (
      <div className="vcp-directory-empty">
        {failed ? fallback() : '正在整理卡片…'}
        {close && (
          <button type="button" onClick={close}>
            关闭
          </button>
        )}
      </div>
    )
  return (
    <Boundary version={String(attempt)} fallback={fallback}>
      <module.Directory {...{ selection, scope, close, visible }} describe={module.describe} />
    </Boundary>
  )
}

export function Sheet({ selection, session, scope }: Props) {
  const ref = React.useRef<HTMLDialogElement>(null)
  const hide = selection.navigation.hideSheet
  const visible = React.useSyncExternalStore(
    selection.registry.subscribe,
    () => selection.navigation.sheetVisible,
  )
  React.useLayoutEffect(() => {
    const sheet = ref.current!
    if (!visible) return
    sheet.showModal()
    return () => sheet.close()
  }, [visible])
  return (
    <dialog
      ref={ref}
      aria-label="会话卡片"
      className="vcp-directory-sheet"
      onCancel={e => {
        e.preventDefault()
        hide()
      }}
      onClick={e => {
        if (e.target === ref.current) hide()
      }}
    >
      <Directory {...{ selection, session, scope, visible }} close={hide} />
    </dialog>
  )
}

// A page type rather than a file viewer. It makes no resource claims. DSH
// owns the per-session tabs, the guide, splits, floating panels and lifecycle.
export function registerDirectory(
  ctx: OptionalSidebar,
  slots: Slots,
  selection: Selection,
  session: Session,
): Stop {
  const nav = selection.navigation
  const mount = (services: TabServices) => {
    const right = services.get('sidebarRight')
    const types = services.get('sidebarRightTabs')
    if (!right?.openTab || !types?.register) return
    const stops: Stop[] = []
    const release = () => {
      if (nav.right === right) nav.right = undefined
      for (const stop of stops.splice(0).reverse()) stop()
    }
    try {
      const id = __FOLIO_ID__ + '/cards'
      const title = () => '会话卡片'
      stops.push(
        types.register({
          id,
          kind: directoryKind,
          title,
          guide: [
            {
              id: directoryKind,
              order: 45,
              title,
              description: () => '查找画页卡片，比较数据并返回原文',
              icon: () => <Cover size={24} />,
            },
          ],
        }),
      )
      stops.push(
        slots.inject('sidebar.right.pane.tab', () =>
          slots.register(
            { name: 'sidebar.right.pane.tab', key: id, inject: injectScope },
            ({
              folioScope,
              useTabInfo,
            }: {
              folioScope: string
              useTabInfo?: () => { tab: { id: string; visible: boolean }; panel: { isFloating: boolean } }
            }) => {
              const info = useTabInfo?.()
              const visible = info?.tab.visible
              const floating = info?.panel.isFloating ? info.tab.id : undefined
              React.useLayoutEffect(() => {
                if (floating) return nav.trackFloat(folioScope, floating)
              }, [folioScope, floating])
              return <Directory key={folioScope} scope={folioScope} {...{ selection, session, visible }} />
            },
          ),
        ),
      )
      nav.right = right
      if (right.mounted?.subscribe)
        stops.push(right.mounted.subscribe(() => selection.switchSession(right.mounted?.getSnapshot())))
      return release
    } catch {
      release()
      console.warn('[Folio] 原生侧边栏不可用，已改用独立目录')
    }
  }
  // Optional injection covers a late-loaded or reloaded sidebar.
  // The standalone browser preview provides the services directly.
  try {
    if (ctx.inject) {
      const seat = ctx.inject(['sidebarRightTabs', 'sidebarRight'], mount)
      return () => seat?.dispose?.()
    }
    return mount(ctx as TabServices) || (() => {})
  } catch {
    return () => {}
  }
}
