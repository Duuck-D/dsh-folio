import * as React from 'react'
import { Session, type Connection } from './session.ts'
import { views, select } from './message.tsx'
import type { UseChat } from './native.tsx'
import { Settings } from './settings.tsx'
import { replies } from './reply.ts'
import { Selection } from './selection.ts'
import type { Composer } from './reuse.tsx'
import { registerDirectory, injectScope, type OptionalSidebar } from './directory.tsx'
import css from './client.css'

type Stop = () => void
type Options = {
  name: string
  id?: string
  key?: string
  priority?: number
  select?: typeof select
  inject?: (sessionId: string) => object
}
export interface Slots {
  inject(name: string, provide: () => Stop): Stop
  register<T>(options: Options, component: React.ComponentType<T>): Stop
}
interface Context extends OptionalSidebar {
  get?(key: 'slots'): Slots | undefined
  get?(key: 'connection'): Connection | undefined
  get?(key: 'uiWorkspace'): Composer['workspace']
  slots?: Slots
  connection?: Connection
  effect?(start: () => Stop, label: string): void
  on?(event: 'connection/reset', listener: () => void): Stop
}

function setup(ctx: Context): Stop {
  const slots = ctx.get?.('slots') || ctx.slots
  if (!slots?.inject) return () => {}
  let connection: Connection | undefined
  try {
    connection = ctx.get?.('connection') || ctx.connection
  } catch {
    /* browser-only preview */
  }
  const session = new Session(connection)
  const { sendText, cancel } = replies(session)
  const reset = () => {
    cancel()
    session.reset()
  }
  const selection = new Selection(session.call, reset)
  const reconnect = ctx.on?.('connection/reset', () => {
    selection.resetAccess()
    reset()
  })
  const { Chat, Reader } = views({ session, selection, runtime: { call: session.call, reply: sendText } })
  const style = document.createElement('style')
  style.dataset.pluginCss = __FOLIO_ID__ + '-toggle'
  style.textContent = css
  document.head.append(style)
  function add<T>(options: Options, component: React.ComponentType<T>): Stop {
    try {
      return slots!.inject(options.name, () => slots!.register(options, component)) || (() => {})
    } catch {
      console.warn('[Folio] 未能挂载 ' + options.name)
      return () => {}
    }
  }
  const unregister = registerDirectory(ctx, slots, selection, session)
  function workspace() {
    try {
      return ctx.get?.('uiWorkspace')
    } catch {
      // Embedded readers can omit the workspace navigation service.
    }
  }
  const toolbar = add(
    { name: 'conversation.input.left', id: __FOLIO_ID__, inject: injectScope },
    ({
      folioScope,
      sessionId,
      useChat,
      ...composer
    }: { folioScope?: string; sessionId?: string; useChat?: UseChat } & Composer) => (
      <>
        <Chat sessionId={folioScope || sessionId} useChat={useChat} />
        <Settings
          session={session}
          selection={selection}
          cancelReply={cancel}
          sessionId={folioScope || sessionId}
          composer={{ ...composer, workspace: workspace() }}
        />
      </>
    ),
  )
  let reader: Stop | undefined
  function refresh() {
    if (!session.snapshot.render) {
      cancel()
      selection.resetAccess()
      reader?.()
      reader = undefined
    } else if (!reader) {
      reader = add({ name: 'dsh-better-display.block', id: __FOLIO_ID__, select, inject: injectScope }, Reader)
    }
  }
  session.subscribe(refresh)
  refresh()
  void session.restore()
  return () => {
    reconnect?.()
    session.dispose()
    unregister()
    toolbar()
    style.remove()
  }
}
export function apply(ctx: Context) {
  if (ctx.effect) ctx.effect(() => setup(ctx), 'Folio')
  else return setup(ctx)
}
