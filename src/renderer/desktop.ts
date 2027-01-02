import type { CardFrame } from '../core/ports.ts'

// Limit adaptation to document-like static reports. An illustration, interactive
// demo, or deliberately fixed composition needs its author's coordinate system.
const exclude =
  '[data-folio-layout="original"],[data-folio-graph],.mermaid,pre,iframe,canvas,video,audio,button,input,select,textarea,details,[role="button"],img'
const heading = 'h1,h2,[data-vcp-title]'
const minWidth = 640
const splitWidth = 670

function reportBody(root: HTMLElement) {
  const first = root.firstElementChild
  const body =
    root.childElementCount === 1 && first instanceof HTMLElement && first.matches('article,main,div')
      ? first
      : root
  if (
    !body.querySelector(heading) ||
    !body.querySelector('li:nth-child(3),tbody tr:nth-child(3),[data-vcp-metric]')
  )
    return
  const sections = Array.from(body.children).filter(child => child.matches('section,article'))
  if (sections.length < 2 || root.matches(exclude) || root.querySelector(exclude)) return
  return { body, sections }
}

function tallReport(root: HTMLElement) {
  const width = root.offsetWidth
  return width >= minWidth && root.offsetHeight >= Math.max(780, width)
}

export function fitDesktop(root: HTMLElement, layer: HTMLStyleElement, mode: CardFrame['desktop']) {
  const applied = !!layer.textContent
  // A manual opt-out belongs to a report already verified by auto layout.
  // Keep the switch available without ever reapplying a trial grid to it.
  const candidate = () => (mode && tallReport(root) ? reportBody(root) : undefined)
  const initial = applied ? undefined : candidate()
  if (!applied && (!initial || mode === 'original')) return initial ? false : undefined
  // Author transitions can make a synchronous size check see the previous
  // layout. Suspend them only while testing the candidate layouts.
  const mask = layer.ownerDocument.createElement('style')
  mask.textContent = '#vcp-root,#vcp-root *{transition:none!important}'
  layer.after(mask)
  try {
    if (applied) reset(root, layer)
    const report = initial ?? candidate()
    if (!report) return
    if (mode === 'original') return false
    return measureDesktop(root, layer, report)
  } finally {
    // Commit the final dimensions before allowing transitions again.
    void root.offsetWidth
    mask.remove()
  }
}

function reset(root: HTMLElement, layer: HTMLStyleElement) {
  layer.textContent = ''
  root.removeAttribute('data-folio-fit')
  for (const el of root.querySelectorAll('[data-folio-fit]')) el.removeAttribute('data-folio-fit')
}

