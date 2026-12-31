import type { CardFrame } from '../core/ports.ts'

export type Scope = string | symbol

// Compact, opaque references for bookmarks and sources. Include position and
// content to distinguish duplicate and edited cards without saving their text.
export function fingerprint(value: string) {
  let a = 0x811c9dc5,
    b = 0x9e3779b9
  for (let i = 0; i < value.length; i++) {
    const n = value.charCodeAt(i)
    a = Math.imul(a ^ n, 16777619)
    b = Math.imul(b ^ n, 2246822519)
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36)
}

export interface Origin {
  live?: symbol
  // A block-only Reader omits node IDs. Its timestamp is usable only when
  // the complete source, position and time identify exactly one message.
  node?: string
  stamp?: string
}

export interface Edition {
  id: string
  series: string
  issue: number
  summary: string
  origin?: Origin
  template?: string
  parent?: string
  parentIssue?: number
  rootIssue?: number
  branch?: number
}

export interface Candidate {
  edition?: Edition
  id: symbol
  scope?: Scope
  frame: CardFrame
  title: string
  node?: string
  part: string
  time?: number
}

const origins = new WeakMap<Candidate, Origin>()
export function originOf(card: Candidate) {
  if (!card.node && !card.time) return { live: card.id }
  const cached = origins.get(card)
  if (cached) return cached
  const source = fingerprint(card.frame.source)
  const identify = (id: string | number) => fingerprint(JSON.stringify([id, card.part, source]))
  const origin = {
    live: card.id,
    node: card.node ? identify(card.node) : undefined,
    stamp: card.time ? identify(card.time) : undefined,
  }
  origins.set(card, origin)
  return origin
}

export function sameOrigin(a?: Origin, b?: Origin) {
  if (!a || !b) return false
  if (a.live && a.live === b.live) return true
  return a.node && b.node ? a.node === b.node : !!a.stamp && a.stamp === b.stamp
}

export interface Entry {
  card: Candidate
  anchor: HTMLElement
  serial: number
}

export function portOf(node: Element) {
  return node.closest<HTMLElement>('[data-conversation-scroll]')
}

// Own the anchors only for as long as a host message exists. InView may recycle
// its much larger surface without invalidating an entry or a comparison.
export class CardRegistry {
  private readonly saved
  private roots = new WeakMap<Element, symbol>()
  private conversations = new Map<Scope, Map<symbol, Entry>>()
  private listeners = new Set<() => void>()
  private revision = 0
  private next = 0

  constructor(saved?: (scope: Scope) => readonly Candidate[]) {
    this.saved = saved
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
  get = () => this.revision
  notify() {
    this.revision++
    for (const fn of this.listeners) fn()
  }
  scope(sessionId?: string, el?: Element | null): Scope {
    if (sessionId) return sessionId
    const root = (el && portOf(el)) || document.body
    if (!this.roots.has(root)) this.roots.set(root, Symbol())
    return this.roots.get(root)!
  }
  toolbarScope(sessionId?: string, el?: Element | null): Scope {
    if (!sessionId && !(el && portOf(el)) && this.conversations.size === 1) {
      const [only] = this.conversations.keys()
      if (typeof only === 'symbol') return only
    }
    return this.scope(sessionId, el)
  }
  register(card: Candidate, sessionId: string | undefined, anchor: HTMLElement) {
    const scope = this.scope(sessionId, anchor)
    const index = this.conversations.get(scope) ?? new Map<symbol, Entry>()
    card.scope = scope
    index.set(card.id, { card, anchor, serial: ++this.next })
    this.conversations.set(scope, index)
    this.notify()
    return () => {
      index.delete(card.id)
      if (!index.size) this.conversations.delete(scope)
      this.notify()
      return !index.size
    }
  }
  find(card: Candidate) {
    return card.scope ? this.conversations.get(card.scope)?.get(card.id) : undefined
  }
  // A block-only Reader reports the same start time for every block in a
  // message. Do not persist a fallback that could identify a different card.
  // The editor holds a frame snapshot, so use its registered ID, not identity.
  unambiguous(card: Candidate) {
    const current = this.find(card)?.card
    if (!current || !card.scope) return false
    if (!current.time) return !!current.node
    for (const { card: other } of this.conversations.get(card.scope)!.values()) {
      if (other.id === current.id || other.time !== current.time || other.part !== current.part) continue
      if (other.frame.source === current.frame.source) return false
    }
    return true
  }
  source(card: Candidate) {
    if (!card.edition) return this.find(card)?.card
    const { origin, series } = card.edition
    if (!origin || !card.scope) return
    const entries = this.conversations.get(card.scope)
    const live = origin.live && entries?.get(origin.live)
    if (live) return live.card
    let match: Candidate | undefined
    for (const entry of entries?.values() ?? []) {
      const candidate = originOf(entry.card)
      if (!sameOrigin(origin, candidate)) continue
      if (origin.node && candidate.node === origin.node) return entry.card
      match = entry.card
    }
    if (!match || !this.unambiguous(match)) return
    // Two separate messages may never have been mounted together. A lone
    // Reader block cannot resolve a stamp already shared by distinct series.
    const shared = this.saved?.(card.scope).some(
      ({ edition }) => edition && edition.series !== series && edition.origin?.stamp === origin.stamp,
    )
    return shared ? undefined : match
  }
  size(scope: Scope) {
    return this.conversations.get(scope)?.size ?? 0
  }
  entries(scope: Scope) {
    // Loading an older reply can prepend entries, so insertion order alone
    // doesn't describe the transcript. Reading tree order requires no layout.
    const items = Array.from(this.conversations.get(scope)?.values() ?? [])
    return items.sort(({ anchor: a }, { anchor: b }) => {
      const order = a.compareDocumentPosition(b)
      return order & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : order & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0
    })
  }
}
