import * as React from 'react'
import { revising } from '../client/assets.ts'
import type { RevisionProps } from '../revision/index.tsx'

// Loading the library or putting a star on a card must not load the editor.
export function Revision(props: RevisionProps) {
  const [module, loaded] = React.useState<Awaited<ReturnType<typeof revising>>>()
  const [failed, fail] = React.useState(false)
  const [attempt, retry] = React.useReducer(n => n + 1, 0)
  React.useEffect(() => {
    let live = true
    fail(false)
    revising(props.signal, attempt).then(
      view => {
        if (live) loaded(view)
      },
      () => {
        if (live) fail(true)
      },
    )
    return () => {
      live = false
    }
  }, [props.signal, attempt])
  if (module) return <module.Editor {...props} />
  if (props.paused) return null
  return (
    <div className="fl-empty" role={failed ? 'alert' : 'status'}>
      {failed ? '未能加载局部创作，请检查连接后重试。' : '正在准备选区…'}
      {failed && (
        <button type="button" data-revision="retry" onClick={retry}>
          重试
        </button>
      )}
    </div>
  )
}
