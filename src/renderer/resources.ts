import { once, vendor } from '../core/tasks.ts'
import { detectFaces, localFace } from '../core/typefaces.ts'
import { useFaces } from '../client/use-faces.ts'
import type { Call, Inventory } from '../core/model.ts'

interface Palette {
  generate(options: Record<string, string | number>): { hex: Record<string, string> }
}
export const diagrams = once<typeof import('../media/diagrams.ts')>(
  retry => import(vendor('folio-diagrams.js', retry)),
)
const math = once<typeof import('../media/math.ts')>(retry => import(vendor('folio-math.js', retry)))

// A closing dollar cannot open the next price. For numeric starts, reject
// prose and currency suffixes so "$19，折后$x$" still renders the final x.
function inline(body: string, after: string) {
  if (!body || /^\s|\s$|[\r\n]/.test(body) || /\d/.test(after)) return false
  if (!/^[+-]?(?:\d|\.\d)/.test(body)) return true
  if (/[\p{Script=Han}，。、；：]/u.test(body)) return false
  return /^[+-]?\d+(?:\.\d+)?[a-z]?$/.test(body) || /[+=*/^\\_()<>-]/.test(body)
}

// Keep explicit delimiters and their contents intact. Only unambiguous
// single-dollar pairs are translated to the inline delimiter KaTeX accepts.
function formulas(text: string) {
  const markers = /\$\$?|\\(?:(?:begin|end)\{(?:align|equation|gather)\*?\}|.)/g
  let close = ''
  let found = false
  let open = -1
  let cursor = 0
  let source = ''
  for (const { 0: token, index } of text.matchAll(markers)) {
    if (close) {
      if (token === close) {
        close = ''
        found = true
      }
      continue
    }
    if (token === '$') {
      if (open >= 0) {
        const body = text.slice(open + 1, index)
        if (inline(body, text.charAt(index + 1))) {
          source += text.slice(cursor, open) + '\\(' + body + '\\)'
          cursor = index + 1
          open = -1
          continue
        }
      }
      open = index
    } else {
      if (token === '$$') close = '$$'
      else if (token === '\\(') close = '\\)'
      else if (token === '\\[') close = '\\]'
      else if (token.startsWith('\\begin{')) close = token.replace('begin', 'end')
      if (close) open = -1
    }
  }
  return cursor ? source + text.slice(cursor) : found ? text : ''
}

const ignored = 'svg,math,script,noscript,style,textarea,pre,code,option,.mermaid,.katex'

export async function typeset(root: HTMLElement, style: HTMLStyleElement, signal: AbortSignal) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const pending = document.createElement('div')
  const entries = new Map<Text, HTMLElement>()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text
    if (!/[$\\]/.test(text.data) || text.parentElement?.closest(ignored)) continue
    const source = formulas(text.data)
    if (!source) continue
    const part = document.createElement('span')
    part.textContent = source
    pending.append(part)
    entries.set(text, part)
  }
  if (!entries.size) return
  const { render, styles } = await math()
  if (signal.aborted) return
  // Render detached text only. An unmatched delimiter or a failed parse
  // must not change the card or add the complete font set to its export.
  render(pending)
  if (!pending.querySelector('.katex')) return
  if (!document.querySelector('style[data-folio-math]')) {
    const node = document.createElement('style')
    node.dataset.folioMath = ''
    node.textContent = styles.match(/@font-face\s*\{[^}]*\}/g)?.join('\n') || ''
    document.head.append(node)
  }
  style.textContent += styles
  for (const [text, part] of entries) {
    if (part.querySelector('.katex')) text.replaceWith(...part.childNodes)
  }
}

const palette = once<Palette>(async retry => (await import(vendor('VCPColorEngine.js', retry))).default)
export const paletteNodes =
  '[data-vcp-preset],[data-vcp-movement],[data-vcp-soul],[data-vcp-accent],[data-vcp-mode]'
export async function colorize(nodes: HTMLElement[], signal: AbortSignal) {
  const engine = await palette()
  if (signal.aborted) return
  for (const node of nodes) {
    const { vcpPreset, vcpMovement, vcpSoul, vcpAccent, vcpMode } = node.dataset
    const options: Record<string, string | number> = {}
    if (vcpPreset || vcpMovement) options.movement = vcpPreset || vcpMovement!
    if (vcpMode) options.mode = vcpMode
    vcpSoul
      ?.split(',')
      .slice(0, 4)
      .forEach((val, i) => {
        const n = parseFloat(val)
        if (Number.isFinite(n)) options[['thermalSoul', 'valence', 'arousal', 'entropy'][i]] = n
      })
    if (vcpAccent) {
      if (vcpAccent[0] === '#') options.accentHex = vcpAccent
      else if (Number.isFinite(parseFloat(vcpAccent))) options.accentHue = parseFloat(vcpAccent)
    }
    const { hex } = engine.generate(options)
    const style = node.style
    for (const [key, value] of Object.entries(hex))
      style.setProperty('--vcp-' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value)
    if (!style.background && !style.backgroundColor) style.background = 'var(--vcp-base)'
    style.color ||= 'var(--vcp-text-primary)'
    if (!style.paddingTop && !style.paddingLeft) style.padding = '20px'
    style.borderRadius ||= '16px'
    if (!style.border && !style.borderColor) style.border = '1px solid var(--vcp-border)'
    style.boxSizing ||= 'border-box'
    node.dataset.vcpColorDone = 'true'
  }
}

const lookups = new WeakMap<Call, Promise<Inventory>>()
const mountedLookups = new WeakMap<Call, Promise<Inventory>>()
export async function typefaces(text: string, style: HTMLStyleElement, call: Call, signal: AbortSignal) {
  const names = detectFaces(text)
  if (!names.length) return
  // Only scan mounted directories when a selected local face needs resolving.
  const local = names.some(name => localFace.test(name))
  const requests = local ? mountedLookups : lookups
  let lookup = requests.get(call)
  if (!lookup) {
    lookup = call(local ? 'list-fonts' : 'font-aliases').finally(() => requests.delete(call))
    requests.set(call, lookup)
  }
  const aliases = await lookup
  if (signal.aborted) return
  style.textContent += useFaces(aliases, names)
}
