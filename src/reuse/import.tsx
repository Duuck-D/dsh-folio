import * as React from 'react'
import { parseTable, reconcileImport, maxSize } from '../core/tabular.ts'
import { errorText } from '../core/model.ts'
import { timeAxis, type Series } from '../core/series.ts'
import { rowWithValue } from './draft.ts'

type Plan = ReturnType<typeof reconcileImport>
function review(group: Series, text: string): { plan?: Plan; error?: string } {
  if (!text.trim()) return {}
  try {
    return { plan: reconcileImport(group, parseTable(text)) }
  } catch (e) {
    return { error: errorText(e) }
  }
}
export function ImportTable({
  group,
  apply,
  cancel,
  initial,
}: {
  group: Series
  apply: (series: Series) => void
  cancel: () => void
  initial: string
}) {
  const [text, set] = React.useState(initial)
  const [add, include] = React.useState(false)
  const [missing, clear] = React.useState(false)
  const [skip, accept] = React.useState(false)
  const [failure, fail] = React.useState('')
  const [loading, wait] = React.useState(false)
  const sequence = React.useRef(0)
  const field = React.useRef<HTMLTextAreaElement>(null)
  React.useLayoutEffect(() => {
    field.current?.focus()
    return () => {
      sequence.current++
    }
  }, [])
  const { plan, error } = React.useMemo(() => review(group, text), [group, text])
  function replace(text: string) {
    sequence.current++
    wait(false)
    fail('')
    include(false)
    clear(false)
    accept(false)
    set(text)
  }
  async function read(file: File) {
    const ticket = ++sequence.current
    wait(true)
    fail('')
    try {
      if (file.size > maxSize) throw Error('文件超过 1 MB，请分批导入。')
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (ticket === sequence.current) replace(text)
    } catch {
      if (ticket === sequence.current) {
        fail(file.size > maxSize ? '文件超过 1 MB，请分批导入。' : '未能读取文件，请选择 UTF-8 编码的 CSV。')
        wait(false)
      }
    }
  }
  function confirm(plan: Plan) {
    const rows = group.rows.slice()
    for (const item of plan.matches) rows[item.index] = rowWithValue(rows[item.index], item.raw)
    if (missing) for (const item of plan.missing) rows[item.index] = rowWithValue(rows[item.index], '')
    if (add) for (const item of plan.additions) rows.push(rowWithValue({ ...item, value: null }, item.raw))
    if (add && group.kind === 'trend' && timeAxis(group.rows).custom) rows.sort((a, b) => a.time! - b.time!)
    apply({ ...group, rows })
  }
  const changes =
    plan && plan.matches.length + (missing ? plan.missing.length : 0) + (add ? plan.additions.length : 0)
  return (
    <section className="fr-import" aria-label="核对导入数据">
      <div className="fr-line">
        <strong>粘贴表格或选择 CSV</strong>
        <button type="button" data-reuse="cancel-import" onClick={cancel}>
          取消导入
        </button>
      </div>
      <p>按标签匹配。无表头时依次为项目、本期、单位、指标和时间坐标，后 3 列可省略。空读数表示缺失。</p>
      <textarea
        ref={field}
        rows={4}
        value={text}
        data-paste=""
        aria-label="粘贴表格"
        placeholder={'项目\t本期\t单位\n月牙岛\t72\t封'}
        onChange={e => replace(e.currentTarget.value)}
      />
      <input
        type="file"
        accept=".csv,.tsv,text/csv,text/tab-separated-values"
        aria-label="选择 CSV 文件"
        onChange={e => {
          const file = e.currentTarget.files?.[0]
          if (file) void read(file)
          e.currentTarget.value = ''
        }}
      />
      {(failure || error) && <p role="alert">{failure || error}</p>}
      {plan && !loading && !failure && (
        <>
          <div className="fr-plan">
            <strong>{plan.matches.length} 项匹配</strong>
            {plan.matches.map(({ index, label, raw }) => (
              <div className="fr-line" key={index}>
                <span>{label}</span>
                <b>
                  {group.rows[index].raw || '缺失'} → {raw || '缺失'}
                </b>
              </div>
            ))}
          </div>
          {!!plan.conflicts.length && (
            <div className="fr-problem">
              {plan.conflicts.map(({ label, raw, reason }, i) => (
                <div key={i}>
                  {label || '未命名'} {raw} · {reason}
                </div>
              ))}
              <label>
                <input
                  type="checkbox"
                  data-import="skip"
                  checked={skip}
                  onChange={e => accept(e.currentTarget.checked)}
                />
                跳过冲突项，保留现有读数
              </label>
            </div>
          )}
          {!!plan.missing.length && (
            <div>
              <p>未提供 · {plan.missing.map(r => r.label).join('、')}（默认保留）</p>
              <label>
                <input
                  type="checkbox"
                  data-import="missing"
                  checked={missing}
                  onChange={e => clear(e.currentTarget.checked)}
                />
                把未提供的读数标为缺失
              </label>
            </div>
          )}
          {!!plan.additions.length && (
            <div>
              <p>新增 · {plan.additions.map(r => r.label + ' ' + (r.raw || '缺失')).join('、')}</p>
              <label>
                <input
                  type="checkbox"
                  data-import="add"
                  checked={add}
                  onChange={e => include(e.currentTarget.checked)}
                />
                加入新项目
                {group.kind === 'trend'
                  ? timeAxis(group.rows).custom
                    ? '，按时间坐标排列'
                    : '，按表格顺序追加到末尾'
                  : ''}
              </label>
            </div>
          )}
        </>
      )}
      <button
        type="button"
        className="fr-primary"
        data-reuse="apply-import"
        disabled={!plan || loading || !!failure || !changes || (!!plan.conflicts.length && !skip)}
        onClick={() => {
          if (plan) confirm(plan)
        }}
      >
        {loading ? '正在读取…' : changes ? '应用 ' + changes + ' 项' : '应用到本期'}
      </button>
    </section>
  )
}
