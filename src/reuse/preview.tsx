import * as React from 'react'
import type { CardFrame, Surface } from '../core/ports.ts'
import type { MaterialProps } from '../core/reuse.ts'
import type { Series } from '../core/series.ts'
import { compare, change, amount, percentage } from '../compare/data.ts'

export interface PreviewHandle {
  host: HTMLDivElement
  surface: Surface
}
type Props = Pick<MaterialProps, 'engine' | 'call' | 'catalog'> & {
  frame: CardFrame
  kind: 'original' | 'preview'
  handle?: React.MutableRefObject<PreviewHandle | undefined>
}
export function Preview({ frame, kind, handle, engine, call, catalog }: Props) {
  const node = React.useRef<HTMLDivElement>(null)
  const surface = React.useRef<Surface>()
  const [failure, fail] = React.useState('')
  React.useLayoutEffect(() => {
    const host = node.current!
    const view = engine.mount(host, { call, reply: () => false }, report => fail(report.failure || ''), {
      readOnly: true,
      collect: () => {},
    })
    surface.current = view
    if (handle) handle.current = { host, surface: view }
    return () => {
      if (handle) handle.current = undefined
      surface.current = undefined
      view.destroy()
    }
  }, [handle, engine, call])
  React.useLayoutEffect(() => {
    const root = node.current!.shadowRoot!
    const opened = Array.from(root.querySelectorAll('details'), el => el.open)
    surface.current!.update({ ...frame, catalog, streaming: false })
    // Keep the draft's own disclosure state through data edits. The original
    // message's DOM is not consulted, even if the user left a reply open there.
    root.querySelectorAll('details').forEach((el, i) => {
      if (i < opened.length) el.open = opened[i]
    })
  }, [frame, catalog])
  return (
    <>
      <div ref={node} className={'fr-' + kind} />
      {failure && <p role="alert">{failure}</p>}
    </>
  )
}

export function Difference({ base, current }: { base: Series; current: Series }) {
  const [confirmed, confirm] = React.useState(false)
  const result = compare(base, current, confirmed)
  if ('reason' in result)
    return (
      <div className="fr-diff">
        <p>{result.reason}</p>
        {result.confirm && (
          <button type="button" onClick={() => confirm(true)}>
            确认指标和单位相同
          </button>
        )}
      </div>
    )
  return (
    <section className="fr-diff">
      <h3>{result.headline}</h3>
      <p>{result.detail}</p>
      <table>
        <thead>
          <tr>
            <th>项目</th>
            <th>上期</th>
            <th>本期</th>
            <th>变化</th>
          </tr>
        </thead>
        <tbody>
          {result.rows.map(r => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {[r.a, r.b].map((item, i) => (
                <td key={i}>
                  {!item ? '未记录' : item.value === null ? '缺失' : amount(item.raw, result.unit)}
                </td>
              ))}
              <td data-sign={!r.delta ? undefined : r.delta > 0 ? 'up' : 'down'}>
                {change(r, result.unit)}
                {r.rate !== undefined && <small>{percentage(r.rate, true)}%</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
