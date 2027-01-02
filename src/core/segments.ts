/**
 * The boundary scanner never interprets or executes markup. It emits exact
 * source slices, so copying a card is independent of how a browser repairs it.
 */
export type Segment =
  { type: 'md'; text: string } | { type: 'vcp'; html: string } | { type: 'pending'; text: string }

export interface Tag {
  name: string
  attrs: string
  closing: boolean
  end: number
}

// null means ordinary text, undefined means a syntactically possible tag split across deltas.
function tagAt(source: string, start: number): Tag | null | undefined {
  const begin = /<(\/?)([a-z][a-z0-9.:-]*|!doctype)(?=[\s/>])/iy
  begin.lastIndex = start
  const match = begin.exec(source)
  if (!match) return null
  let quote = ''
  for (let i = begin.lastIndex; i < source.length; i++) {
    const c = source[i]
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || c === "'") quote = c
    else if (c === '<') return null
    else if (c === '>')
      return {
        name: match[2]!.toLowerCase(),
        closing: !!match[1],
        attrs: source.slice(begin.lastIndex, i),
        end: i + 1,
      }
  }
  return undefined
}

function attr(tag: Tag, key: string): string {
  const fields = /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
  for (const m of tag.attrs.matchAll(fields)) {
    if (m[1]!.toLowerCase() === key) return m[2] ?? m[3] ?? m[4] ?? ''
  }
  return ''
}

export function requestedTheme(source: string): string {
  const first = source.search(/\S/)
  if (first < 0) return ''
  const tag = tagAt(source, first)
  return tag?.name === 'div' ? attr(tag, 'data-vcp-style').trim().toLowerCase() : ''
}

// Plain charts get a preset unless the source card already specifies styles.
// Check the source since streaming charts add their own inline styles.
export function bareChart(source: string) {
  return /\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(source) && !/<style(?=[\s>])|\sstyle\s*=/i.test(source)
}

interface Boundary {
  root: string
  depth: number
  pos: number
  raw?: string
  // Only marked cards can be interrupted by an outer Markdown example.
  preDepth?: number
  fence?: number
}

// Save the exact lexical state for an unfinished card. When a raw text
// delimiter straddles two network chunks only that delimiter is reconsidered.
function advance(source: string, state: Boundary): number {
  while (state.pos < source.length) {
    if (state.raw) {
      const term = state.raw === 'comment' ? /-->/g : new RegExp('</' + state.raw + '\\s*>', 'ig')
      term.lastIndex = state.pos
      const match = term.exec(source)
      if (!match) {
        const partial = state.raw === 'comment' ? source.length - 2 : source.lastIndexOf('<')
        state.pos = Math.max(state.pos, partial)
        return -1
      }
      state.pos = term.lastIndex
      state.raw = undefined
      continue
    }
    let left: number
    if (state.preDepth === 0) {
      // Check fences only in ordinary text, never in a tag, preformatted
      // example, comment or raw text. A fenced </div> cannot close this card.
      cardToken.lastIndex = state.pos
      const next = cardToken.exec(source)
      if (!next) {
        // A partial fence or list marker can continue in the next delta.
        state.pos = Math.max(state.pos, source.lastIndexOf('\n') + 1)
        break
      }
      if (next[1]) {
        state.fence = next.index
        return -1
      }
      left = next.index
    } else left = source.indexOf('<', state.pos)
    if (left < 0) {
      state.pos = source.length
      break
    }
    state.pos = left
    if (source.startsWith('<!--', left)) {
      state.raw = 'comment'
      state.pos += 4
      continue
    }
    const tag = tagAt(source, left)
    if (!tag) {
      // A malformed comparison or a complete non-tag is text. Keep a possible
      // opening token intact until the next delta supplies its final '>'.
      if (tag === undefined || (source.indexOf('<', left + 1) < 0 && source.indexOf('>', left + 1) < 0)) break
      state.pos = left + 1
      continue
    }
    state.pos = tag.end
    if (tag.name === 'pre' && state.preDepth !== undefined)
      state.preDepth = Math.max(0, state.preDepth + (tag.closing ? -1 : 1))
    if (tag.name === state.root) {
      if (tag.closing && --state.depth === 0) return tag.end
      if (!tag.closing && state.root !== 'html') state.depth++
    } else if (!tag.closing && literalTag.test(tag.name)) {
      state.raw = tag.name
    }
  }
  return -1
}

