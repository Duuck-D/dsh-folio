import * as React from 'react'
import { Icon } from '../client/icon.tsx'
import type { Series } from '../core/series.ts'
import { amount, difference, signed } from '../core/metrics.ts'
import { check, invalidRow, originals, rowWithValue, type DraftSource } from './draft.ts'
import { ImportTable } from './import.tsx'

export function chartName(series: Series, i: number) {
  return (
    i +
    1 +
    ' · ' +
    (series.metric || (series.kind === 'bars' ? '条形图' : '趋势图')) +
    (series.unit ? '（' + series.unit + '）' : '')
  )
}
interface ChartProps {
  base: Series
  group: Series
  template: boolean
  update: (group: Series) => void
  paste: string | undefined
  preview: (text: string | undefined) => void
}
export function Fields({ base, group, template, update, paste, preview }: ChartProps) {
  const inputs = React.useRef<Array<HTMLInputElement | null>>([])
  const original = React.useMemo(() => originals(base), [base])
  const problem = check(group)
  const rename = template || base.rows.some(r => !r.label) || original.size !== base.rows.length
  const importing = paste !== undefined
  const unit = group.unit === '%' || group.unit === '％' ? '个百分点' : group.unit
  return (
    <>
      <div className="fr-line">
        <strong>
          {group.metric || '本期读数'}
          {group.unit ? ' · ' + group.unit : ''}
        </strong>
        {!importing && (
          <button type="button" data-reuse="import" onClick={() => preview('')}>
            <Icon name="plus" size={14} />
            粘贴或导入 CSV
          </button>
        )}
      </div>
      {importing && (
        <ImportTable
          group={group}
          initial={paste}
          cancel={() => preview(undefined)}
          apply={result => {
            preview(undefined)
            update(result)
          }}
        />
      )}
      <div className="fr-fields">
        {template && (
          <div className="fr-line fr-meta">
            <label>
              指标
              <input
                type="text"
                aria-label="指标"
                disabled={importing}
                value={group.metric}
                onChange={e => update({ ...group, metric: e.currentTarget.value })}
              />
            </label>
            <label>
              单位
              <input
                type="text"
                aria-label="单位"
                disabled={importing}
                value={group.unit}
                onChange={e => update({ ...group, unit: e.currentTarget.value })}
              />
            </label>
          </div>
        )}
        <div className="fr-field fr-labels">
          <span>项目</span>
          <span>{template ? '' : '上期'}</span>
          <span>本期</span>
        </div>
        {group.rows.map((row, index) => {
          const before = template ? undefined : original.get(row.label.trim())
          const delta =
            before?.value != null && row.value != null ? difference(before.value, row.value) : undefined
          function change(value: string, name = false) {
            const rows = group.rows.slice()
            rows[index] = name ? { ...row, label: value } : rowWithValue(row, value)
            update({ ...group, rows })
          }
          return (
            <div className="fr-field" key={index}>
              {rename ? (
                <input
                  type="text"
                  className="fr-name"
                  data-label={index}
                  aria-label={'项目 ' + (index + 1)}
                  disabled={importing}
                  value={row.label}
                  onChange={e => change(e.currentTarget.value, true)}
                />
              ) : (
                <span>
                  {row.label}
                  {row.time !== undefined && <small>坐标 {String(row.time)}</small>}
                </span>
              )}
              <span>
                {template
                  ? ''
                  : !before
                    ? original.has(row.label.trim()) || !row.label.trim()
                      ? '无法配对'
                      : '新增'
                    : before.value === null
                      ? '缺失'
                      : before.raw}
              </span>
              <label>
                <input
                  type="text"
                  inputMode="decimal"
                  data-row={index}
                  value={row.raw}
                  disabled={importing}
                  aria-label={row.label + ' 本期'}
                  aria-invalid={invalidRow(row)}
                  placeholder="缺失"
                  autoComplete="off"
                  ref={el => {
                    inputs.current[index] = el
                  }}
                  onFocus={e => e.currentTarget.select()}
                  onChange={e => change(e.currentTarget.value)}
                  onKeyDown={e => {
                    if (e.nativeEvent.isComposing || e.key !== 'Enter') return
                    e.preventDefault()
                    const next = index + (e.shiftKey ? -1 : 1)
                    inputs.current[next]?.focus()
                  }}
                  onPaste={e => {
                    const table = e.clipboardData.getData('text/plain')
                    // A leading or trailing tab is an empty cell, not whitespace.
                    if (/[\t,]/.test(table) || /[\r\n]/.test(table.trim())) {
                      e.preventDefault()
                      preview(table)
                    }
                  }}
                />
                {delta !== undefined && Number.isFinite(delta) && (
                  <small data-sign={delta === 0 ? undefined : delta > 0 ? 'up' : 'down'}>
                    {delta === 0 ? '持平' : amount(signed(delta), unit)}
                  </small>
                )}
              </label>
            </div>
          )
        })}
        {problem && <p role="alert">{problem}</p>}
      </div>
    </>
  )
}
interface ReviewProps {
  model: DraftSource
  prose: string[]
  reviewed: boolean[]
  edit: (index: number, value: string) => void
  confirm: () => void
}
export function Review({ model, prose, reviewed, edit, confirm }: ReviewProps) {
  const [open, show] = React.useState(model.template)
  const pending = reviewed.filter(x => !x).length
  if (!model.slots.length) return null
  return (
    <section className="fr-review" data-pending={pending > 0 || undefined}>
      <button type="button" data-reuse="review" aria-expanded={open} onClick={() => show(!open)}>
        <Icon name={pending ? 'edit' : 'check'} />
        {pending ? pending + ' 处文字待核对' : '文字已核对'}
        <Icon name={open ? 'down' : 'next'} size={14} />
      </button>
      <div hidden={!open}>
        <p>
          {model.template
            ? '将占位文字改成本期正文。'
            : '以下文字未与读数绑定。请逐项改写或核对，改数后需再次确认。'}
        </p>
        {model.slots.some(slot => slot.rowLabel) && (
          <p>有些项目名里写了上期读数。请核对原名或改写。改名后按新增项目处理，不与旧名计算增减。</p>
        )}
        {model.slots.map(({ context }, i) => (
          <label key={i}>
            <small>
              {context} {i + 1} · {reviewed[i] ? '已核对' : '待核对'}
            </small>
            <textarea
              aria-label={context + ' ' + (i + 1)}
              rows={prose[i].length > 20 ? 3 : 1}
              value={prose[i]}
              onChange={e => edit(i, e.currentTarget.value)}
            />
          </label>
        ))}
        {pending > 0 && (
          <button
            type="button"
            data-reuse="confirm-text"
            onClick={() => {
              confirm()
              show(false)
            }}
          >
            已核对其余 {pending} 处文字
          </button>
        )}
      </div>
    </section>
  )
}
