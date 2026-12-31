import type { Catalog, RenderModule } from '../core/ports.ts'
import { additive } from '../core/metrics.ts'

// A template is an explicit projection, never "copy source and blank the numbers".
// Rebuild only layout nodes, native chart fields and selected vector geometry.
const html = new Set(
  'div header footer output h1 h2 h3 h4 h5 h6 nav section main article aside figure figcaption details summary p span br hr strong b small em i u s mark sup sub time a ul ol li dl dt dd table thead tbody tfoot tr th td caption blockquote pre code'.split(
    ' ',
  ),
)
const svg = new Set(
  'svg g path rect circle ellipse line polyline polygon defs clipPath mask linearGradient radialGradient stop text tspan'.split(
    ' ',
  ),
)
const markers =
  /^(?:title|kicker|metric|number|note|grid|body|lead|caption|badge|card|section|label|value|stack)$/
const chartSelector = '[data-folio-bars],[data-folio-trend]'
const svgNS = 'http://www.w3.org/2000/svg'
const relativeSize = /(?:^|[;{])\s*(?:width|height|flex-basis)\s*:\s*(?!100%)[\d.]+%/i

function stylesheet(root: HTMLElement) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(Array.from(root.querySelectorAll('style'), s => s.textContent).join('\n'))
  return sheet.cssRules
}

function measuredShape(root: HTMLElement, list: CSSRuleList): boolean {
  for (const rule of list) {
    if (rule instanceof CSSStyleRule && relativeSize.test(rule.style.cssText)) {
      // Sizing a responsive SVG is common. A bar in the same stylesheet
      // still needs an explicit decision even if the card has an illustration.
      try {
        const targets = root.querySelectorAll(rule.selectorText)
        if (
          !targets.length ||
          root.matches(rule.selectorText) ||
          Array.from(targets).some(n => n.localName !== 'svg')
        )
          return true
      } catch {
        return true
      }
    } else if (
      (rule instanceof CSSMediaRule || rule instanceof CSSContainerRule) &&
      measuredShape(root, rule.cssRules)
    )
      return true
  }
  return false
}

