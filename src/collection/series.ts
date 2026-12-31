import { fingerprint, originOf, sameOrigin } from '../client/registry.ts'
import type { Selection } from '../client/selection.ts'
import type { CardFrame } from '../core/ports.ts'
import { locateWork } from './model.ts'
import type { Work } from './types.ts'

type Context = { selection: Selection; scope: string; work: Work; items: Work[] }

// A design is not an extra observation. Resolve its source independently of
// title or period, and use a real conversation candidate for the next issue.
export function designSource(work: Work, items: Work[]) {
  const base = work.designFrom ? items.find(item => item.key === work.designFrom) : work
  if (base) return base
  if (work.designOrigin) return { ...work, origin: work.designOrigin }
}

export function designParents({ selection, scope, work, items }: Context) {
  const source = designSource(work, items)
  if (source?.origin?.scope !== fingerprint(scope)) return []
  const stored = selection.library.saved(scope)
  const live = selection.registry.entries(scope).map(row => row.card)
  const base = locateWork(source, scope, live, stored, items)
  if (!base) return []
  if (!work.designFrom && !work.designOrigin) return [base]
  const series = base.edition?.series
  const origin = originOf(base)
  const matches = stored.filter(c =>
    series ? c.edition?.series === series : sameOrigin(origin, c.edition?.origin),
  )
  if (new Set(matches.map(c => c.edition?.series)).size > 1) return [base]
  return [base, ...matches.filter(c => c.id !== base.id).sort((a, b) => b.edition!.issue - a.edition!.issue)]
}

export function continueDesign(options: Context & { close(): void; frame: CardFrame; parentId?: string }) {
  const { selection, scope, close, work, frame, parentId } = options
  if (selection.isBot(scope) || !selection.navigation.isCurrent(scope)) return false
  const parents = designParents(options)
  const card = parentId ? parents.find(c => c.edition?.id === parentId) : parents[0]
  if (!card || card.frame.streaming || frame.streaming) return false
  close()
  selection.openReuse({ mode: 'next', scope, card, design: { frame, title: work.title } })
  return true
}
