import { fingerprint, originOf, sameOrigin, type Candidate, type Origin } from '../client/registry.ts'
import type { Work } from './types.ts'

export function normalizeTerm(value: string) {
  return value.normalize('NFKC').trim().toLowerCase()
}

export function workTags(text: string) {
  const distinct = new Map<string, string>()
  for (const value of text.split(/[,，、;\n；]+/)) {
    const tag = value.trim()
    const key = normalizeTerm(tag)
    if (key && !distinct.has(key)) distinct.set(key, tag)
  }
  return Array.from(distinct.values())
}

export function workLabel(work: Work) {
  return [work.issue && '第 ' + work.issue + ' 期', work.branch && '分支 ' + work.branch]
    .filter(Boolean)
    .join(' · ')
}

export function workName(work: Work) {
  const tail = '第 ' + work.issue + ' 期'
  return work.issue && work.title.endsWith(tail) && /[\s·]$/.test(work.title.slice(0, -tail.length))
    ? work.title.slice(0, -tail.length).replace(/[\s·]+$/, '') || work.title
    : work.title
}

export function workSearchKey(work: Work) {
  return normalizeTerm(
    [
      work.title,
      work.category,
      ...work.tags.map(tag => '#' + tag),
      work.summary,
      ...work.metrics,
      work.sourceName,
      workLabel(work),
      work.issue && '第' + work.issue + '期',
    ].join(' '),
  )
}

export type WorkFilter = {
  text: string
  tag: string
  category: string
  source: string
  order: 'newest' | 'oldest' | 'title' | 'updated'
}
export const initialFilter: WorkFilter = { text: '', category: '', source: '', tag: '', order: 'newest' }
let byTitle: Intl.Collator | undefined
// Retain one order and build search text lazily for the current immutable list.
// No thumbnail or database read is needed while the user edits a query.
export function prepareSearch(items: Work[], order: WorkFilter['order']) {
  const keys = new WeakMap<Work, string>()
  const ordered = [...items].sort((a, b) => {
    if (order === 'title')
      return (
        (byTitle ??= new Intl.Collator('zh-CN', { numeric: true })).compare(a.title, b.title) ||
        b.created - a.created
      )
    if (order === 'oldest') return a.created - b.created
    if (order === 'updated') return b.updated - a.updated
    return b.created - a.created
  })
  return (filter: WorkFilter) => {
    const words = normalizeTerm(filter.text).split(/\s+/).filter(Boolean)
    return ordered.filter(work => {
      if (filter.category && filter.category !== 'c:' + normalizeTerm(work.category)) return false
      if (filter.tag && !work.tags.some(t => normalizeTerm(t) === filter.tag)) return false
      if (filter.source && (work.origin?.scope || 'detached') !== filter.source) return false
      if (!words.length) return true
      let key = keys.get(work)
      if (!key) {
        key = workSearchKey(work)
        keys.set(work, key)
      }
      return words.every(w => key.includes(w))
    })
  }
}

export function filterWorks(items: Work[], filter: WorkFilter) {
  return prepareSearch(items, filter.order)(filter)
}

const keyOf = (session: string, kind: string, value: string) =>
  fingerprint(JSON.stringify([session, kind, value]))

// A message and a separately saved issue are different works. A shared
// series can only arise from a recorded source or an explicit edition chain.
export function workReference(
  scope: string,
  card: Candidate,
  unambiguous: boolean,
  related: Candidate[],
  id: string,
  explicit?: number,
) {
  const session = fingerprint(scope)
  const keyFor = (kind: string, value: string) => keyOf(session, kind, value)
  const edition = card.edition
  let origin: Origin | undefined = edition ? edition.origin : originOf(card)
  if (!edition && !unambiguous && origin?.node) origin = { node: origin.node }
  const siblings =
    !edition && (origin?.node || unambiguous)
      ? related
          .filter(c => c.scope === scope)
          .map(c => c.edition)
          .filter(e => e && sameOrigin(e.origin, origin))
      : []
  // A Reader block can lack a message ID. Only borrow an ID from editions
  // when every available link agrees and its loaded source is unique.
  const agreed = new Set(siblings.map(e => e!.series)).size === 1 ? siblings[0] : undefined
  if (!edition && !origin?.node) {
    if (!unambiguous || (siblings.length && !agreed)) origin = undefined
    else if (agreed?.origin?.node) origin = agreed.origin
  }
  const root = origin?.node
    ? keyFor('node', origin.node)
    : origin?.stamp
      ? keyFor('stamp', origin.stamp)
      : undefined
  const key = edition ? keyFor('edition', edition.id) : root || 'copy-' + id
  const issue = edition?.issue || agreed?.rootIssue || explicit
  const series = issue ? root || (edition && keyFor('series', edition.series)) : undefined
  const parent = edition?.parent ? keyFor('edition', edition.parent) : edition?.parentIssue ? root : undefined
  return {
    key,
    series,
    issue,
    parent,
    branch: edition?.branch,
    origin: { scope: session, node: origin?.node, stamp: origin?.stamp, edition: edition?.id },
  }
}

