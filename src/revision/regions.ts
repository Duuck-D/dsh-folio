import { validateRegion, validateSuggestion, type Region, type Suggestion } from '../core/revision.ts'
import { bareChart } from '../core/segments.ts'
import { timeAxis } from '../core/series.ts'
import { readSeries } from '../renderer/read-series.ts'

export type Target = { id: string; label: string; region: Region }

// Positions are local to one inert, sanitized tree. Neither a model reply nor
// a saved card may supply selectors, node offsets or replacement markup.
type Source = { root: HTMLElement; html: string }
const positions = new WeakMap<Target, { source: Source; index: number; element: Element }>()
const marker = 'data-folio-region'
const chart = '[data-folio-bars],[data-folio-trend]'
const heading = 'h1,h2,h3,h4,h5,h6,[role="heading"],[data-vcp-title]'
const paragraph = 'p,li,blockquote,dt,dd,caption,figcaption,summary'
const excluded =
  'style,script,pre,code,kbd,math,template,button,textarea,select,form,[hidden],[data-folio-bind],[data-value],[data-vcp-number],.mermaid'

function words(element: Element, title: boolean) {
  // Only one independent text node. Do not flatten heading icons, emphasis,
  // an issue badge, or adjacent fields into the text sent to the model.
  let leaf: Text | undefined
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const parent = node.parentElement!
    if (parent.closest('svg,' + chart + ',' + excluded) || (title && parent.closest('small'))) continue
    if (leaf) return
    leaf = node as Text
  }
  return leaf
}

