import purify from 'dompurify'
import { bindCard, chartSources } from './bindings.ts'

// Support the fixed-reply shortcut without evaluating even a fragment of JavaScript.
purify.addHook('beforeSanitizeAttributes', node => {
  if (!(node instanceof Element)) return
  // A reply may only live on an explicit control. Never read an internal marker
  // supplied by the model on a wrapper, image, chart, or arbitrary content.
  node.removeAttribute('data-folio-reply')
  if (!node.matches('button,a,[role="button"]')) return
  const action = node.getAttribute('onclick')
  if (!action) return
  const literal = action.match(
    /^\s*(?:window\.)?input\(\s*(?:"([^"\\\r\n]{1,2000})"|'([^'\\\r\n]{1,2000})')\s*\)\s*;?\s*$/,
  )
  if (literal) node.setAttribute('data-folio-reply', literal[1] || literal[2])
})

const forbidden = [
  'script',
  'object',
  'embed',
  'base',
  'link',
  'meta',
  'template',
  'noscript',
  'portal',
  'slot',
  'frame',
  'frameset',
  'applet',
  'fencedframe',
  'animate',
  'animateMotion',
  'animateTransform',
  'set',
  'foreignObject',
]
const blocked = [
  'autofocus',
  'is',
  'srcdoc',
  'srcset',
  'formaction',
  'action',
  'form',
  'sandbox',
  'allow',
  'name',
  'nonce',
  'part',
  'exportparts',
  'data-plugin',
  'slot',
  'popover',
  'popovertarget',
  'commandfor',
  'autoplay',
  'ping',
  'download',
  'accesskey',
  'contenteditable',
  'data-folio-diagram',
  'data-folio-stage',
  'data-folio-fit',
  'data-folio-graph',
  'data-folio-inspect',
  'data-folio-readings',
  'data-folio-highlight',
  'data-folio-linked',
]

