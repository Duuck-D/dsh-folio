import * as React from 'react'
import type { CardFrame, RenderModule, ReportView, Runtime, Surface, ExportModule } from '../core/ports.ts'
import { requestedTheme } from '../core/segments.ts'

export interface Handle {
  host: HTMLDivElement | null
  surface?: Surface
}

interface Common {
  frame: CardFrame
  runtime: Runtime
  canReply: () => boolean
  id: string
  view: React.MutableRefObject<Handle>
  report: ReportView
}

// Keep both kinds of request outside the model's document. While the reader
// reviews a message, a second request cannot replace it under their pointer.
function useReply(source: string, runtime: Runtime, canReply: () => boolean) {
  const [text, request] = React.useState('')
  const [failed, setFailed] = React.useState(false)
  const clear = React.useCallback(() => {
    request('')
    setFailed(false)
  }, [])
  React.useLayoutEffect(clear, [source, clear])
  const ask = React.useCallback((value: string) => {
    if (typeof value !== 'string' || !value.trim() || value.length > 2000) return false
    request(existing => existing || value)
    return true
  }, [])
  const confirmation = text && (
    <div className="vcp-confirm" role="group" aria-label="确认快捷回复">
      <span>卡片请求发送以下内容</span>
      <p dir="auto" tabIndex={0}>
        {text}
      </p>
      {failed && <span role="alert">未发送，请检查草稿、附件和当前会话</span>}
      <div>
        <button type="button" onClick={clear}>
          取消
        </button>
        <button
          type="button"
          onClick={e => {
            if (!e.isTrusted) return
            if (canReply() && runtime.reply(text)) clear()
            else setFailed(true)
          }}
        >
          确认发送
        </button>
      </div>
    </div>
  )
  return { ask, confirmation }
}

// A history row can ask the live renderer about folding without retaining it.
export const papers = new WeakMap<Element, Surface>()

export function Paper({
  frame,
  engine,
  runtime,
  canReply,
  view,
  id,
  report,
}: Common & { engine: RenderModule }) {
  const host = React.useRef<HTMLDivElement>(null)
  const { ask, confirmation } = useReply(frame.source, runtime, canReply)
  React.useLayoutEffect(() => {
    if (!host.current) return
    const api = engine.mount(host.current, { call: runtime.call, reply: ask }, report)
    const el = host.current
    papers.set(el, api)
    view.current = { host: el, surface: api }
    return () => {
      papers.delete(el)
      api.destroy()
      view.current = { host: null }
    }
  }, [runtime, view, report, engine, ask])
  React.useLayoutEffect(() => view.current.surface?.update(frame), [frame, view])
  return (
    <>
      <div ref={host} className="vcp-surface" data-vcp-card={id} />
      {confirmation}
    </>
  )
}

export function Sandbox({
  frame,
  engine,
  runtime,
  canReply,
  view,
  id,
  report,
}: Common & { engine: ExportModule }) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const host = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState(144)
  // Personal CSS and font aliases never cross into script-owned documents.
  const choice = (!frame.personal && frame.override) || requestedTheme(frame.source)
  const slug = frame.catalog?.presetSlug(choice) || choice
  const css = frame.catalog?.themeCss(slug) || ''
  const srcDoc = React.useMemo(() => engine.frameDocument(frame.source, css), [engine, frame.source, css])
  const { ask, confirmation } = useReply(srcDoc, runtime, canReply)
  React.useLayoutEffect(() => {
    view.current = { host: host.current }
    const title = frame.source.match(/<(?:title|h[1-3])(?:\s[^>]*)?>([^<>]+)</i)?.[1]?.trim() || ''
    report({
      title,
      theme: css ? frame.catalog!.builtins[slug].label : '',
      themeState: css ? 'ready' : !slug ? 'none' : frame.catalog ? 'unknown' : 'unavailable',
      warnings: [],
    })
    const messages = (e: MessageEvent) => {
      const peer = ref.current?.contentWindow
      if (!peer || e.source !== peer || e.origin !== 'null' || !e.data) return
      const { vcp, text, height } = e.data
      if (vcp === 'size' && Number.isFinite(height)) setHeight(Math.min(2400, Math.max(48, Math.ceil(height))))
      if (vcp === 'input') ask(text)
    }
    window.addEventListener('message', messages)
    return () => {
      window.removeEventListener('message', messages)
      view.current = { host: null }
    }
  }, [srcDoc, frame.catalog, frame.source, css, slug, report, view, ask])
  return (
    <>
      <div ref={host} data-vcp-card={id}>
        <iframe
          ref={ref}
          className="vcp-frame"
          title="交互卡片"
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          style={{ height }}
        />
      </div>
      {confirmation}
    </>
  )
}