// Shapes and style rules can encode old data even when all text has gone.
// This is a suggestion, not a guarantee. Always expose the choice and warning.
export function artworkDefault(root: HTMLElement) {
  const vectors = root.querySelectorAll('svg')
  const styles = root.querySelectorAll('style,[style]')
  if (!vectors.length && !styles.length && !root.hasAttribute('style')) return undefined
  if (root.querySelector('[role="progressbar"],[role="meter"],[aria-valuenow]')) return false
  for (const drawing of vectors) {
    if (drawing.closest('[data-folio-static]')) continue
    if (
      drawing.querySelector('polyline,polygon,circle[stroke-dasharray],rect[width$="%"],rect[height$="%"]') ||
      (!drawing.matches('[aria-hidden="true"],[role="img"]') &&
        drawing.querySelector('path,rect,circle,ellipse,line'))
    )
      return false
  }
  for (const node of [root, ...styles]) {
    const sheet = node.localName === 'style'
    const css = (sheet ? node.textContent : (node as HTMLElement).style?.cssText) || ''
    if (/conic-gradient\s*\(|scale[xy]?\s*\(/i.test(css)) return false
    if (relativeSize.test(css) && (!sheet || measuredShape(root, stylesheet(root)))) return false
  }
  return true
}

function tokens() {
  // Selectors, class names and custom property names can themselves identify
  // a session or person. Give them local names in both the DOM and CSS.
  const mapped = new Map<string, string>()
  function rename(token: string) {
    if (/^(?:#vcp-root|--vcp-(?:accent|paper|ink|secondary))$/.test(token)) return token
    if (!mapped.has(token)) {
      const prefix = token.startsWith('--') ? '--' : token[0]
      mapped.set(token, prefix + 'f' + (mapped.size + 1))
    }
    return mapped.get(token)!
  }

  function selector(text: string) {
    if (/[^a-zA-Z0-9_#.,:()\s>+~\[\]-]/.test(text)) return ''
    const result = text.replace(/[.#][\w-]+/g, rename)
    const names = result.replace(/[.#][\w-]+/g, '').match(/[a-zA-Z][\w-]*/g) || []
    return names.every(
      n =>
        html.has(n) ||
        svg.has(n) ||
        /^(?:where|is|not|nth-child|last-child|first-child|open|hover|focus-visible|webkit-details-marker|odd|even|n|data-folio-(?:bars|trend|axis|plot|row|fill|label|value|unit|scale))$/.test(
          n,
        ) ||
        (n.startsWith('data-vcp-') && markers.test(n.slice(9))),
    )
      ? result
      : ''
  }

  function declarations(style: CSSStyleDeclaration) {
    const clean = document.createElement('div').style
    for (const key of Array.from(style)) {
      let value = style.getPropertyValue(key).trim()
      if (key.startsWith('--')) {
        // Never store arbitrary text in a custom property, including unused ones.
        if (CSS.supports('color', value) && !/[\\'"<>;{}@]|\/\*|(?:var|attr|env)\s*\(/i.test(value))
          clean.setProperty(rename(key), value)
        continue
      }
      if (
        !/^(?:background(?:-color|-image|-size|-position|-repeat)?|border(?:-[\w-]+)?|box-shadow|box-sizing|color|display|flex(?:-[\w-]+)?|align-\w+|justify-\w+|place-\w+|order|(?:row-|column-)?gap|grid-template-(?:columns|rows)|(?:min-|max-)?(?:width|height)|font-(?:size|style|weight|variant-numeric)|line-height|letter-spacing|text-align|white-space|word-break|overflow(?:-x|-y|-wrap)?|isolation|opacity|position|inset|top|left|bottom|right|z-index|transform|padding(?:-\w+)?|margin(?:-\w+)?|fill|stroke)$/.test(
          key,
        )
      )
        continue
      if (
        /[^a-zA-Z0-9#.,()+%*/\s-]|\/\*|(?:url|attr|env|image|paint|element|image-set|cross-fade|src)\s*\(/i.test(
          value,
        )
      )
        continue
      if (key === 'position' && /fixed|sticky/i.test(value)) continue
      // var() fallbacks can hold arbitrary strings even on typed properties.
      if (/var\(/i.test(value.replace(/var\(--[\w-]+\)/gi, ''))) continue
      const normalized = value.replace(/var\(--[\w-]+\)/gi, 'currentcolor')
      if (!CSS.supports(key, normalized)) continue
      value = value.replace(/--[\w-]+/g, rename)
      clean.setProperty(key, value, style.getPropertyPriority(key))
    }
    return clean.cssText
  }

  function rules(list: CSSRuleList): string {
    const output: string[] = []
    for (const rule of list) {
      if (rule instanceof CSSStyleRule) {
        const select = selector(rule.selectorText)
        const style = declarations(rule.style)
        if (select && style) output.push(select + '{' + style + '}')
      } else if (rule instanceof CSSContainerRule || rule instanceof CSSMediaRule) {
        const header = rule.cssText.split('{', 1)[0].trim()
        if (
          /^@(container(?: folio-card)?|media)\s+\((?:(?:min-|max-)?(?:width|height))\s*[:=<>]+\s*[\d.]+(?:px|em|rem)\)$/.test(
            header,
          )
        )
          output.push(header + '{' + rules(rule.cssRules) + '}')
      }
    }
    return output.join('\n')
  }
  return { rename, declarations, rules }
}

function geometry(el: Element, dest: Element, rename: (s: string) => string) {
  for (const { name, value } of el.attributes) {
    if (
      /^(?:viewBox|x|y|dx|dy|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|points|opacity|offset|stroke-width|stroke-dasharray|fill-opacity|stroke-opacity|font-size|font-weight)$/.test(
        name,
      )
    ) {
      if (/^[\d\s,.-]+%?$/.test(value)) dest.setAttribute(name, value)
    } else if (name === 'text-anchor' && /^(?:start|middle|end)$/.test(value)) dest.setAttribute(name, value)
    else if (name === 'd' && /^[MmLlHhVvCcSsQqTtAaZzEe\d\s,.+-]+$/.test(value)) dest.setAttribute(name, value)
    else if (/^(?:fill|stroke|stop-color|clip-path|mask)$/.test(name)) {
      const ref = value.match(/^url\((#[\w-]+)\)$/)
      if (ref) dest.setAttribute(name, 'url(' + rename(ref[1]) + ')')
      else if (/^#[a-f\d]{3,8}$/i.test(value) || /^(?:white|black|none|currentColor|transparent)$/.test(value))
        dest.setAttribute(name, value)
    } else if (
      name === 'transform' &&
      /^(?:(?:translate|scale|rotate|matrix|skewX|skewY)\([\d,\s.+-]+\)\s*)+$/.test(value)
    )
      dest.setAttribute(name, value)
    else if (
      name === 'preserveAspectRatio' &&
      /^(?:none|x(?:Min|Mid|Max)Y(?:Min|Mid|Max)(?: (?:meet|slice))?)$/.test(value)
    )
      dest.setAttribute(name, value)
    else if (
      /^(?:stroke-linecap|stroke-linejoin|fill-rule)$/.test(name) &&
      /^(?:round|square|bevel|miter|butt|evenodd|nonzero)$/.test(value)
    )
      dest.setAttribute(name, value)
  }
}

function placeholder(el: Element, node: Node) {
  const text = node.textContent || ''
  if (!text.trim()) return ''
  if (/^[。，、！：；？,.?!\s]+$/.test(text)) return text.trim()
  // The noun following a bound counter (e.g. 封 + 信) belongs to the old
  // subject. A different metric can use a different unit with no suffix.
  const previous = node.previousSibling
  if (previous instanceof Element && previous.matches('[data-folio-bind="sum"] + [data-folio-bind="unit"]'))
    return ''
  if (el.closest('summary')) return '展开详情'
  if (el.closest('h1,h2,[data-vcp-title]')) return '标题'
  if (el.closest('h3,h4,h5,h6')) return '小标题'
  if (el.querySelector('[data-folio-bind="sum"],[data-folio-bind="max"]')) return '单位'
  return '正文'
}

export function templateSource(
  root: HTMLElement,
  engine: RenderModule,
  catalog: Catalog,
  { override = '', keepNames = false, artwork = true } = {},
) {
  const doc = root.ownerDocument
  const { rename, declarations, rules } = tokens()
  const valid = engine.bindCard(root, true)
  const groups = engine.chartSources(root)
  const positions = new Map<Element, number>(groups.map(({ element }, i) => [element, i]))
  const rowName = (label: string, i: number) => (keepNames && label) || '项目 ' + (i + 1)
  const chartKey = (i: number) => 'chart-' + (i + 1)

  function bind(from: Element, to: Element) {
    const field = from.getAttribute('data-folio-bind')
    if (!field || !valid.has(from)) return false
    if (field !== 'issue') {
      const name = from.getAttribute('data-folio-for')?.trim()
      const matches = name
        ? groups.filter(({ element, series }) => (element.dataset.folioKey?.trim() || series.metric) === name)
        : groups
      if (matches.length !== 1) return false
      const chart = matches[0]
      if (field === 'value' || field === 'item-change') {
        const label = from.getAttribute('data-folio-item')?.trim()
        const row = chart.series.rows.findIndex(r => r.label === label)
        if (row < 0 || chart.series.rows.some((r, i) => r.label === label && i !== row)) return false
        to.setAttribute('data-folio-item', rowName(chart.series.rows[row].label, row))
      }
      to.setAttribute('data-folio-for', chartKey(groups.indexOf(chart)))
    }
    to.setAttribute('data-folio-bind', field)
    to.textContent = '—'
    return true
  }

  function project(el: Element): Element | null {
    const tag = el.localName
    const isSvg = el.namespaceURI === svgNS
    if (!(isSvg ? svg : html).has(tag) || el.hasAttribute('hidden')) return null
    if (!artwork && isSvg) {
      // Removing the drawing must not remove its verified live readings.
      const values = doc.createElement('span')
      for (const leaf of el.querySelectorAll('text[data-folio-bind],tspan[data-folio-bind]')) {
        const value = doc.createElement('span')
        if (bind(leaf, value)) values.append(value, ' ')
      }
      return values.childElementCount ? values : null
    }
    const result = isSvg ? doc.createElementNS(svgNS, tag) : doc.createElement(tag)
    if (isSvg) geometry(el, result, rename)
    if (artwork) {
      if (el.id) result.id = rename('#' + el.id).slice(1)
      for (const name of el.classList) result.classList.add(rename('.' + name).slice(1))
      if (el.hasAttribute('style')) {
        const css = declarations((el as HTMLElement).style)
        if (css) result.setAttribute('style', css)
      }
    }
    for (const { name } of el.attributes) {
      if (name.startsWith('data-vcp-') && markers.test(name.slice(9))) result.setAttribute(name, '')
    }
    const index = positions.get(el)
    if (index !== undefined) {
      const { series } = groups[index]
      result.setAttribute('data-folio-' + series.kind, keepNames ? series.unit : '')
      result.setAttribute('data-folio-metric', (keepNames && series.metric) || '指标 ' + (index + 1))
      result.setAttribute('data-folio-key', chartKey(index))
      if (additive(series)) result.setAttribute('data-folio-aggregate', 'sum')
      series.rows.forEach(({ label, time }, i) => {
        const row = doc.createElement('span')
        row.setAttribute('data-value', '')
        if (keepNames && Number.isFinite(time)) row.setAttribute('data-x', String(time))
        row.textContent = rowName(label, i)
        result.append(row)
      })
    } else if (!bind(el, result)) {
      for (const node of el.childNodes) {
        if (node instanceof Element) {
          const copy = project(node)
          if (copy) result.append(copy)
        } else if (!isSvg && node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
          result.append(placeholder(el, node))
        }
      }
      if (isSvg && (tag === 'text' || tag === 'tspan') && !result.childElementCount) return null
    }
    return result
  }
  const result = project(root)
  if (!result) throw new Error('无法从这张卡提取版式')
  result.id = 'vcp-root'
  const theme = override || root.dataset.vcpStyle || ''
  const preset = theme === 'auto' ? 'auto' : catalog.presetSlug(theme)
  if (preset) result.setAttribute('data-vcp-style', preset)
  if (!result.querySelector('svg,' + chartSelector) && !result.textContent?.trim())
    throw new Error(
      artwork
        ? '没有可以保留的静态版式，可选择「引用此卡」'
        : '移除插画和样式后没有可保留的版式，请核对后选择是否保留插画。',
    )
  if (artwork) {
    const css = rules(stylesheet(root))
    if (css) {
      const style = doc.createElement('style')
      style.textContent = css
      result.prepend(style)
    }
  }
  return result.outerHTML
}
