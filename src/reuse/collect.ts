import { CollectionStore } from '../collection/store.ts'
import { draftWork, type CollectionProps } from '../collection/snapshot.ts'
import type { Candidate } from '../client/registry.ts'

type Context = Omit<CollectionProps, 'request'>

// Collection is a separate, opt-in copy. A failure here must not erase a
// successfully saved conversation issue or create another issue on retry.
export async function collectIssues(context: Context, cards: Candidate[], intent: AbortSignal) {
  const { selection, access, signal } = context
  const { scope, libraryId } = access
  const version = selection.library.version
  const active = () =>
    !signal.aborted &&
    !intent.aborted &&
    selection.library.version === version &&
    !selection.isBot(scope) &&
    selection.navigation.isCurrent(scope)
  if (!libraryId || !active()) throw Error('实例或会话已切换。')
  const store = new CollectionStore(
    context.call,
    access,
    async () => {
      if (!active()) throw Error('实例或会话已切换。')
      const current = await selection.library.access(scope)
      if (!active() || current.libraryId !== libraryId || current.blocked || current.problem)
        throw Error('无法确认当前实例，请检查连接后重试。')
      const stored = selection.library.saved(scope)
      if (cards.some(card => !stored.some(item => item.id === card.id)))
        throw Error('有期次在其他窗口删除，请重新打开。')
    },
    signal,
  )
  try {
    const values = cards.map(card => draftWork({ ...context, request: { mode: 'collect', scope, card } }))
    await store.addMany(values, intent)
  } finally {
    store.close()
  }
}
