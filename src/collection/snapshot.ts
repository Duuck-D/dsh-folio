import { newId } from '../client/library.ts'
import type { CardFrame, RenderModule } from '../core/ports.ts'
import type { MaterialProps, ReuseRequest } from '../core/reuse.ts'
import { summary } from '../reuse/draft.ts'
import { workReference } from './model.ts'
import type { Work } from './types.ts'

export type CollectionProps = Omit<MaterialProps, 'frame' | 'apply' | 'prepareInsert'> & {
  request: ReuseRequest
}

const layoutData =
  /^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/

// Never serialize the live surface or a running sandbox. The same allow-list
// runs again on read, even though the database also checks for broken records.
export function plainFrame(engine: RenderModule, frame: CardFrame) {
  const root = engine.staticCard(frame.source, frame.page, true)
  // Opaque application data on the original is not part of the artwork.
  for (const node of [root, ...root.querySelectorAll('*')])
    for (const name of node.getAttributeNames())
      if (name.startsWith('data-') && !layoutData.test(name)) node.removeAttribute(name)
  const visible = root.cloneNode(true) as HTMLElement
  for (const node of visible.querySelectorAll('style')) node.remove()
  if (!visible.textContent?.trim() && !visible.querySelector('svg,img[src],hr'))
    throw Error('这张卡需要脚本或外部资源，无法保存可阅读的静态副本。')
  const personal =
    frame.personal && !/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(frame.personal.css)
      ? { label: frame.personal.label, css: frame.personal.css }
      : undefined
  return {
    root,
    frame: { source: root.outerHTML, override: frame.override || '', personal, streaming: false, page: false },
  }
}

export function draftWork({ request, selection, engine, sessionTitle }: CollectionProps) {
  const { scope, card } = request
  if (!card || card.frame.streaming || typeof scope !== 'string') throw Error('请从已完成的卡片重新打开。')
  const { frame, root } = plainFrame(engine, card.frame)
  const issued = root.dataset.folioIssue || ''
  const issue = /^[1-9]\d{0,8}$/.test(issued) ? Number(issued) : undefined
  const date = Date.now()
  const id = newId()
  const reference = workReference(
    scope,
    card,
    selection.registry.unambiguous(card),
    selection.library.saved(scope),
    id,
    issue,
  )
  const charts = engine.chartSources(root).map(g => g.series)
  const metrics = Array.from(
    new Set(
      charts.map(g => [g.metric, g.unit].filter(Boolean).join(' · ').trim().slice(0, 120)).filter(Boolean),
    ),
  ).slice(0, 32)
  const name =
    root.querySelector('h1,h2,h3,[data-vcp-title]')?.textContent?.trim() || charts[0]?.metric || '未命名卡片'
  const work: Work = {
    ...reference,
    id,
    created: date,
    updated: date,
    revision: 1,
    title: name.replace(/\s+/g, ' ').trim().slice(0, 80),
    category: '',
    tags: [],
    sourceName: sessionTitle && sessionTitle !== scope ? sessionTitle.trim().slice(0, 60) : '',
    summary: summary(charts).trim().slice(0, 320),
    metrics,
  }
  return { frame, work }
}
