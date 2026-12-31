import { fingerprint, type Candidate, type Entry } from '../client/registry.ts'
import type { RenderModule } from '../core/ports.ts'
import { needsScript } from '../core/segments.ts'
import { bestPair, rank, type Pair } from '../compare/data.ts'

export type Describe = RenderModule['describeCard']
const cache = new WeakMap<Candidate, ReturnType<typeof metadata>>()

export function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase().trim()
}

function metadata(card: Candidate, describe: Describe) {
  const { source, page } = card.frame
  let parsed: ReturnType<Describe>
  try {
    parsed = describe(source, page)
  } catch {
    parsed = { title: '', charts: [], diagram: false, controls: false }
  }
  const { title, charts, diagram, controls } = parsed
  const interactive = controls || needsScript(source)
  const name = card.edition ? card.title : title || charts.find(c => c.metric)?.metric.slice(0, 100)
  const kind =
    charts.length > 1
      ? charts.length + ' 张图表'
      : charts[0]?.kind === 'bars'
        ? '条形图'
        : charts.length
          ? '趋势图'
          : diagram
            ? '示意图'
            : page
              ? '网页'
              : interactive
                ? '交互卡片'
                : '图文卡片'
  const keywords = normalize([name, kind, ...charts.flatMap(c => [c.metric, c.unit])].join(' '))
  const origin = card.edition?.id || card.node || card.time
  const mark = origin ? fingerprint(JSON.stringify([origin, card.part, fingerprint(source)])) : undefined
  return {
    name,
    charts,
    interactive,
    kind,
    keywords,
    mark,
    chart: !!charts.length || diagram,
    reusable: !!charts.length || !!card.edition,
  }
}

export type Item = ReturnType<typeof metadata> & {
  card: Candidate
  serial: number
  title: string
  number: number
  starred: boolean
  pair?: Pair
  issue?: number
  series?: string
}

export function collect(
  entries: Pick<Entry, 'card' | 'serial'>[],
  describe: Describe,
  saved: ReadonlySet<string>,
) {
  return entries
    .map(({ card, serial }, i): Item => {
      let meta = cache.get(card)
      if (!meta) {
        meta = metadata(card, describe)
        cache.set(card, meta)
      }
      const starred = !!meta.mark && saved.has(meta.mark)
      return { ...meta, card, serial, starred, number: i + 1, title: meta.name || '第 ' + (i + 1) + ' 张卡片' }
    })
    .reverse()
}

export function suggestions(items: Item[], pending: Candidate | undefined, describe: Describe) {
  if (!pending) return items
  const charts = items.find(item => item.card.id === pending.id)?.charts ?? metadata(pending, describe).charts
  return items
    .filter(item => item.card.id !== pending.id)
    .map(item => ({
      ...item,
      pair: bestPair(charts, item.charts),
    }))
    .sort((a, b) => (a.pair && b.pair ? rank(a.pair, b.pair) : Number(!!b.pair) - Number(!!a.pair)))
}

// Match the source only through its recorded identity. Titles and issue
// numbers are display data. Replaying history or filtering cannot join two
// unrelated messages that an author gave the same heading.
export function editions(items: Item[], original: (card: Candidate) => Candidate | undefined) {
  const byId = new Map(items.map(item => [item.card.id, item]))
  const linked = new Set<string>()
  for (const item of items) {
    const edition = item.card.edition
    if (!edition) continue
    item.series = edition.series
    item.issue = edition.issue
    if (linked.has(edition.series)) continue
    const source = original(item.card)
    const root = source && byId.get(source.id)
    if (root) {
      linked.add(edition.series)
      root.series = edition.series
      root.issue = edition.rootIssue
    }
  }
  return items
}

// A heading may already end with the bound issue, which has its own badge.
// Only shorten its display name. Preserve full titles for search and export.
export function seriesName(item: Item) {
  const suffix = '第 ' + item.issue + ' 期'
  if (!item.issue || !item.title.endsWith(suffix)) return item.title
  return item.title.slice(0, -suffix.length).replace(/[\s·]+$/, '') || item.title
}

// Search and comparison expose every matching issue, even in collapsed series.
export function sections(items: Item[], comparing: boolean, filter: boolean) {
  type Section = { label: string; series?: string; items: Item[] }
  const groups = new Map<string, Section>()
  for (const item of items) {
    const series = comparing || filter ? undefined : item.series
    const label = !comparing
      ? '最近的卡片'
      : item.pair
        ? item.pair.confirm
          ? '需确认口径'
          : '推荐对比'
        : '其他卡片'
    const key = series ? 'series:' + series : label
    const group = groups.get(key) ?? { label, series, items: [] as Item[] }
    group.items.push(item)
    // Prefer the original's name. With a cold source, use the earliest
    // surviving issue instead of retaining a copy of the message.
    if (series) group.label = item.card.edition?.template || seriesName(item)
    groups.set(key, group)
  }
  return [...groups.values()]
}
