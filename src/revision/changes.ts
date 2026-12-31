import type { Call } from '../core/model.ts'
import { validateRegion, validateSuggestion, type Region, type RevisionId } from '../core/revision.ts'
import { detachWork } from '../collection/model.ts'
import type { Work } from '../collection/types.ts'

export function revisionWork(source: Work, id: string, title: string, created: number): Work {
  const label = title.trim()
  if (!label || label.length > 80) throw Error('请填写不超过 80 个字符的作品名称。')
  // A variation of an issue is a separate work, never another observation
  // on its trend line. A name, category and tags belong to the new entry.
  return {
    ...detachWork({ ...source, id }),
    title: label,
    created,
    updated: created,
    revision: 1,
    tags: [...source.tags],
    metrics: [...source.metrics],
  }
}

export type RequestOptions = RevisionId & {
  call: Call
  authorize(): Promise<void>
  region: Region
  idea: string
  signal: AbortSignal
}

// A request belongs to a single editor, selected region and library. Keep a
// local cancellation path even on hosts which cannot interrupt a model call.
export async function requestRevision(options: RequestOptions) {
  const { signal, call, authorize, libraryId, sessionId, requestId } = options
  if (!libraryId?.trim() || !sessionId?.trim()) throw Error('无法确认当前实例或会话，请重新打开。')
  const idea = options.idea.trim()
  const region = validateRegion(options.region)
  if (!idea || idea.length > 800) throw Error('请填写不超过 800 个字符的修改要求。')
  signal.throwIfAborted()
  await authorize()
  signal.throwIfAborted()
  const id = { libraryId, sessionId, requestId }
  const cancel = () => {
    void call('cancel-revision', id).catch(() => {})
  }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    const response = await call('suggest-revision', { ...id, region, idea }, signal)
    signal.throwIfAborted()
    // Even a valid host result can arrive after the editor’s data changed.
    await authorize()
    signal.throwIfAborted()
    return validateSuggestion(region, response)
  } finally {
    signal.removeEventListener('abort', cancel)
  }
}
