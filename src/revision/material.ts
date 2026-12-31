import { newId } from '../client/library.ts'
import type { CardFrame, RenderModule } from '../core/ports.ts'
import { plainFrame } from '../collection/snapshot.ts'
import { editableCopy, type Target } from './regions.ts'

// Keep a drawing self-contained, even after inserting it twice into the same
// document. A CSS selector or fragment must never address another drawing.
function artwork(source: Element) {
  const svg = source.cloneNode(true) as SVGSVGElement
  if (
    svg.localName !== 'svg' ||
    svg.namespaceURI !== 'http://www.w3.org/2000/svg' ||
    svg.querySelector('style,foreignObject,[data-folio-bind]') ||
    svg.matches('[data-folio-bind]')
  )
    throw Error('含联动文字或独立样式表的插画，请保留完整卡片。')
  const ids = new Map<string, string>()
  const nodes = [svg, ...svg.querySelectorAll('*')]
  const prefix = 'art-' + newId() + '-'
  for (const node of nodes) {
    if (node.id) {
      if (ids.has(node.id)) throw Error('插画存在重复标识，无法单独保存。')
      ids.set(node.id, prefix + ids.size)
      node.id = ids.get(node.id)!
    }
    node.removeAttribute('class')
    node.removeAttribute('aria-labelledby')
    node.removeAttribute('aria-describedby')
  }
  function map(id: string) {
    const mapped = ids.get(id)
    if (!mapped) throw Error('插画引用了外部图形，请保留完整卡片。')
    return '#' + mapped
  }
  for (const node of nodes)
    for (const attr of node.attributes) {
      if (attr.localName === 'href' && attr.value.startsWith('#')) attr.value = map(attr.value.slice(1))
      else if (/url\s*\(/i.test(attr.value))
        attr.value = attr.value.replace(
          /url\(\s*["']?#([^"'\s)]+)["']?\s*\)/gi,
          (_, id) => 'url(' + map(id) + ')',
        )
    }
  if (svg.hasAttribute('viewBox')) {
    svg.removeAttribute('height')
    svg.style.width = '100%'
    svg.style.height = 'auto'
    svg.style.display = 'block'
  }
  return svg
}

export function fragment(root: HTMLElement, target: Target): CardFrame {
  const el = root.ownerDocument.createElement('div')
  el.id = 'vcp-root'
  el.style.padding = '16px'
  if (target.region.kind === 'illustration') el.append(artwork(editableCopy(root, target).element))
  else if ('text' in target.region) {
    const node = el.ownerDocument.createElement(target.region.kind === 'title' ? 'h2' : 'p')
    node.textContent = target.region.text
    el.append(node)
  } else throw Error('图表请通过模板复用。')
  return { source: el.outerHTML, page: false, streaming: false, override: '' }
}

export function materialElement(engine: RenderModule, frame: CardFrame) {
  const root = plainFrame(engine, frame).root
  const element = root.firstElementChild
  if (element && root.childElementCount === 1) {
    if (element.localName === 'svg') return artwork(element)
    if (element.matches('h2,p') && !element.childElementCount && element.textContent?.trim()) {
      const node = root.ownerDocument.createElement(element.localName)
      node.textContent = element.textContent
      return node
    }
  }
  throw Error('请选择只含一个标题、一段正文或一幅插画的素材。')
}