export function hexColor(value: string | null) {
  const raw = value?.trim()
  if (!raw) return
  if (/^#[\da-f]{6}$/i.test(raw)) return raw.toUpperCase()
  if (/^#[\da-f]{3}$/i.test(raw))
    return (
      '#' +
      [...raw.slice(1)]
        .map(c => c + c)
        .join('')
        .toUpperCase()
    )
  // CSSOM serializes inline SVG colors as rgb(). Leave transparency,
  // gradients, currentColor, custom properties and references untouched.
  const rgb = /^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/i.exec(raw)
  if (rgb && rgb.slice(1).every(n => Number(n) < 256))
    return (
      '#' +
      rgb
        .slice(1)
        .map(n => Number(n).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    )
}

function number(node: Element, field: string, fallback = 0) {
  const value = parseFloat(node.getAttribute(field) || '')
  return Number.isFinite(value) ? Math.max(0, value) : fallback
}

// Prefer prominent shapes to faint backgrounds and hairlines. Use only
// author attributes, without mounting the art or measuring a live document.
function weight(node: Element) {
  if (node.localName === 'circle') return number(node, 'r') * 2
  if (node.localName === 'ellipse') return 2 * Math.sqrt(number(node, 'rx') * number(node, 'ry'))
  if (node.localName === 'rect') return Math.sqrt(number(node, 'width') * number(node, 'height'))
  if (node.localName === 'g' || node.localName === 'svg') return node.childElementCount * 9
  return Math.min(220, (node.getAttribute('d') || node.getAttribute('points') || '').length)
}

function palette(svg: Element, replacements?: Map<string, string>) {
  const scores = new Map<string, number>()
  for (const node of [svg, ...svg.querySelectorAll<SVGElement>('[fill],[stroke],[stop-color],[style]')]) {
    // In a luminance mask white reveals a shape and black erases it.
    // These are geometry, even if the same swatch appears in the artwork.
    if (node.closest('mask,clipPath')) continue
    const style = (node as SVGElement).style
    for (const property of ['fill', 'stroke', 'stop-color']) {
      const inline = style.getPropertyValue(property)
      const value = hexColor(inline || node.getAttribute(property))
      if (!value) continue
      const color = replacements?.get(value)
      if (color && value !== color) {
        if (inline) style.setProperty(property, color, style.getPropertyPriority(property))
        else node.setAttribute(property, color)
      }
      if (replacements) continue
      const opacity = number(node, 'opacity', 1) * number(node, property + '-opacity', 1)
      const size = (weight(node) || 6) * (property === 'stroke' ? 0.2 : 1)
      if (opacity > 0) scores.set(value, (scores.get(value) || 0) + size * Math.min(opacity, 1))
    }
  }
  return [...scores]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([color]) => color)
}

// A symbol, paint server or clip path can be reused outside its own SVG. In
// that case recoloring even one of its stops would alter an unselected image.
function sharedArt(root: HTMLElement) {
  const shared = new Set<Element>()
  const byId = new Map<string, Element>()
  for (const node of root.querySelectorAll('svg[id],svg [id]')) {
    let art = node.closest('svg')!
    while (art.parentElement?.closest('svg')) art = art.parentElement.closest('svg')!
    const previous = byId.get(node.id)
    if (previous && previous !== art) {
      shared.add(previous)
      shared.add(art)
    }
    byId.set(node.id, art)
  }
  if (!byId.size) return shared
  for (const node of [root, ...root.querySelectorAll('*')]) {
    const check = (id: string) => {
      const art = byId.get(id)
      if (art && !art.contains(node)) shared.add(art)
    }
    const href = node.getAttribute('href') || node.getAttribute('xlink:href')
    if (href?.startsWith('#')) check(href.slice(1))
    const refs = (value: string) => {
      for (const match of value.matchAll(/url\(\s*['"]?#([\w.-]+)/gi)) check(match[1])
    }
    for (const attr of node.attributes) refs(attr.value)
    if (node.localName === 'style') refs(node.textContent || '')
  }
  return shared
}

function describe(element: Element): { label: string; region: Region } | undefined {
  if (element.closest(excluded) || element.parentElement?.closest(chart + ',svg')) return
  if (element.matches(chart)) {
    const series = readSeries(element as HTMLElement)?.series
    if (!series?.rows.some(row => row.value !== null)) return
    if (series.kind === 'trend' && (series.rows.length < 2 || timeAxis(series.rows).invalid)) return
    const kind = series.kind === 'bars' ? '条形图' : '趋势图'
    return {
      label: [series.metric, kind].filter(Boolean).join(' · '),
      region: { kind: 'chart', chart: series.kind },
    }
  }
  if (element.localName === 'svg') {
    const name = element.getAttribute('aria-label') || element.querySelector('title')?.textContent
    if (
      !name &&
      (element.parentElement?.closest(heading + ',summary') ||
        (number(element, 'width', 100) <= 36 && number(element, 'height', 100) <= 36))
    )
      return
    const colors = palette(element)
    if (!colors.length) return
    return { label: name?.trim() || '插画', region: { kind: 'illustration', colors } }
  }
  const title = element.matches(heading)
  if (
    !title &&
    ((!element.matches(paragraph) && element.childElementCount) ||
      element.parentElement?.closest(heading + ',' + paragraph) ||
      element.querySelector('[data-folio-bind],' + chart + ',' + heading + ',' + paragraph))
  )
    return
  const text = words(element, title)?.data.trim()
  // A user can turn a short title into “2027” or a single pictogram.
  // Keep the same target so the resulting draft stays editable and saveable.
  if (!text) return
  return { label: text, region: { kind: title ? 'title' : 'text', text } }
}

export function targets(root: HTMLElement): Target[] {
  const source = { root, html: root.outerHTML }
  const result: Target[] = []
  const selector = [chart, heading, paragraph, 'svg,div,span'].join(',')
  const count = new Map<string, number>()
  const shared = sharedArt(root)
  for (const [index, element] of [root, ...root.querySelectorAll('*')].entries()) {
    // drawCharts only processes descendants, never the card root itself.
    if (!element.matches(selector) || shared.has(element) || (element === root && element.matches(chart)))
      continue
    const part = describe(element)
    if (!part) continue
    let region: Region
    try {
      region = validateRegion(part.region)
    } catch {
      continue
    }
    const name = part.label.replace(/\s+/g, ' ').trim()
    const short = name.length > 36 ? Array.from(name).slice(0, 35).join('') + '…' : name
    const n = (count.get(short) || 0) + 1
    count.set(short, n)
    const label = n === 1 ? short : short + ' · ' + n
    if (region.kind === 'illustration') Object.freeze(region.colors)
    const target = Object.freeze({ id: 'r' + (result.length + 1), label, region: Object.freeze(region) })
    positions.set(target, { source, index, element })
    result.push(target)
  }
  return result
}

// Identical and truncated labels are renumbered in document order after a move.
export function targetForElement(items: Target[], element: Element) {
  return items.find(item => positions.get(item)?.element === element)
}

function clone(root: HTMLElement) {
  const html = root.outerHTML
  const copy = root.cloneNode(true) as HTMLElement
  const nodes = [copy, ...copy.querySelectorAll('*')]
  for (const node of nodes) node.removeAttribute(marker)
  function resolve(item: Target) {
    const entry = positions.get(item)
    if (!entry || entry.source.root !== root || entry.source.html !== html)
      throw Error('卡片已更新，请重新选择区域。')
    return nodes[entry.index]
  }
  return { copy, resolve }
}

// The read-only renderer may synthesize chart details. Track only
// disclosures authored in the inert original, never a live open state.
export function targetFolds(root: HTMLElement, target: Target) {
  const entry = positions.get(target)
  if (!entry || entry.source.root !== root) return []
  const { element } = entry
  const all = Array.from(root.querySelectorAll('details'))
  return all.flatMap((fold, i) =>
    fold.contains(element) && !fold.querySelector(':scope > summary')?.contains(element) ? [i] : [],
  )
}

// Selection marks are generated only for the editor's disposable preview.
export function markRegions(root: HTMLElement, items: Target[]) {
  const { copy, resolve } = clone(root)
  for (const item of items) resolve(item).setAttribute(marker, item.id)
  return copy.outerHTML
}

function paintClass(root: HTMLElement, element: Element, sheet: HTMLStyleElement) {
  const style = (element as HTMLElement).style
  return Array.from(element.classList).find(
    cls =>
      /^folio-paint-\d+$/.test(cls) &&
      style.getPropertyValue('--' + cls + '-ink') &&
      sheet.textContent?.includes('#vcp-root .' + cls + ' ') &&
      root.querySelectorAll('.' + cls).length === 1,
  )
}

// Older cards only have rules for the original chart type. Keep the generated
// class and add the missing rules once, including when a chart is converted
// without a new color selection.
function addChartRules(sheet: HTMLStyleElement, name: string, trend: boolean) {
  const key = '--' + name
  const scope = '#vcp-root .' + name
  if (sheet.textContent?.includes(scope + (trend ? ' [data-folio-graph]' : ' [data-folio-fill]'))) return false
  const css = trend
    ? `
${scope} [data-folio-graph] > svg > path{stroke:var(${key}-ink)!important}
${scope} [data-folio-point]{background:var(${key}-fill)!important}
${scope} [data-folio-graph]{background-image:var(${key}-wash,none)!important}`
    : `
${scope} [data-folio-fill]{background:var(${key}-fill)!important}
${scope} [data-folio-fill][data-negative]{background:repeating-linear-gradient(-45deg,var(${key}-ink) 0 4px,transparent 4px 6px)!important}`
  sheet.append(css)
  return true
}

export function syncChartPaint(root: HTMLElement, element: HTMLElement) {
  const sheet = root.querySelector('style')
  if (!sheet) return
  const name = paintClass(root, element, sheet)
  if (name) addChartRules(sheet, name, element.hasAttribute('data-folio-trend'))
}

type ChartSuggestion = Extract<Suggestion, { kind: 'chart' }>
function colorChart(root: HTMLElement, element: Element, { color, variant }: ChartSuggestion) {
  // Adding this chart's first style must not drop the automatic
  // preset from the surrounding card or any sibling chart.
  if (!root.dataset.vcpStyle?.trim() && bareChart(root.outerHTML)) root.dataset.vcpStyle = 'auto'
  // Names are generated locally. Keep one group of rules per selected chart,
  // even after editing an existing variation many times.
  const style = (element as HTMLElement).style
  const sheet = root.querySelector('style') || root.ownerDocument.createElement('style')
  let name = paintClass(root, element, sheet)
  if (!name) {
    const used = new Set(root.outerHTML.match(/folio-paint-\d+/g))
    let n = 1
    while (used.has('folio-paint-' + n)) n++
    name = 'folio-paint-' + n
    element.classList.add(name)
  }
  const light = `color-mix(in srgb,${color} 68%,white)`
  const ink = variant === 'soft' ? light : color
  const fill = variant === 'gradient' ? `linear-gradient(90deg,${color},${light})` : ink
  const wash =
    variant === 'gradient' ? `linear-gradient(transparent,color-mix(in srgb,${color} 12%,transparent))` : 'none'
  const key = '--' + name
  const added = addChartRules(sheet, name, element.hasAttribute('data-folio-trend'))
  if (!added && style.getPropertyValue(key + '-ink') === ink && style.getPropertyValue(key + '-fill') === fill)
    throw Error('建议与图表原配色相同，请换个要求重试。')
  style.setProperty(key + '-ink', ink)
  style.setProperty(key + '-fill', fill)
  style.setProperty(key + '-wash', wash)
  if (!sheet.parentElement) root.prepend(sheet)
}

export function renderRegion(root: HTMLElement, target: Target, suggestion: Suggestion) {
  const { copy, resolve } = clone(root)
  const element = resolve(target)
  const change = validateSuggestion(target.region, suggestion)
  if (change.kind === 'illustration' && target.region.kind === 'illustration') {
    palette(element, new Map(target.region.colors.map((original, i) => [original, change.colors[i]])))
  } else if (change.kind === 'chart') {
    colorChart(copy, element, change)
  } else if ('text' in change) {
    const node = words(element, change.kind === 'title')!
    node.data = node.data.replace(/\S[\s\S]*\S|\S/u, () => change.text)
  }
  return copy.outerHTML
}

// Read the inert source for control state. Only clone it when committing an edit.
export function selectionElement(root: HTMLElement, target: Target) {
  const entry = positions.get(target)
  if (!entry || entry.source.root !== root) throw Error('卡片已更新，请重新选择区域。')
  return entry.element as HTMLElement | SVGElement
}

// Layout controls share the target's checked position with local edits.
export function editableCopy(root: HTMLElement, target: Target) {
  const { copy, resolve } = clone(root)
  return { copy, element: resolve(target) as HTMLElement | SVGElement }
}