export function secureLinks(container: Element, readOnly: boolean) {
  let external = false
  for (const frame of container.querySelectorAll('iframe')) {
    const source = frame.getAttribute('src') || ''
    if (!/^https?:\/\/[^\s/]/i.test(source)) {
      frame.remove()
      continue
    }
    frame.setAttribute('sandbox', '')
    frame.setAttribute('referrerpolicy', 'no-referrer')
    frame.setAttribute('loading', 'lazy')
  }
  for (const link of container.querySelectorAll('a,area')) {
    const href = link.getAttribute('href') || link.getAttribute('xlink:href') || ''
    link.removeAttribute('xlink:href')
    if (readOnly || !/^(?:https?:\/\/|mailto:|tel:|#)/i.test(href)) {
      link.removeAttribute('href')
      link.removeAttribute('target')
      continue
    }
    if (/^https?:\/\//i.test(href)) external = true
    link.setAttribute('href', href)
    link.setAttribute('target', '_blank')
    link.setAttribute('rel', 'noopener noreferrer')
  }
  for (const image of container.querySelectorAll('img')) {
    image.referrerPolicy = 'no-referrer'
    image.decoding = 'async'
  }
  for (const input of container.querySelectorAll('input')) {
    if (['file', 'image', 'password'].includes(input.type)) input.disabled = true
    input.autocomplete = 'off'
  }
  return external
}

function remapPage(selector: string) {
  // Normalize html/body chains in selectors only, leaving strings, URLs, .body
  // and [data-body] unaffected. The sheet is already encapsulated by a ShadowRoot.
  return selector.replace(
    /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\[[^\]]*]|(^|[\s>~+,(])(?:(?:html|:root)(?![\w-])(?:\s*(?:>\s*)?body(?![\w-]))?|body(?![\w-]))/gi,
    (whole, prefix: string | undefined) => (prefix === undefined ? whole : prefix + '.vcp-page-host'),
  )
}

// CSSOM serializes literal colons and ampersands in identifiers as escapes.
// Transform only selector tokens, never strings, attributes or escaped class names.
const selectorTokens = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\\.|:root(?![\w-])|&/gi

function hiddenSelector(rule: CSSRule): string {
  const selectors: string[] = []
  for (let current: CSSRule | null = rule; current; current = current.parentRule) {
    if (current instanceof CSSStyleRule) selectors.push(current.selectorText)
    else if (typeof CSSNestedDeclarations !== 'undefined' && current instanceof CSSNestedDeclarations) continue
    // A layer has no visibility condition. A responsive or starting style
    // can be hidden in one viewport or animation frame and visible in another.
    else if (!(typeof CSSLayerBlockRule !== 'undefined' && current instanceof CSSLayerBlockRule)) return ''
  }
  let selector = selectors.pop() || ''
  while (selectors.length) {
    // Native nesting serializes implicit descendant combinators with & too.
    // Bound expansion for repeated & in deeply nested selectors.
    const parent = ':is(' + selector + ')'
    const child = selectors.pop()!
    let length = child.length
    selector = child.replace(selectorTokens, token => {
      if (token !== '&') return token
      length += parent.length
      if (length > 65536) throw Error('嵌套样式过长，无法检查隐藏内容。')
      return parent
    })
  }
  return selector
}

export function isolatedCss(css: string, page: boolean, reusable = false, material?: HTMLElement) {
  if (!css.trim()) return ''
  // CSSOM closes unfinished blocks in streamed CSS. Preserve its serialization
  // of selectors and groups, filtering the declarations separately at every depth.
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(css)
  const hidden = new Set<Element>()
  function declarations(rule: CSSStyleRule | CSSNestedDeclarations) {
    const style = rule.style
    if (material && hiddenStyle(style)) {
      const selector = hiddenSelector(rule)
      if (selector) {
        try {
          if (material.matches(selector)) hidden.add(material)
          else for (const el of material.querySelectorAll(selector)) hidden.add(el)
        } catch {
          // Shadow-only selectors may be invalid in a detached DOM query.
        }
      }
    }
    if (reusable && remote(style.cssText)) {
      for (const name of Array.from(style)) {
        if (remote(name) || remote(style.getPropertyValue(name))) style.removeProperty(name)
      }
      if (remote(style.cssText)) style.cssText = ''
    }
  }
  function keep(rule: CSSRule): boolean {
    if (rule instanceof CSSStyleRule) {
      const selector = rule.selectorText
      const mapped = page
        ? remapPage(selector)
        : selector.replace(selectorTokens, token => (token.toLowerCase() === ':root' ? '#vcp-root' : token))
      if (mapped !== selector) rule.selectorText = mapped
      declarations(rule)
      if (rule.cssRules?.length) filter(rule)
      return true
    }
    if (typeof CSSNestedDeclarations !== 'undefined' && rule instanceof CSSNestedDeclarations) {
      declarations(rule)
      return true
    }
    if (rule instanceof CSSKeyframesRule) return !reusable || !remote(rule.cssText)
    if (typeof CSSLayerStatementRule !== 'undefined' && rule instanceof CSSLayerStatementRule) return true
    if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule || rule instanceof CSSContainerRule) {
      if (reusable && remote(rule.conditionText)) return false
      filter(rule)
      return true
    }
    if (
      (typeof CSSLayerBlockRule !== 'undefined' && rule instanceof CSSLayerBlockRule) ||
      (typeof CSSStartingStyleRule !== 'undefined' && rule instanceof CSSStartingStyleRule)
    ) {
      filter(rule)
      return true
    }
    return false
  }
  function filter(parent: CSSStyleSheet | CSSGroupingRule) {
    const rules = parent.cssRules
    for (let i = rules.length - 1; i >= 0; i--) if (!keep(rules[i])) parent.deleteRule(i)
  }
  filter(sheet)
  // Resolve all positional selectors against the same detached tree.
  for (const el of hidden) {
    if (el === material) el.replaceChildren()
    else el.remove()
  }
  const body = Array.from(sheet.cssRules, rule => rule.cssText).join('\n')
  return !reusable && typeof CSSScopeRule !== 'undefined' ? '@scope ([data-folio-stage]){' + body + '}' : body
}

function parse(source: string, page: boolean, readOnly: boolean, bind = true) {
  const doc = purify.sanitize(source, {
    WHOLE_DOCUMENT: true,
    RETURN_DOM: true,
    ADD_TAGS: ['style', 'iframe'],
    ADD_ATTR: ['target', 'allowfullscreen'],
    FORBID_TAGS: forbidden,
    FORBID_ATTR: blocked,
    ALLOW_UNKNOWN_PROTOCOLS: false,
  })
  if (!doc) throw new Error('未能解析 HTML')
  const title = doc.querySelector('head title')?.textContent?.trim() || ''
  const sheets = Array.from(doc.querySelectorAll('style'), node => {
    const css = node.textContent || ''
    node.remove()
    return css
  })
  const body = doc.querySelector('body') || doc
  let root = !page ? body.querySelector<HTMLElement>('div#vcp-root') : null
  if (!root) {
    root = doc.ownerDocument.createElement('div')
    for (const attr of body.attributes) if (attr.name !== 'id') root.setAttribute(attr.name, attr.value)
    if (page) root.classList.add('vcp-page-host')
    root.id = 'vcp-root'
    root.append(...body.childNodes)
  }
  secureLinks(root, readOnly)
  const controls =
    readOnly &&
    !!root.querySelector(
      'button,input,select,textarea,details,[role="button"],[data-folio-reply],iframe,audio,video',
    )
  // Comparison uses a fresh static snapshot even for a trusted script card.
  // Strip actions before insertion so neither a frame nor a shortcut can run.
  if (readOnly) {
    root.removeAttribute('data-folio-reply')
    for (const el of root.querySelectorAll('iframe,video,audio')) el.remove()
    for (const el of root.querySelectorAll('[data-folio-reply]')) el.removeAttribute('data-folio-reply')
    for (const el of root.querySelectorAll('button,input,textarea,select')) el.setAttribute('disabled', '')
  }
  for (const n of root.querySelectorAll('[id="vcp-root"]')) n.removeAttribute('id')
  for (const pre of root.querySelectorAll('pre')) {
    if (!pre.matches('.language-mermaid,.mermaid') && !pre.querySelector('code.language-mermaid,code.mermaid'))
      continue
    const diagram = root.ownerDocument.createElement('div')
    diagram.className = 'mermaid'
    diagram.textContent = pre.textContent
    pre.replaceWith(diagram)
  }
  if (bind) bindCard(root)
  return {
    root,
    sheets,
    controls,
    title: title || root.querySelector('h1,h2,h3,[data-vcp-title]')?.textContent?.trim() || '',
  }
}

// Only reuse the previous streamed stylesheet on this surface. Always sanitize
// the complete source first. Static snapshots have their own stricter filter.
export function cardReader(readOnly = false) {
  let last: { input: string; page: boolean; css: string } | undefined
  return (source: string, page: boolean, streaming: boolean) => {
    const { root, title, sheets } = parse(source, page, readOnly)
    const input = sheets.join('\n')
    const css = last?.input === input && last.page === page ? last.css : isolatedCss(input, page)
    last = streaming && input ? { input, page, css } : undefined
    return { root, title, css }
  }
}

// Detached author markup only. Never clone a live shadow tree, its temporary
// form values, generated chart geometry, or a running sandbox. Reparse again
// on display/export so a record in browser storage is never trusted as DOM.
export function remote(value: string) {
  const local = value.replace(/url\(\s*(['"]?)#[\w.-]+\1\s*\)/gi, '')
  return /url\s*\(|image-set\s*\(|image\s*\(|src\s*\(|\\|\/\*/i.test(local)
}

function hiddenStyle(style?: CSSStyleDeclaration) {
  return (
    style?.display === 'none' ||
    style?.visibility === 'hidden' ||
    style?.visibility === 'collapse' ||
    style?.contentVisibility === 'hidden'
  )
}

// Exclude hidden panels before their chart readings can feed another field.
function hiddenMaterial(el: Element) {
  return (
    hiddenStyle((el as HTMLElement).style) ||
    (el.getAttribute('aria-hidden')?.trim().toLowerCase() === 'true' &&
      el.namespaceURI !== 'http://www.w3.org/2000/svg')
  )
}

export function staticCard(source: string, page: boolean, materials = false) {
  // Drop controls before computing any text. Otherwise a selected option in
  // a chart label could survive in a conclusion outside the original control.
  const { root, sheets } = parse(source, page, true, false)
  const controls = 'input,select,textarea,button,option,[hidden],[role="button"]'
  const remove = materials ? controls : ':is([data-folio-bars],[data-folio-trend]) :is(' + controls + ')'
  for (const el of root.querySelectorAll(remove)) el.remove()
  if (materials) {
    if (root.hidden || hiddenMaterial(root)) root.replaceChildren()
    for (const el of root.querySelectorAll('[style],[aria-hidden]')) {
      if (hiddenMaterial(el)) el.remove()
    }
  }
  for (const el of root.querySelectorAll('source,track,link,object,embed,base,meta')) el.remove()
  for (const el of [root, ...root.querySelectorAll('*')]) {
    for (const attr of [...el.attributes]) {
      if (
        /^on|^(?:href|xlink:href|src|poster|background|srcset|ping|target|data-folio-reply)$/i.test(attr.name)
      ) {
        if (
          attr.name === 'src' &&
          el.localName === 'img' &&
          /^data:image\/(?:png|webp|jpeg|gif);base64,/i.test(attr.value)
        )
          continue
        if (
          el.namespaceURI === 'http://www.w3.org/2000/svg' &&
          /^(?:xlink:)?href$/.test(attr.name) &&
          /^#[\w.-]+$/.test(attr.value)
        )
          continue
        el.removeAttributeNode(attr)
      } else if (
        (attr.name === 'style' || el.namespaceURI === 'http://www.w3.org/2000/svg') &&
        remote(attr.value)
      ) {
        el.removeAttributeNode(attr)
      }
    }
    if (el.matches('button,input,textarea,select,option')) {
      for (const key of ['value', 'checked', 'selected']) el.removeAttribute(key)
      if (el.localName === 'textarea') el.textContent = ''
    }
  }
  const css = isolatedCss(sheets.join('\n'), page, true, materials ? root : undefined)
  bindCard(root)
  if (css) {
    const style = root.ownerDocument.createElement('style')
    style.textContent = css.replace(/<\/style/gi, '\\3c /style')
    root.prepend(style)
  }
  return root
}

// Use the same inert, sanitized tree as the comparison. Never insert it, load
// styles or start a renderer to index an offscreen message.
export function describeCard(source: string, page: boolean) {
  const { root, title, controls } = parse(source, page, true)
  const charts = chartSources(root).map(({ series }) => series)
  return {
    title: title.replace(/\s+/g, ' ').slice(0, 100),
    charts,
    diagram: !!root.querySelector('.mermaid'),
    controls,
  }
}

// A new SVG returned by a diagram library is a separate untrusted document.
export function cleanDiagram(svg: string) {
  return purify.sanitize(svg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    FORBID_TAGS: forbidden,
    FORBID_ATTR: blocked,
    RETURN_DOM_FRAGMENT: true,
  })
}
