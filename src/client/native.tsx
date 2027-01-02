import { MessageCursor, splitVcpText, type Segment } from '../core/segments.ts'

// DSH exposes a per-session, read-only Chat node index. In this version the
// Markdown renderer emits raw HTML as literal text, without an HTML slot.
// Never register a replacement for the assistant, a fence or its children.
interface ChatNode {
  kind: string
  key: string
  id?: string
  data: {
    status: string
    time?: number
    blocks: readonly { kind: string; text?: string }[]
  }
}
interface NodeIndex {
  get(key: string): ChatNode | undefined
  source?(key: string): { subscribe(listener: () => void): () => void }
}
export type UseChat = (select: (state: { nodes: NodeIndex }) => NodeIndex) => NodeIndex
// A Reader block can be connected to its Chat origin without guessing from
// text or timestamps. Only trust an object owned by this exact message.
function isBody(block: ChatNode['data']['blocks'][number]) {
  return block && block.kind !== 'reasoning' && block.kind !== 'tool-call'
}
function bodyBlocks(node: ChatNode) {
  return node.data.blocks.filter(isBody)
}
export function readerIdentity(nodes: NodeIndex, key: string, block: object) {
  const node = nodes.get(key)
  if (node?.kind !== 'assistant-step' || node.key !== key || !Array.isArray(node.data?.blocks)) return
  const blocks = bodyBlocks(node)
  const index = blocks.findIndex(b => b === block)
  if (index < 0) return
  return { node: node.id, position: index }
}

export interface Placement {
  target: HTMLElement
  id: string
  node?: string
  time?: number
  part: string
  source: string
  running: boolean
  complete: boolean
}

const chatRow =
  '[data-chat-flow-kind="assistant-step"][data-chat-node-key]:not([data-chat-group-part="reasoning"])'
const readerRow = '[data-reader-body][data-reader-key][data-reader-source-start]'
const rowSelector = chatRow + ',' + readerRow
const scrollSelector = '[data-conversation-scroll]'
const slotSelector = '[data-folio-mount]'
const official = ':scope > [data-plugin="@deepseek-ai/dsh-client-ui-chat"]'
const markdown = 'div:is([data-text-interaction-source],[class*="_markdown"])'
const boundary =
  '[data-slot],[data-plugin],[data-chat-node-key],[data-text-interaction-exclude],[contenteditable],[role=button],[role=link]'

type Mark = { start: number; end: number; part: number; source: string; closed: boolean }
function marks(parts: Segment[], base = 0) {
  const result: Mark[] = []
  let end = base
  for (const [part, segment] of parts.entries()) {
    const start = end
    const source = segment.type === 'vcp' ? segment.html : segment.text
    end += source.length
    if (segment.type !== 'md') result.push({ start, end, part, source, closed: segment.type === 'vcp' })
  }
  return result
}

interface Mask {
  before: string
  after: string
}
interface Projection {
  cursor: MessageCursor
  normalized: Map<string, Canonical>
}
interface Row {
  node: ChatNode
  unsubscribe?: () => void
  cards: Map<string, Placement>
  cursors: Map<number, MessageCursor>
  projections?: Map<number, Projection>
  masks: Map<Text, Mask>
  extra: Set<Text>
}
function clear(row: Row) {
  for (const [node, { before, after }] of row.masks) {
    // A later host commit may already have supplied a new value.
    if (node.data === after) node.data = before
  }
  for (const text of row.extra) text.remove()
  for (const { target } of row.cards.values()) target.remove()
}

// DSH collapses blank separators. A new HTML block retains its indentation,
// while a paragraph can lose it. Record each line separately so these two
// projections can coexist in one card without enumerating combinations.
function canonical(mark: Mark) {
  const indents: number[] = []
  const body = mark.source.replace(/\r\n?/g, '\n').trimEnd()
  const key = body.replace(/\n((?:[ \t]*\n)*)( {1,3}(?=\S))?/g, (_, blank, spaces = '') => {
    // Only a negative entry (a blank separator in the source) permits omission.
    indents.push(blank ? -spaces.length : spaces.length)
    return '\n'
  })
  const state = mark.closed ? 'closed' : 'pending'
  return { key: state + key, indents, text: state + body.replace(/\n(?:[ \t]*\n)+/g, '\n') }
}