export function scanPageEnd(source: string, start: number) {
  return advance(source, { root: 'html', depth: 1, pos: start })
}

// An id in an attribute value, a malformed tag or a duplicate id cannot
// identify a card. Parse the complete attribute list from left to right.
function marked(tag: Tag) {
  const field =
    /[ \t\r\n\f]+([^\s"'=<>/\x60]+)(?:[ \t\r\n\f]*=[ \t\r\n\f]*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/y
  const attrs = tag.attrs.trimEnd()
  if (/[^ \t\r\n\f]/.test(tag.attrs.slice(attrs.length))) return false
  let found = false
  while (field.lastIndex < attrs.length) {
    const m = field.exec(attrs)
    if (!m) return false
    if (m[1]!.toLowerCase() !== 'id') continue
    if (found || (m[2] ?? m[3] ?? m[4]) !== 'vcp-root') return false
    found = true
  }
  return found
}

// Ignore the contents of unmarked HTML, even if a nested example has
// the right id. A void element cannot contain a later, independent card.
const emptyTag = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/
const literalTag = /^(?:script|style|textarea|title|xmp|iframe|noembed|noframes)$/
function skipExample(text: string, tag: Tag) {
  if (tag.name === 'html' || tag.name === '!doctype') return scanPageEnd(text, tag.end)
  if (emptyTag.test(tag.name)) return tag.end
  if (literalTag.test(tag.name)) {
    const close = new RegExp('</' + tag.name + '\\s*>', 'ig')
    close.lastIndex = tag.end
    return close.test(text) ? close.lastIndex : -1
  }
  return advance(text, { root: tag.name, depth: 1, pos: tag.end })
}

// A list marker or indentation may precede a fence. Protect the whole
// example even when its contents are less indented than its opening line.
const fenceLine = /^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m
const cardToken = new RegExp('<|' + fenceLine.source, 'gm')
const htmlStart = /^ {0,3}(<[a-z][a-z0-9.:-]*(?=[\s>])|<!doctype\s+html\b)|<!--/im
const displayMath = /^ {0,3}(?:(?:>|[-*+]|\d{1,9}[.)])[ \t]*)*(\$\$(?!\$)|\\\[)/m

// Only a list can make two or three leading spaces a nested block. A
// one-column list marker plus its separator requires at least two spaces.
function insideList(text: string, line: number, indent: number, cursor: number) {
  if (indent < 2) return false
  for (let end = line - 1; end > cursor;) {
    const start = text.lastIndexOf('\n', end - 1) + 1
    const previous = text.slice(start, end)
    const first = previous.search(/\S/)
    if (first >= 0 && first < indent) {
      const marker = /^ *(?:[-+*]|\d{1,9}[.)])(?=\s|$)/.exec(previous)
      return !!marker && marker[0].length < indent
    }
    end = start - 1
  }
  return false
}
type Resume = { parts: Segment[]; cursor: number; pending?: { start: number; state: Boundary } }
interface ScanOptions {
  save?: (value: Resume) => void
  resume?: Resume
  literal?: (offset: number) => boolean
}
function scan(text: string, stream: boolean, { save, resume, literal }: ScanOptions = {}): Segment[] {
  if (!text) return []
  if (!resume && !text.includes('vcp-root')) return [{ type: 'md', text }]
  const chunks = resume?.parts.slice() ?? []
  let cursor = resume?.cursor ?? 0
  const markers = new RegExp([fenceLine.source, htmlStart.source, displayMath.source].join('|'), 'gim')
  function finish(start: number, state: Boundary) {
    const end = advance(text, state)
    if (state.fence !== undefined) {
      markers.lastIndex = state.fence
      return true
    }
    if (end < 0) {
      if (!stream) return false
      save?.({ parts: chunks.slice(), cursor, pending: { start, state: { ...state } } })
    }
    if (start > cursor) chunks.push({ type: 'md', text: text.slice(cursor, start) })
    if (end < 0) {
      chunks.push({ type: 'pending', text: text.slice(start) })
      return false
    }
    chunks.push({ type: 'vcp', html: text.slice(start, end) })
    markers.lastIndex = cursor = end
    return true
  }
  markers.lastIndex = cursor
  if (resume?.pending && !finish(resume.pending.start, { ...resume.pending.state })) return chunks
  for (;;) {
    // A second card or a literal block can immediately follow a card.
    const adjacent =
      cursor > 0 && markers.lastIndex === cursor && text[cursor] === '<' && (!literal || literal(cursor))
        ? tagAt(text, cursor)
        : null
    const match = adjacent && !adjacent.closing ? null : markers.exec(text)
    // Host paragraphs can contain decoded HTML entities. Only tokens in
    // the host's literal text may introduce a card, a fence or a comment.
    const start = match ? markers.lastIndex - (match[1] ?? match[2] ?? match[3] ?? match[0]).length : cursor
    if (match && literal && !literal(start)) continue
    if (match?.[1]) {
      const fence = match[1]
      const prefix = match[0].slice(0, -fence.length)
      const indent = /^ {0,3}$/.test(prefix) ? ' {0,3}' : '[ \\t]*'
      const lineEnd = text.indexOf('\n', markers.lastIndex)
      const closing = new RegExp('^' + indent + fence[0] + '{' + fence.length + ',}[ \\t]*\\r?$', 'gm')
      closing.lastIndex = lineEnd + 1
      if (lineEnd < 0 || !closing.exec(text)) break
      markers.lastIndex = closing.lastIndex
      continue
    }
    if (match?.[3]) {
      const closing = match[3] === '$$' ? /(?<![\\$])\$\$[ \t]*\r?$/gm : /(?<!\\)\\\][ \t]*\r?$/gm
      closing.lastIndex = markers.lastIndex
      if (!closing.exec(text)) break
      markers.lastIndex = closing.lastIndex
      continue
    }
    if (match && !match[2]) {
      if (text[start - 1] === '\x60' && text[markers.lastIndex] === '\x60') continue
      const end = text.indexOf('-->', markers.lastIndex)
      if (end < 0) break
      markers.lastIndex = end + 3
      continue
    }
    const tag = match ? tagAt(text, start) : adjacent
    if (!tag || tag.closing) {
      if (!match) break
      continue
    }
    if (
      tag.name !== 'div' ||
      !marked(tag) ||
      (match && insideList(text, match.index, start - match.index, cursor))
    ) {
      const end = skipExample(text, tag)
      if (end < 0) break
      markers.lastIndex = end
      continue
    }
    if (!finish(start, { root: 'div', pos: tag.end, depth: 1, preDepth: 0 })) {
      if (stream) return chunks
      break
    }
  }
  // Only text through a complete card is immutable on append. Reconsider
  // the entire tail: it can still become a fence, a list or another card.
  if (cursor && save) save({ parts: chunks.slice(), cursor })
  if (cursor < text.length) chunks.push({ type: 'md', text: text.slice(cursor) })
  return chunks
}

export const splitVcpText = (text: string, stream = false, literal?: ScanOptions['literal']) =>
  scan(text, stream, { literal })

/** One cursor per text block. No global carets or cross-session cache. */
export class MessageCursor {
  private previous = ''
  private resume?: Resume
  read(text: string, stream: boolean) {
    const resume = stream && this.previous && text.startsWith(this.previous) ? this.resume : undefined
    this.resume = undefined
    this.previous = stream ? text : ''
    return stream
      ? scan(text, true, {
          resume,
          save: value => {
            this.resume = value
          },
        })
      : scan(text, false)
  }
}

export function needsScript(source: string) {
  return /<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(
    source,
  )
}
