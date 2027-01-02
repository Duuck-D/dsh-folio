import * as React from 'react'
import { createPortal } from 'react-dom'
import { observeCards, readerIdentity, type Placement, type UseChat } from './native.tsx'
import { Boundary } from './boundary.ts'
import type { Runtime } from '../core/ports.ts'
import { splitVcpText, type Segment } from '../core/segments.ts'
import { Card } from './card.tsx'
import { InView } from './viewport.tsx'
import { useSession, type Session } from './session.ts'
import type { Candidate, Selection } from './selection.ts'

interface Reader {
  useChat?: UseChat
  folioScope?: string
  sessionId?: string
  source?: string
  block?: { kind: string; text?: string }
  streaming?: boolean
  matched?: Segment[]
  liveText?: boolean
  presentation?: { interrupted?: boolean; startedAt?: number; liveText?: boolean }
}
interface Ports {
  session: Session
  runtime: Runtime
  selection: Selection
}

function CardRow({
  sessionId,
  node,
  part,
  time,
  source,
  complete,
  running,
  ...ports
}: Ports & {
  node?: string
  part: string
  time?: number
  sessionId?: string
  source: string
  complete: boolean
  running: boolean
}) {
  const anchor = React.useRef<HTMLDivElement>(null)
  const card = React.useMemo<Candidate>(
    () => ({
      id: Symbol(),
      node,
      part,
      time,
      title: '',
      frame: { source, page: false, streaming: running, override: '' },
    }),
    [source, running, node, part, time, sessionId],
  )
  React.useLayoutEffect(() => {
    if (complete && anchor.current) return ports.selection.register(card, sessionId, anchor.current)
  }, [card, complete, ports.selection, sessionId])
  return (
    <InView anchor={anchor} active={running}>
      <Card {...ports} page={false} {...{ card, source, complete, running }} />
    </InView>
  )
}

const MarkedCard = React.memo(function MarkedCard(props: Parameters<typeof CardRow>[0]) {
  return (
    <Boundary version={props.source} fallback={() => <pre className="vcp-source">{props.source}</pre>}>
      <CardRow {...props} />
    </Boundary>
  )
})

function Transcript({ ports, sessionId, useChat }: { ports: Ports; sessionId: string; useChat: UseChat }) {
  const ref = React.useRef<HTMLTemplateElement>(null)
  const nodes = useChat(state => state.nodes)
  const [items, show] = React.useState<Placement[]>([])
  React.useLayoutEffect(() => {
    show([])
    if (ref.current) return observeCards(ref.current, nodes, sessionId, show)
  }, [sessionId, nodes])
  return (
    <>
      <template ref={ref} />
      {items.map(({ target, id, ...props }) =>
        createPortal(
          <div className="vcp-message" data-streaming={props.running || undefined}>
            <MarkedCard {...ports} {...props} sessionId={sessionId} />
          </div>,
          target,
          id,
        ),
      )}
    </>
  )
}

// The input toolbar is already scoped by DSH to the current session.
export function views(ports: Ports) {
  function Chat({ sessionId, useChat }: { sessionId?: string; useChat?: UseChat }) {
    const state = useSession(ports.session)
    if (!state.render || !sessionId || !useChat) return null
    return (
      <Boundary version={sessionId} fallback={() => null}>
        <Transcript key={sessionId} {...{ ports, sessionId, useChat }} />
      </Boundary>
    )
  }
  function Reader(props: Reader) {
    const sessionId = props.sessionId || props.folioScope
    const running = !!props.streaming
    const time = props.presentation?.startedAt
    const parts = props.matched ?? select(props)
    const root = React.useRef<HTMLDivElement>(null)
    const nodes = props.useChat?.(state => state.nodes)
    const [key, locate] = React.useState<string | null>()
    React.useLayoutEffect(() => {
      const next = root.current?.closest<HTMLElement>('[data-reader-key]')?.dataset.readerKey ?? null
      if (key !== next) locate(next)
    })
    if (!parts) return null
    const origin = nodes && key && props.block ? readerIdentity(nodes, key, props.block) : undefined
    return (
      <div ref={root} className="vcp-message" data-streaming={running || undefined}>
        {key !== undefined && (
          <React.Fragment key={JSON.stringify([sessionId, key, origin?.node ?? time])}>
            {parts.map((part, i) => {
              if (part.type === 'md') return null
              const source = part.type === 'vcp' ? part.html : part.text
              const complete = part.type === 'vcp' && !props.presentation?.interrupted && !running
              return (
                <MarkedCard
                  key={i}
                  {...ports}
                  {...{ sessionId, time, source, complete, running }}
                  node={origin?.node}
                  part={(origin?.position ?? 0) + ':' + i}
                />
              )
            })}
          </React.Fragment>
        )}
      </div>
    )
  }
  return { Chat, Reader }
}

// The Reader's live Markdown owns the whole answer, even before the first
// delta and after it settles. Use the same in-place projection throughout.
// Isolated blocks without live presentation can only yield entire cards.
export function select(owner: Reader) {
  const text = owner?.block?.text
  if (
    owner?.source !== 'assistant' ||
    owner.liveText ||
    owner.presentation?.liveText ||
    owner.block?.kind !== 'text' ||
    typeof text !== 'string' ||
    !text.includes('vcp-root')
  )
    return null
  const parts = splitVcpText(text, !!owner.streaming)
  return parts.some(p => p.type === 'md' && p.text.trim()) ? null : parts
}