type Canonical = ReturnType<typeof canonical>
function sameCard(original: Canonical, shown: Canonical) {
  if (original.text === shown.text) return true
  return (
    original.key === shown.key &&
    original.indents.every((n, i) => Math.abs(n) === Math.abs(shown.indents[i]) || (n < 0 && !shown.indents[i]))
  )
}

// A native component can hide one card, or a display transform can rewrite
// it. Only project the other literal cards when their earliest and latest
// possible positions agree. A missing duplicate is ambiguous.
function align(expected: Mark[], visible: Mark[], projection?: Projection) {
  const previous = projection?.normalized
  if (projection) projection.normalized = new Map()
  if (!visible.length || visible.length > expected.length) return []
  // Equal counts and byte-identical literals leave only one possible pairing.
  if (
    projection &&
    expected.length === visible.length &&
    visible.every((v, i) => v.closed === expected[i].closed && v.source === expected[i].source)
  )
    return expected.map((mark, i) => ({ ...mark, start: visible[i].start, end: visible[i].end }))

  // Retain only complete cards in this block, and only for the next update.
  function normalize(mark: Mark) {
    if (!projection || !mark.closed) return canonical(mark)
    const shape = projection.normalized.get(mark.source) ?? previous?.get(mark.source) ?? canonical(mark)
    projection.normalized.set(mark.source, shape)
    return shape
  }
  const originals = expected.map(normalize)
  const shown = visible.map(normalize)
  // A shared key only narrows the search. An incompatible rewrite of one
  // duplicate must not make an unrelated card appear to be out of order.
  const known = new Map<string, boolean>()
  const flexible = new Map<string, Canonical[]>()
  for (const item of originals) {
    known.set(item.text, true)
    if (!item.indents.some(n => n < 0)) continue
    const group = flexible.get(item.key)
    if (group) group.push(item)
    else flexible.set(item.key, [item])
  }
  const missing = originals.length - shown.length
  const first: number[] = []
  let left = -1
  for (const value of shown) {
    if (originals[left + 1] && sameCard(originals[left + 1], value)) {
      first.push(++left)
      continue
    }
    if (!known.has(value.text)) {
      known.set(value.text, flexible.get(value.key)?.some(item => sameCard(item, value)) ?? false)
    }
    if (!known.get(value.text)) {
      first.push(-1)
      continue
    }
    while (++left < originals.length && !sameCard(originals[left], value)) {}
    if (left === originals.length) return []
    first.push(left)
  }
  const matches: Mark[] = []
  let right = originals.length
  for (let i = shown.length - 1; i >= 0; i--) {
    if (first[i] < 0) continue
    while (--right >= 0 && !sameCard(originals[right], shown[i])) {}
    // Rewritten cards still occupy a position. A valid match must leave
    // enough original positions on both sides for all visible cards.
    if (right !== first[i] || right < i || right > i + missing) continue
    const { start, end } = visible[i]
    matches.push({ ...expected[right], start, end })
  }
  return matches.reverse()
}

