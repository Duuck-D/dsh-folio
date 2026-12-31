import { once, vendor } from '../core/tasks.ts'
import { detectFaces, localFace, useFaces } from '../core/typefaces.ts'
import type { Call, Inventory } from '../core/model.ts'

interface Palette {
  generate(options: Record<string, string | number>): { hex: Record<string, string> }
}
export const diagrams = once<typeof import('../media/diagrams.ts')>(
  retry => import(vendor('folio-diagrams.js', retry)),
)
const math = once<typeof import('../media/math.ts')>(async retry => {
  const module = (await import(vendor('folio-math.js', retry))) as typeof import('../media/math.ts')
  if (!document.querySelector('style[data-folio-math]')) {
    const node = document.createElement('style')
    node.dataset.folioMath = ''
    node.textContent = module.styles.match(/@font-face\s*\{[^}]*\}/g)?.join('\n') || ''
    document.head.append(node)
  }
  return module
})

export function hasMath(root: HTMLElement) {
  return /\$\$[\s\S]+?\$\$|\$[^\s$][^$\n]*?\$|\\\(|\\\[|\\begin\{(?:align|equation|gather)/.test(
    root.textContent || '',
  )
}
export async function typeset(root: HTMLElement, style: HTMLStyleElement, signal: AbortSignal) {
  const { render, styles } = await math()
  if (signal.aborted) return
  style.textContent += styles
  render(root)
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