// A standalone Reader block may expose a stamp before Chat supplies the
// message ID. Reconcile that pair only when every known ID agrees. This is
// a display-time association: the stored references never change on read.
function reconcile(items: Work[], preserveExisting = true) {
  const links = new Map<string, string | null>()
  for (const { origin } of items)
    if (origin?.stamp && origin.node) {
      const from = keyOf(origin.scope, 'stamp', origin.stamp)
      const to = keyOf(origin.scope, 'node', origin.node)
      if (!links.has(from)) links.set(from, to)
      else if (links.get(from) !== to) links.set(from, null)
    }
  if (!links.size) return items
  // If independent copies already exist under both identifiers, combining
  // them would make two roots own the same parent key. Keep both readable.
  if (preserveExisting) {
    const keys = new Set(items.map(w => w.key))
    for (const [from, to] of links) if (to && keys.has(from) && keys.has(to)) links.delete(from)
  }
  return items.map(work => {
    const origin = work.origin
    if (!origin?.stamp || origin.node) return work
    const from = keyOf(origin.scope, 'stamp', origin.stamp)
    const to = links.get(from)
    if (!to) return work
    return {
      ...work,
      key: work.key === from ? to : work.key,
      series: work.series === from ? to : work.series,
      parent: work.parent === from ? to : work.parent,
    }
  })
}

export function existingWork(items: Work[], draft: Work) {
  const direct = items.find(w => w.key === draft.key)
  if (direct || !draft.origin?.stamp || draft.origin.edition) return direct
  const linked = reconcile([...items, draft], false)
  const key = linked[items.length].key
  const match = linked.findIndex(w => w.key === key)
  return items[match]
}

// Batch imports need only a yes/no answer after the exact ID check. Keep
// the same stamp-to-node agreement as reconcile(..., false), including links
// supplied by an edition. A proposed link is provisional until add() runs.
export function workIndex(items: Work[]) {
  const keys = new Set<string>()
  const bare = new Set<string>()
  const links = new Map<string, string | null>()
  const aliases = new Map<string, number>()
  function count(key: string, delta: number) {
    aliases.set(key, (aliases.get(key) ?? 0) + delta)
  }
  function add({ key, origin }: Work) {
    keys.add(key)
    if (!origin?.stamp) return
    const from = keyOf(origin.scope, 'stamp', origin.stamp)
    const prior = links.get(from)
    if (origin.node) {
      const to = keyOf(origin.scope, 'node', origin.node)
      if (prior === undefined) {
        links.set(from, to)
        if (bare.has(from)) count(to, 1)
      } else if (prior && prior !== to) {
        links.set(from, null)
        if (bare.has(from)) count(prior, -1)
      }
    } else if (key === from && !bare.has(from)) {
      bare.add(from)
      if (prior) count(prior, 1)
    }
  }
  function has({ key, origin }: Work) {
    if (keys.has(key)) return true
    if (!origin?.stamp || origin.edition) return false
    const from = keyOf(origin.scope, 'stamp', origin.stamp)
    const prior = links.get(from)
    const node = origin.node && keyOf(origin.scope, 'node', origin.node)
    const target = !node && key === from && prior ? prior : key
    if (keys.has(target) && !(bare.has(target) && links.get(target))) return true
    let matches = aliases.get(target) ?? 0
    if (node && bare.has(from)) {
      if (prior === undefined && node === target) return true
      if (prior === target && node !== prior) matches--
    }
    return matches > 0
  }
  items.forEach(add)
  return { add, has }
}

// A card can be collected before the user supplies the root issue
// in the editor. Derive a view-only issue only from unanimous child links.
export function workSeries(works: Work[]) {
  const items = reconcile(works)
  const children = new Map<string, Work[]>()
  for (const work of items)
    if (work.parent && work.series && work.issue) {
      const list = children.get(work.parent) || []
      list.push(work)
      children.set(work.parent, list)
    }
  return items.map(work => {
    if (work.series || !work.origin || work.origin.edition) return work
    const list = children.get(work.key)
    if (
      !list?.length ||
      list[0].issue! < 2 ||
      !list.every(
        child =>
          child.series === work.key &&
          child.issue === list[0].issue &&
          child.origin?.scope === work.origin?.scope,
      )
    )
      return work
    return { ...work, issue: list[0].issue! - 1, series: work.key }
  })
}
export function detachWork(work: Work): Work {
  return {
    ...work,
    key: 'local-' + work.id,
    ...(work.designFrom || work.designParent || work.designOrigin
      ? { designFrom: undefined, designParent: undefined, designOrigin: undefined }
      : {}),
    origin: undefined,
    parent: undefined,
    branch: undefined,
    series: undefined,
    sourceName: '',
  }
}
export function locateWork(
  work: Work,
  scope: string,
  originals: Candidate[],
  saved: Candidate[],
  collected: Work[] = [],
) {
  const origin = work.origin
  if (!origin || origin.scope !== fingerprint(scope)) return
  if (origin.edition) return saved.find(c => c.scope === scope && c.edition?.id === origin.edition)
  const candidates = originals.filter(c => c.scope === scope && sameOrigin(origin, originOf(c)))
  const exact = origin.node ? candidates.filter(c => originOf(c).node === origin.node) : []
  if (exact.length === 1) return exact[0]
  if (candidates.length !== 1) return
  const linked = saved.filter(
    c => c.scope === scope && c.edition?.origin?.stamp && c.edition.origin.stamp === origin.stamp,
  )
  if (new Set(linked.map(c => c.edition!.series)).size > 1) return
  // A lone mounted block is not enough when other messages are unloaded.
  // Check all surviving evidence, including copies whose session edition
  // was removed. An exact message match above never needs this fallback.
  const ids = new Set([origin.node, originOf(candidates[0]).node])
  for (const item of linked) ids.add(item.edition!.origin?.node)
  for (const item of collected)
    if (item.origin?.scope === origin.scope && item.origin.stamp === origin.stamp) ids.add(item.origin.node)
  ids.delete(undefined)
  if (ids.size > 1) return
  return candidates[0]
}