// Only literal top-level text can start a card. A blank inside its CSS can
// produce a plain paragraph. Never descend into a native control, code block,
// quote, gallery, data table, formatted paragraph or another plugin's subtree.
// During a live reveal Better Display splits a literal into word spans.
// Only its own plain leaves qualify. Put portals beside the span, never
// inside a word, since the Reader animates and ultimately replaces it.
function literalLeaf(child: ChildNode, reading: boolean) {
  if (child instanceof Text) return child
  if (
    reading &&
    child instanceof HTMLSpanElement &&
    child.hasAttribute('data-reader-word') &&
    child.hasAttribute('data-source-start') &&
    child.childNodes.length === 1 &&
    child.firstChild instanceof Text
  )
    return child.firstChild
}
function project(
  root: HTMLElement,
  old: Row | undefined,
  expected: Mark[],
  running: boolean,
  reading: boolean,
  projection?: Projection,
) {
  let raw = ''
  const spans: { text: Text; anchor: ChildNode; value: string; start: number; end: number }[] = []
  for (const child of root.childNodes) {
    if (child instanceof HTMLElement && child.matches(slotSelector)) continue
    const nodes =
      child instanceof HTMLParagraphElement
        ? Array.from(child.childNodes, node => literalLeaf(node, reading))
        : [literalLeaf(child, reading)]
    if (!nodes.length || nodes.some(node => !node)) {
      raw += '\0'
      continue
    }
    for (const text of nodes) {
      if (!(text instanceof Text) || old?.extra.has(text)) continue
      const mask = old?.masks.get(text)
      const value = mask && text.data === mask.after ? mask.before : text.data
      const start = raw.length
      raw += value
      spans.push({ text, anchor: child, value, start, end: raw.length })
    }
  }
  if (!raw.includes('vcp-root')) return
  // A native component is a hard boundary. In particular an unclosed
  // example before a code block cannot consume a valid card after it.
  const visible: Mark[] = []
  let span = 0,
    base = 0
  for (const group of raw.split('\0')) {
    if (group.includes('vcp-root')) {
      const streaming = running && base + group.length === raw.length
      // Decoded host paragraphs cannot introduce markup. Reuse a cursor only
      // when every possible opening marker came from a literal text node.
      const simple =
        projection &&
        streaming &&
        !spans.some(({ anchor, value }) => anchor instanceof HTMLParagraphElement && /[<$\\~`]/.test(value))
      const parts = simple
        ? projection.cursor.read(group, true)
        : splitVcpText(group, streaming, offset => {
            const at = base + offset
            while (spans[span]?.end <= at) span++
            const first = spans[span]
            return !!first && first.start <= at && !(first.anchor instanceof HTMLParagraphElement)
          })
      for (const mark of marks(parts, base)) visible.push(mark)
    }
    base += group.length + 1
  }
  const matched = align(expected, visible, projection)
  if (matched.length) return { spans, visible: matched }
}

// A connected iframe cannot be reinserted on WebKit. When the Reader appends
// a new translation immediately ahead of its literal, preserve the live frame
// and the Reader's own nodes in their original relative order. Only accept new,
// inert prose in this commit. Never cross a control, link, code or another slot.
function followTranslation(item: HTMLElement, before: ChildNode, changes: MutationRecord[]) {
  const parent = item.parentElement
  if (
    !parent ||
    parent !== before.parentElement ||
    !(before instanceof Text) ||
    !parent.parentElement?.matches('[data-reader-text][data-text-transform="final"]') ||
    parent.isContentEditable ||
    !document.getSelection()?.isCollapsed
  )
    return
  const added = new Set<Node>()
  for (const change of changes)
    if (change.target === parent) for (const child of change.addedNodes) added.add(child)
  const prose: ChildNode[] = []
  for (let next = item.nextSibling; next !== before; next = next.nextSibling) {
    if (!next) return
    // Markdown may reuse the separator after a new paragraph. An empty
    // text node, on the other hand, may be another card's masked literal.
    if (next instanceof Text && next.data === '\n') {
      prose.push(next)
      continue
    }
    if (!(next instanceof HTMLParagraphElement) || !added.has(next) || next.attributes.length) return
    for (const child of next.childNodes) {
      if (child instanceof Text) continue
      if (
        !(child instanceof HTMLElement) ||
        !child.matches('strong,em') ||
        child.attributes.length ||
        child.childNodes.length !== 1 ||
        !(child.firstChild instanceof Text)
      )
        return
    }
    prose.push(next)
  }
  if (prose.some(node => node instanceof HTMLParagraphElement)) item.before(...prose)
}

// insertBefore tears down a connected iframe, even within one parent. Keep
// the browsing context (and focus) through Reader paragraph reconciliation.
// On older engines leave a running frame in place to avoid a second execution.
function positionBefore(item: ChildNode, before: ChildNode, changes?: MutationRecord[]) {
  if (item.nextSibling === before) return
  const parent = before.parentElement as
    | (HTMLElement & {
        moveBefore?(node: Node, reference: Node): void
      })
    | null
  if (item.isConnected && parent?.moveBefore) parent.moveBefore(item, before)
  else if (!item.isConnected || !(item instanceof HTMLElement && item.querySelector('iframe')))
    before.before(item)
  else if (changes) followTranslation(item, before, changes)
}

// Keep the iframe browsing context when atomic movement is unavailable.
// Only cross newly inserted plain paragraphs, never controls or other slots.
function positionNative(item: ChildNode, before: ChildNode, changes?: MutationRecord[]) {
  if (item.nextSibling === before) return
  const parent = before.parentElement as
    (HTMLElement & { moveBefore?(item: Node, reference: Node): void }) | null
  if (parent?.isConnected && item.isConnected && typeof parent.moveBefore === 'function') {
    try {
      parent.moveBefore(item, before)
      return
    } catch (error) {
      if (!(error instanceof DOMException)) throw error
    }
  }
  if (!item.isConnected || !(item instanceof HTMLElement && item.querySelector('iframe'))) {
    before.before(item)
    return
  }
  if (
    !changes ||
    !parent ||
    item.parentElement !== parent ||
    !(before instanceof Text) ||
    parent.isContentEditable ||
    !document.getSelection()?.isCollapsed
  )
    return
  const added = new Set<Node>()
  for (const change of changes)
    if (change.target === parent) for (const child of change.addedNodes) added.add(child)
  const prose: ChildNode[] = []
  for (let next = item.nextSibling; next !== before; next = next.nextSibling) {
    if (!next || !added.has(next)) return
    if (
      next instanceof Text
        ? next.data !== '\n'
        : !(next instanceof HTMLParagraphElement) ||
          next.attributes.length ||
          Array.from(next.childNodes).some(node => !(node instanceof Text))
    )
      return
    prose.push(next)
  }
  item.before(...prose)
}

function place(
  root: HTMLElement,
  node: ChatNode,
  block: number,
  expected: Mark[],
  old: Row | undefined,
  row: Row,
  reading: boolean,
  running: boolean,
  changes?: MutationRecord[],
) {
  let projection: Projection | undefined
  if (running && !reading) {
    projection = (old?.node.key === node.key && old.projections?.get(block)) || {
      cursor: new MessageCursor(),
      normalized: new Map(),
    }
    row.projections ??= new Map()
    row.projections.set(block, projection)
  }
  const match = project(root, old, expected, running, reading, projection)
  if (!match) return
  const { spans, visible } = match
  let i = 0
  for (const { text, anchor, value, start, end } of spans) {
    if (i >= visible.length) break
    if (visible[i].start >= end) continue
    let offset = 0
    let insert: ChildNode[] | undefined
    while (i < visible.length && visible[i].start < end) {
      const mark = visible[i]
      if (mark.start >= start) {
        insert ??= []
        const part = block + ':' + mark.part
        const id = JSON.stringify([node.key, node.id, part])
        const existing = old?.cards.get(id)
        const previousCard = existing?.target.isConnected ? existing : undefined
        let target = previousCard?.target
        if (!target) {
          target = document.createElement('div')
          target.dataset.folioMount = ''
          target.setAttribute('data-text-interaction-exclude', '')
        }
        if (mark.start > start + offset) {
          const prefix = value.slice(offset, mark.start - start)
          const previous = target.previousSibling
          const extra =
            previous instanceof Text && old?.extra.has(previous) && previous.data === prefix
              ? previous
              : document.createTextNode(prefix)
          row.extra.add(extra)
          insert.push(extra)
        }
        insert.push(target)
        const complete = mark.closed && !running && node.data.status === 'settled'
        if (
          previousCard &&
          previousCard.time === node.data.time &&
          previousCard.source === mark.source &&
          previousCard.running === running &&
          previousCard.complete === complete
        )
          row.cards.set(id, previousCard)
        else
          row.cards.set(id, {
            target,
            id,
            node: node.id,
            time: node.data.time,
            part,
            source: mark.source,
            running,
            complete,
          })
      }
      offset = mark.end - start
      if (mark.end > end) break
      i++
    }
    // Several adjacent cards can share one original text node.
    let before = anchor
    if (insert) {
      for (const item of insert.reverse()) {
        if (reading) positionBefore(item, before, !running ? changes : undefined)
        else positionNative(item, before, changes)
        before = item
      }
    }
    if (offset > 0) {
      const after = value.slice(offset)
      row.masks.set(text, { before: value, after })
      if (text.data !== after) text.data = after
    }
  }
}

function nativeMarkdown(el: HTMLElement) {
  return (
    el.hasAttribute('data-text-interaction-source') ||
    Array.from(el.classList).some(name => name.endsWith('_markdown'))
  )
}

function chatTexts(el: HTMLElement, node: ChatNode) {
  if (el.closest('[data-dsh-better-display]')) return
  const blocks = bodyBlocks(node)
    .map((b, position) => ({ kind: b.kind, text: b.text, position }))
    .filter(b => b.kind === 'text')
  // Layout-only wrappers may be added around the native Markdown view. Keep
  // the direct official owner and reject ambiguous or third-party subtrees.
  const roots: HTMLElement[] = []
  for (const owner of el.querySelectorAll<HTMLElement>(official)) {
    candidates: for (const root of owner.querySelectorAll<HTMLElement>(markdown)) {
      if (!nativeMarkdown(root)) continue
      for (let wrapper: HTMLElement | null = root; wrapper !== owner; wrapper = wrapper.parentElement) {
        if (!(wrapper instanceof HTMLDivElement) || wrapper.matches(boundary)) continue candidates
        if (wrapper !== root && nativeMarkdown(wrapper)) return
      }
      roots.push(root)
    }
  }
  if (roots.length !== blocks.length) return
  return blocks.map((block, index) => ({
    ...block,
    root: roots[index],
    running: node.data.status === 'running',
  }))
}

// The Reader splits a step into separate articles at reasoning and tool
// boundaries. sourceStart counts all original blocks, while Chat card keys
// count body blocks only. Keep image and third-party seats in the alignment.
function readerTexts(el: HTMLElement, node: ChatNode) {
  const start = Number(el.dataset.readerSourceStart)
  const blocks = node.data.blocks
  if (
    !Number.isSafeInteger(start) ||
    start < 0 ||
    String(start) !== el.dataset.readerSourceStart ||
    !isBody(blocks[start]) ||
    (start > 0 && isBody(blocks[start - 1]))
  )
    return
  const offset = blocks.slice(0, start).filter(isBody).length
  const slots = el.querySelectorAll<HTMLElement>(
    ':scope > [data-plugin="dsh-better-display"] > div > [data-slot="dsh-better-display.block"]',
  )
  let end = start
  while (end < blocks.length && isBody(blocks[end])) end++
  if (slots.length !== end - start) return
  const result = []
  for (const [index, slot] of slots.entries()) {
    const block = blocks[start + index]
    if (block.kind !== 'text' || typeof block.text !== 'string' || slot.dataset.plugin !== 'dsh-better-display')
      continue
    const view = slot.querySelector<HTMLElement>(':scope > [data-reader-text][data-reader-text-kind="body"]')
    const root = view?.firstElementChild
    if (!view || !(root instanceof HTMLDivElement) || view.childElementCount !== 1) continue
    let text = block.text
    let running =
      node.data.status === 'running' ||
      (node.data.status !== 'interrupted' &&
        (view.dataset.textTransform === 'live' || view.dataset.presentationPending === 'true'))
    // The reveal may lag the session. Compare only the already displayed
    // prefix, and never use translated text as card HTML.
    if (!view.hasAttribute('data-text-transform')) {
      const shown = Number(view.dataset.shownLength)
      if (
        Number(view.dataset.receivedLength) !== text.length ||
        !Number.isSafeInteger(shown) ||
        shown < 0 ||
        shown > text.length
      )
        continue
      if (shown < text.length) {
        if (node.data.status === 'interrupted') continue
        text = text.slice(0, shown)
        running = true
      }
    }
    result.push({ position: offset + index, root, text, running })
  }
  return result
}

function syncRow(el: HTMLElement, nodes: NodeIndex, old?: Row, changes?: MutationRecord[]) {
  const reading = el.matches(readerRow)
  if (reading && !el.closest('[data-dsh-better-display]')) return
  const key = reading ? el.dataset.readerKey : el.dataset.chatNodeKey
  const node = key && nodes.get(key)
  if (!node || node.kind !== 'assistant-step' || node.key !== key || !Array.isArray(node.data?.blocks)) return
  if (
    !node.data.blocks.some(b => b?.kind === 'text' && typeof b.text === 'string' && b.text.includes('vcp-root'))
  )
    return
  const blocks = reading ? readerTexts(el, node) : chatTexts(el, node)
  const row: Row = { node, cards: new Map(), cursors: new Map(), masks: new Map(), extra: new Set() }
  for (const { root, text, position, running } of blocks ?? []) {
    if (typeof text !== 'string' || !text.includes('vcp-root')) continue
    const cursor = (old?.node.key === key && old.cursors.get(position)) || new MessageCursor()
    const expected = marks(cursor.read(text, running))
    if (!expected.length) continue
    if (running) row.cursors.set(position, cursor)
    place(root, node, position, expected, old, row, reading, running, changes)
  }
  // Keep watching a temporarily unmatched Reader source. A later projection
  // can restore its original content without repainting the surrounding DOM.
  if (row.cards.size || (reading && nodes.source)) return row
}

// Observe only the conversation containing this session's toolbar. Visit
// changed rows, not the whole history on every token. Disconnect before
// restoring the original literal text on disable, unmount or session change.
export function observeCards(
  marker: HTMLElement,
  nodes: NodeIndex,
  sessionId: string,
  publish: (cards: Placement[]) => void,
) {
  const scroll = marker.closest(scrollSelector)
  const content = scroll?.closest<HTMLElement>('[data-conversation-session]')
  if (!scroll || !content || content.dataset.conversationSession !== sessionId || !nodes?.get) return
  const active = new Map<HTMLElement, Row>()
  const all = () => new Set(scroll.querySelectorAll<HTMLElement>(rowSelector))
  // A display transform can keep exactly the same text while the underlying
  // block changes. Check the keyed source after the Reader's React commit.
  // Normal DOM updates have already installed the current node by then.
  function watch(el: HTMLElement, key: string) {
    const source = nodes.source?.(key)
    if (!source) return
    let frame = 0
    const stop = source.subscribe(() => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (active.get(el)?.node !== nodes.get(key)) update(new Set([el]))
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      stop()
    }
  }
  function update(rows: Set<HTMLElement>, prune = false, changes?: MutationRecord[]) {
    const inSession = content!.dataset.conversationSession === sessionId
    let changed = false
    if (prune || !inSession) {
      for (const [el, old] of active) {
        if (!inSession || !el.matches(rowSelector) || el.closest(scrollSelector) !== scroll) {
          old.unsubscribe?.()
          clear(old)
          active.delete(el)
          changed = true
        }
      }
    }
    for (const el of rows) {
      if (!inSession || el.closest(scrollSelector) !== scroll || !el.matches(rowSelector)) continue
      const old = active.get(el)
      const next = syncRow(el, nodes, old, changes)
      if (!old && !next) continue
      if (next && el.matches(readerRow))
        next.unsubscribe = old?.node.key === next.node.key ? old.unsubscribe : watch(el, next.node.key)
      if (old?.unsubscribe !== next?.unsubscribe) old?.unsubscribe?.()
      if ((old?.cards.size ?? 0) !== (next?.cards.size ?? 0)) changed = true
      for (const [id, card] of next?.cards ?? []) {
        if (card !== old?.cards.get(id)) changed = true
      }
      if (old) {
        for (const text of next?.masks.keys() ?? []) old.masks.delete(text)
        for (const text of next?.extra ?? []) old.extra.delete(text)
        for (const [key, card] of next?.cards ?? []) {
          if (old.cards.get(key)?.target === card.target) old.cards.delete(key)
        }
        clear(old)
      }
      if (next) active.set(el, next)
      else active.delete(el)
    }
    // Only our synchronous literal/anchor edits can be pending at this point.
    observer.takeRecords()
    if (changed) publish(Array.from(active.values()).flatMap(row => Array.from(row.cards.values())))
  }
  // If the host has written to a masked text node, its new value wins even
  // when it happens to equal the visible suffix of the previous reply.
  function forgetWrites(changes: MutationRecord[]) {
    for (const change of changes) {
      if (change.type !== 'characterData' || !(change.target instanceof Text)) continue
      const parent = change.target.parentElement
      if (!parent || parent.closest(slotSelector)) continue
      const row = parent.closest<HTMLElement>(rowSelector)
      if (row) active.get(row)?.masks.delete(change.target)
    }
  }
  const observer = new MutationObserver(changes => {
    forgetWrites(changes)
    let prune = false
    let dirty = new Set<HTMLElement>()
    for (const change of changes) {
      if (
        (change.target === content && change.attributeName === 'data-conversation-session') ||
        change.attributeName === 'data-dsh-better-display'
      ) {
        dirty = all()
        prune = true
        continue
      }
      const parent = change.target instanceof Element ? change.target : change.target.parentElement
      if (!parent || parent.closest(slotSelector)) continue
      const row = parent.closest<HTMLElement>(rowSelector)
      if (row) {
        dirty.add(row)
        continue
      }
      if (change.removedNodes.length || change.type === 'attributes') prune = true
      for (const child of change.addedNodes) {
        if (!(child instanceof HTMLElement)) continue
        if (child.matches(rowSelector)) dirty.add(child)
        for (const el of child.querySelectorAll<HTMLElement>(rowSelector)) dirty.add(el)
      }
    }
    if (dirty.size || prune) update(dirty, prune, changes)
  })
  if (scroll !== content) observer.observe(content, { attributeFilter: ['data-conversation-session'] })
  observer.observe(scroll, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: [
      'data-conversation-session',
      'data-streaming',
      'data-chat-node-key',
      'data-chat-group-part',
      'data-chat-flow-kind',
      'data-plugin',
      'data-slot',
      'data-dsh-better-display',
      'data-reader-body',
      'data-reader-key',
      'data-reader-source-start',
      'data-answer-status',
      'data-reader-text',
      'data-reader-text-kind',
      'data-received-length',
      'data-shown-length',
      'data-text-transform',
      'data-presentation-pending',
      'data-text-interaction-source',
      'data-text-interaction-exclude',
      'contenteditable',
      'role',
    ],
  })
  update(all())
  return () => {
    forgetWrites(observer.takeRecords())
    observer.disconnect()
    for (const row of active.values()) {
      row.unsubscribe?.()
      clear(row)
    }
    active.clear()
  }
}