// Only generate declarations and selectors from bounded measurements and
// numeric indices. Never concatenate author text, ids, styles or class names.
function measureDesktop(
  root: HTMLElement,
  layer: HTMLStyleElement,
  report: NonNullable<ReturnType<typeof reportBody>>,
) {
  const { body, sections } = report
  const nodes = root.querySelectorAll('*')
  if (nodes.length > 450) return
  const height = root.offsetHeight
  const elements = [root, ...Array.from(nodes).filter((n): n is HTMLElement => n instanceof HTMLElement)]
  const inline: string[] = []
  const split: string[] = []
  const marks = new Map<HTMLElement, number>()
  function rule(el: HTMLElement, css: string, grid = false) {
    const id = marks.get(el) ?? marks.size
    marks.set(el, id)
    const selector = (el === root ? '#vcp-root' : '#vcp-root ') + '[data-folio-fit="' + id + '"]'
    const rules = grid ? split : inline
    rules.push(selector + '{' + css + '}')
  }

  let oversized = false
  for (const el of elements) {
    const style = getComputedStyle(el)
    if (style.display === 'none') continue
    if (/^(absolute|fixed|sticky)$/.test(style.position) && el.textContent?.trim()) return
    const font = parseFloat(style.fontSize)
    if (font >= 38 && el.textContent?.trim()) oversized = true
    if (font > 18) {
      const metric = !el.closest('h1,h2,h3,h4') && /^\s*[+−-]?[\d,.]+/.test(el.textContent || '')
      const cap = el.closest(heading) ? 28 : metric ? 36 : el.closest('li') ? 15 : 17
      if (font > cap) {
        const size =
          cap === 28 ? 'clamp(22px,3.35cqi,28px)' : cap === 36 ? 'clamp(28px,4.3cqi,36px)' : cap + 'px'
        rule(el, 'font-size:' + size + '!important;line-height:1.2!important')
      }
      if (metric && font > 36) {
        const line = el.parentElement?.parentElement
        if (line && root.contains(line) && getComputedStyle(line).display === 'grid' && !line.matches('ol,ul'))
          rule(line, 'align-items:center!important', true)
      }
    }
    if (el.matches('p') && font >= 14 && parseFloat(style.lineHeight) > font * 1.62)
      rule(el, 'line-height:1.55!important;text-wrap:pretty!important')
    if (style.display === 'flex' && el.childElementCount > 1 && el.querySelector(':scope > :is(h1,h2,h3,h4)')) {
      rule(el, 'flex-wrap:wrap!important;gap:4px 8px!important', true)
    }
    if (el.matches('p') && font > 15 && font <= 18) rule(el, 'font-size:15px!important', true)
    const box = el === body || el === root
    const row = el.matches('li,td,th')
    const spacing: string[] = []
    function limit(prop: string, value: number) {
      if (parseFloat(style.getPropertyValue(prop)) > value) spacing.push(prop + ':' + value + 'px!important')
    }
    for (const side of ['top', 'bottom']) {
      limit('padding-' + side, box ? 14 : row ? 7 : 9)
      limit('margin-' + side, el.parentElement === body ? 12 : 5)
    }
    for (const side of ['left', 'right']) limit('padding-' + side, box ? 20 : 14)
    limit('row-gap', 6)
    limit('column-gap', row ? 9 : 12)
    if (spacing.length) rule(el, spacing.join(';'))
    if (el.matches('ol,ul') && style.display === 'grid') {
      rule(el, 'grid-template-columns:minmax(0,1fr)!important', true)
      for (const item of el.children)
        if (item instanceof HTMLElement)
          rule(item, 'padding-inline:0!important;border-inline:0!important', true)
    }
    if (
      el.childElementCount === 1 &&
      el.firstElementChild?.matches('svg[viewBox]') &&
      el.parentElement?.querySelector(heading) &&
      el.offsetWidth > 84 &&
      el.offsetWidth < 190
    ) {
      rule(el, 'width:clamp(56px,8.4cqi,72px)!important;margin-inline-end:6px!important')
    }
  }
  if (!oversized) return
  const columns =
    root.offsetWidth >= splitWidth &&
    /^(block|flow-root)$/.test(getComputedStyle(body).display) &&
    sections.length % 2 === 0 &&
    [...body.children].every(c => c.matches('header,footer,section,article')) &&
    [...body.childNodes].every(c => c.nodeType !== Node.TEXT_NODE || !c.textContent?.trim())
  if (columns) {
    rule(
      body,
      'display:grid!important;grid-template-columns:minmax(0,44fr) minmax(0,56fr)!important;column-gap:20px!important;row-gap:12px!important',
      true,
    )
    for (const child of body.children)
      if (child instanceof HTMLElement) {
        rule(
          child,
          sections.includes(child)
            ? 'margin-block:0!important;box-shadow:none!important'
            : 'grid-column:1/-1!important;margin-block:0!important',
          true,
        )
      }
  }
  const basic = '@container folio-card (min-width:' + minWidth + 'px){' + inline.join('') + '}'
  function safe(grid: boolean) {
    // A fixed width can overlap the next column without making its parent
    // wider. Reject that layout even when the card itself has no scrollbar.
    if (grid) {
      for (let i = 0; i < sections.length; i += 2) {
        const left = sections[i].getBoundingClientRect()
        const right = sections[i + 1].getBoundingClientRect()
        if (left.right > right.left + 1 && right.right > left.left + 1) return false
      }
    }
    return (
      root.offsetHeight < height * 0.9 &&
      !elements.some(
        el =>
          el.clientWidth &&
          (el.scrollWidth > el.clientWidth + 4 ||
            (el.scrollHeight > el.clientHeight + 4 && /hidden|clip/.test(getComputedStyle(el).overflowY))),
      )
    )
  }
  let layout = basic
  if (columns) {
    // A standalone HTML export cannot re-run safe() on resize. Keep the tested
    // width for width-constrained sections. Use the outer stage for the guard,
    // since author styles may also name a narrower nested container folio-card.
    const fixed = elements.some(el => {
      // Ignore small ornaments. A wide non-shrinking descendant can spill
      // into the second track even when its enclosing section is flexible.
      if (el.clientWidth < splitWidth / 3 || el === body || el === root) return false
      const section = el.closest('section,article')
      if (!section || section === body) return false
      const style = el.computedStyleMap?.()
      if (!style) return true
      return ['width', 'min-width'].some(key => {
        const width = String(style.get(key))
        return width !== 'auto' && width !== '0px' && !width.endsWith('%')
      })
    })
    const stage = root.parentElement
    const floor = fixed && stage ? Math.floor(parseFloat(getComputedStyle(stage).width)) : splitWidth
    const query =
      floor > splitWidth
        ? '[data-folio-stage]{container-name:folio-card folio-desktop-fit}@container folio-desktop-fit (min-width:' +
          floor +
          'px)'
        : '@container folio-card (min-width:' + splitWidth + 'px)'
    layout += query + '{' + split.join('') + '}'
  }
  // Complete all original-width reads before mutating the first selector.
  for (const [el, id] of marks) el.dataset.folioFit = String(id)
  layer.textContent = layout
  if (safe(columns)) return true
  if (columns) {
    layer.textContent = basic
    if (safe(false)) return true
  }
  reset(root, layer)
}
