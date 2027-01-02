import * as React from 'react'
import type { Access } from '../core/reuse.ts'
import { fingerprint } from './registry.ts'

// Only the current tab can resume editing after a refresh. Durable records
// and exports must never include unconfirmed edits or model requests.
const limit = 1024 * 1024
function load(key: string) {
  if (!key) return ''
  try {
    return sessionStorage.getItem(key) || ''
  } catch {
    return ''
  }
}
export function useAutosave<T>(
  access: Access,
  kind: string,
  identity: string,
  value: T,
  dirty: boolean,
  signal: AbortSignal,
  restore: (value: unknown) => boolean,
) {
  const current =
    access.blocked === false && access.libraryId && typeof access.scope === 'string' && identity
      ? 'dsh.' +
        __FOLIO_ID__ +
        '.draft.v1.' +
        fingerprint(JSON.stringify([access.libraryId, access.scope, kind, identity]))
      : ''
  // A new instance or editor must remount before it can restore drafts. A
  // brief disconnect may pause and resume the original, unchanged editor.
  const initial = React.useRef(current)
  const key = current === initial.current ? current : ''
  const [pending, offer] = React.useState(() => load(key))
  const [status, report] = React.useState('')
  const last = React.useRef('')
  const saved = React.useRef(false)
  const queued = React.useRef<{ key: string; value: T }>()
  const timer = React.useRef(0)
  const cancel = React.useCallback(() => {
    clearTimeout(timer.current)
    queued.current = undefined
  }, [])
  const flush = React.useCallback(
    (announce = true) => {
      const job = queued.current
      cancel()
      if (!job || saved.current) return
      try {
        const encoded = JSON.stringify(job.value)
        if (encoded.length > limit) throw Error()
        if (encoded !== last.current) {
          sessionStorage.setItem(job.key, encoded)
          last.current = encoded
        }
        if (announce) report('草稿暂存在本标签页')
      } catch {
        if (announce) report('最新修改未能暂存，请及时保存。')
      }
    },
    [cancel],
  )
  const discard = React.useCallback(() => {
    cancel()
    if (!key) return
    try {
      sessionStorage.removeItem(key)
      last.current = ''
      offer('')
      report('')
    } catch {
      report('浏览器未能清除临时草稿。')
    }
  }, [key, cancel])
  // A successful save can update unrelated UI before the editor unmounts.
  function clear() {
    cancel()
    saved.current = true
    // A new work can be saved without ever accepting an older draft.
    if (!pending) discard()
  }
  // The lifetime of this listener is independent of keystrokes. A pending
  // write always belongs to the original instance, session and editor.
  React.useLayoutEffect(() => {
    if (!key || signal.aborted) return
    const hide = () => flush()
    const visibility = () => {
      if (document.hidden) hide()
    }
    const stop = () => flush(false)
    window.addEventListener('pagehide', hide)
    document.addEventListener('visibilitychange', visibility)
    signal.addEventListener('abort', stop, { once: true })
    return () => {
      window.removeEventListener('pagehide', hide)
      document.removeEventListener('visibilitychange', visibility)
      signal.removeEventListener('abort', stop)
      stop()
    }
  }, [key, signal, flush])
  React.useLayoutEffect(() => {
    cancel()
    if (!key || pending || signal.aborted || saved.current) return
    if (!dirty) {
      if (last.current) discard()
      else report('')
      return
    }
    queued.current = { key, value }
    report('修改待暂存')
    timer.current = window.setTimeout(flush, 300)
  }, [key, pending, value, dirty, signal, discard, cancel, flush])
  function resume() {
    if (!key || signal.aborted) return
    try {
      if (restore(JSON.parse(pending))) {
        last.current = pending
        offer('')
        report('')
        return
      }
    } catch {
      // An invalid or outdated draft never replaces the original.
    }
    report('草稿与当前卡片不匹配，请忽略。')
  }
  const banner =
    key && (pending || status) ? (
      <div
        className="fo-autosave"
        role="status"
        style={{
          display: 'flex',
          gap: 6,
          alignItems: 'center',
          flexWrap: 'wrap',
          fontSize: 12,
          lineHeight: 1.6,
        }}
      >
        {pending ? (
          <>
            <span>{status || (dirty ? '请先恢复或忽略旧稿，当前修改尚未暂存。' : '本页有未保存的草稿')}</span>
            <button type="button" data-draft="resume" onClick={resume}>
              恢复草稿
            </button>
            <button type="button" data-draft="discard" onClick={discard}>
              忽略
            </button>
          </>
        ) : (
          status
        )}
      </div>
    ) : null
  return { banner, clear }
}
