import * as React from 'react'
import { Icon } from '../client/icon.tsx'
import { numeric } from '../core/series.ts'
import { readSeries } from '../renderer/read-series.ts'
import {
  editableCopy,
  hexColor,
  selectionElement,
  syncChartPaint,
  targetForElement,
  targets,
  type Target,
} from './regions.ts'

const palettes = [
  ['奶油纸', '#fffdf7', '#183c4b', '#177b80'],
  ['雾蓝', '#eef4ff', '#1d3765', '#4462b9'],
  ['暮色', '#212944', '#f9f4ec', '#a9dfe2'],
  ['松绿', '#163d38', '#fff5de', '#8cdac2'],
  ['樱桃', '#fff2ed', '#6c3042', '#ac4261'],
]
export interface ChartDraft {
  kind: 'bars' | 'trend'
  metric: string
  unit: string
  table: string
}
export function validChartDraft(raw: unknown): raw is ChartDraft {
  if (!raw || typeof raw !== 'object') return false
  const c = raw as Partial<ChartDraft>
  return (
    (c.kind === 'trend' || c.kind === 'bars') &&
    typeof c.metric === 'string' &&
    c.metric.length <= 48 &&
    typeof c.unit === 'string' &&
    c.unit.length <= 15 &&
    typeof c.table === 'string' &&
    c.table.length <= 5000
  )
}
interface Form {
  draft?: ChartDraft
  update: (value?: ChartDraft) => void
}
interface Controls extends Form {
  locked: boolean
  root: HTMLElement
  target: Target
  landscape: string
  insert: boolean
  standalone: boolean
  change: (html: string, label: string, next: string) => void
  error: (reason: string) => void
}
function choice(value: string, sizes: readonly number[]) {
  return sizes.some(n => value === n + 'px') ? value : ''
}

function TextInk({ target, apply }: { target: Target; apply: (value: string) => void }) {
  const field = React.useRef<HTMLInputElement>(null)
  React.useLayoutEffect(() => {
    const input = field.current!
    const preview = input.closest('.rv-editor')?.querySelector('.rv-paper .fl-preview')?.shadowRoot
    const selected = preview?.querySelector('[data-folio-region="' + target.id + '"]')
    input.value = (selected && hexColor(getComputedStyle(selected).color)) || '#000000'
  }, [target])
  React.useLayoutEffect(() => {
    // React also maps the continuous input events to onChange. Let the
    // native picker own the drag and record only the committed color.
    const input = field.current!
    const commit = () => apply(input.value)
    input.addEventListener('change', commit)
    return () => input.removeEventListener('change', commit)
  }, [apply])
  return <input ref={field} type="color" aria-label="文字颜色" data-workspace="ink" />
}

function ChartBuilder({
  initial,
  create,
  draft,
  update,
}: Form & {
  initial?: HTMLElement
  create: (kind: 'bars' | 'trend', metric: string, unit: string, rows: [string, string][]) => void
}) {
  const data = initial && readSeries(initial)?.series
  const defaults: ChartDraft = {
    kind: data?.kind ?? 'bars',
    metric: data?.metric ?? '阅读时长',
    unit: data?.unit ?? '分钟',
    table: data?.rows.map(row => row.label + ' ' + row.raw).join('\n') ?? '周一 25\n周二 36\n周三 42',
  }
  const active = draft ?? defaults
  const { kind, metric, unit, table } = active
  function edit(change: Partial<ChartDraft>) {
    const result = { ...active, ...change }
    update(
      result.kind === defaults.kind &&
        result.metric === defaults.metric &&
        result.unit === defaults.unit &&
        result.table === defaults.table
        ? undefined
        : result,
    )
  }
  const rows = table
    .trim()
    .split(/\r?\n/)
    .map(line => {
      const [, name, value] = /^(.*?)\s+([^\s]+)$/.exec(line.trim()) || []
      return [name?.trim(), value] as [string, string]
    })
  const disabled =
    !metric.trim() ||
    rows.length < (kind === 'trend' ? 2 : 1) ||
    rows.length > 60 ||
    new Set(rows.map(([label]) => label)).size !== rows.length ||
    rows.some(([label, raw]) => !label || label.length > 60 || !Number.isFinite(numeric(raw)))
  return (
    <div className="fw-chart-input">
      <div className="rv-switch">
        {(['bars', 'trend'] as const).map((k, i) => (
          <button
            type="button"
            key={k}
            onClick={() => edit({ kind: k })}
            aria-pressed={k === kind}
            data-workspace={k}
          >
            <Icon name={k} />
            {['条形图', '趋势图'][i]}
          </button>
        ))}
      </div>
      <div className="rv-row">
        <label className="rv-label">
          指标
          <input value={metric} maxLength={48} onChange={e => edit({ metric: e.currentTarget.value })} />
        </label>
        <label className="rv-label">
          单位
          <input value={unit} maxLength={15} onChange={e => edit({ unit: e.currentTarget.value })} />
        </label>
      </div>
      <label className="rv-label">
        每行一个项目，用空格分隔读数
        <textarea
          rows={4}
          data-workspace="rows"
          value={table}
          maxLength={5000}
          onChange={e => edit({ table: e.currentTarget.value })}
        />
      </label>
      {disabled && <p className="rv-note">请填写指标和互不重复的项目，最多 60 行。趋势图至少需要两个读数。</p>}
      <button
        type="button"
        disabled={disabled}
        className="rv-try"
        data-workspace="apply-chart"
        onClick={() => create(kind, metric.trim(), unit.trim(), rows)}
      >
        {initial ? '更新图表' : '插入图表'}
      </button>
      {draft && (
        <div className="rv-row rv-caption">
          <span>请先{initial ? '更新' : '插入'}图表。</span>
          <button
            type="button"
            className="fl-link"
            data-workspace="reset-chart"
            onClick={() => update(undefined)}
          >
            放弃图表修改
          </button>
        </div>
      )}
    </div>
  )
}

export function Tools({
  root,
  target,
  change,
  error,
  insert,
  landscape,
  standalone,
  draft,
  update,
  locked,
}: Controls) {
  const element = selectionElement(root, target)
  const text = 'text' in target.region
  const movable =
    element.parentElement === root &&
    !element.querySelector('[data-folio-bind]') &&
    !element.matches('[data-folio-bind]')
  const before = element.previousElementSibling
  const after = element.nextElementSibling
  const simple = standalone && !root.querySelector('[data-folio-bind]')
  const chart =
    simple &&
    target.region.kind === 'chart' &&
    element.classList.contains('folio-native-plot') &&
    element instanceof HTMLElement
      ? element
      : undefined
  function commit(copy: HTMLElement, label: string, next = target.id) {
    change(copy.outerHTML, label, next)
  }
  function style(which: 'card' | 'target', prop: string, value: string) {
    const { copy, element } = editableCopy(root, target)
    const node = which === 'card' ? copy : element
    node.style.setProperty(prop, value, 'important')
    commit(copy, '调整版式')
  }
  function append(kind: 'title' | 'text' | 'art') {
    const { copy } = editableCopy(root, target)
    let added: Element
    if (kind === 'art') {
      const sheet = new DOMParser().parseFromString(landscape, 'image/svg+xml')
      added = copy.ownerDocument.importNode(sheet.documentElement, true)
    } else {
      added = copy.ownerDocument.createElement(kind === 'title' ? 'h3' : 'p')
      added.textContent = kind === 'title' ? '小标题' : '补充一段文字。'
    }
    copy.append(added)
    commit(copy, '插入素材', targets(copy).at(-1)?.id)
  }
  function newChart(kind: 'bars' | 'trend', metric: string, unit: string, rows: [string, string][]) {
    const { copy, element } = editableCopy(root, target)
    const group = chart ? (element as HTMLElement) : copy.ownerDocument.createElement('div')
    group.classList.add('folio-native-plot')
    group.removeAttribute('data-folio-' + (kind === 'bars' ? 'trend' : 'bars'))
    group.setAttribute('data-folio-' + kind, unit)
    group.dataset.folioMetric = metric
    group.replaceChildren(
      ...rows.map(([label, raw]) => {
        const span = copy.ownerDocument.createElement('span')
        span.dataset.value = raw
        span.textContent = label
        return span
      }),
    )
    if (!chart) copy.append(group)
    else syncChartPaint(copy, group)
    commit(copy, '图表', chart ? target.id : targets(copy).at(-1)?.id)
  }
  function move(direction: number) {
    const { copy, element } = editableCopy(root, target)
    if (direction === 0) element.remove()
    if (direction < 0) element.previousElementSibling!.before(element)
    if (direction > 0) element.nextElementSibling!.after(element)
    const list = targets(copy)
    if (!list.length) return error('请至少保留一个可编辑区域。')
    const selected = targetForElement(list, element)
    commit(copy, '调整顺序', selected?.id || list[0].id)
  }
  if (insert)
    return (
      <>
        <div className="fw-mats">
          {(['title', 'text', 'art'] as const).map((kind, n) => (
            <button
              type="button"
              key={kind}
              disabled={locked || !!draft}
              data-workspace={'add-' + kind}
              onClick={() => append(kind)}
            >
              <Icon name={(['edit', 'plus', 'png'] as const)[n]} />
              {['标题', '正文', '海湾插画'][n]}
            </button>
          ))}
        </div>
        {simple ? (
          <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }} disabled={locked}>
            <ChartBuilder initial={chart} create={newChart} draft={draft} update={update} />
          </fieldset>
        ) : (
          <p className="rv-note">保留已关联图表和文案的数据关系。更新读数可从作品详情做下一期。</p>
        )}
      </>
    )
  return (
    <>
      <div className="rv-label">
        纸张与文字
        <div className="fw-palettes">
          {palettes.map(([name, paper, ink, accent]) => (
            <button
              type="button"
              data-workspace="palette"
              key={name}
              title={name}
              style={{ background: paper, color: ink, borderColor: accent }}
              onClick={() => {
                const { copy } = editableCopy(root, target)
                copy.style.setProperty('background', paper, 'important')
                copy.style.setProperty('color', ink, 'important')
                copy.style.setProperty('--vcp-accent', accent)
                commit(copy, '纸张与文字')
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="fw-fields">
        {(
          [
            ['边距', 'padding', [12, 20, 28, 40, 56]],
            ['圆角', 'border-radius', [0, 8, 16, 24, 36]],
          ] as const
        ).map(([label, property, values]) => (
          <label key={label} className="rv-label">
            {label}
            <select
              data-workspace={property}
              value={choice(root.style.getPropertyValue(property), values)}
              onChange={e => style('card', property, e.currentTarget.value)}
            >
              <option value="" disabled>
                自定义
              </option>
              {values.map(n => (
                <option value={n + 'px'} key={n}>
                  {n} px
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="rv-label">当前选区 · {target.label}</div>
      {text && (
        <>
          <div className="rv-switch">
            {['left', 'center', 'right'].map((align, i) => (
              <button
                key={align}
                type="button"
                aria-pressed={element.style.textAlign === align}
                data-workspace={align}
                onClick={() => style('target', 'text-align', align)}
              >
                {['左对齐', '居中', '右对齐'][i]}
              </button>
            ))}
          </div>
          <div className="fw-fields">
            <label className="rv-label">
              字号
              <select
                value={choice(element.style.fontSize, [13, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48])}
                data-workspace="font"
                onChange={e => style('target', 'font-size', e.currentTarget.value)}
              >
                <option value="" disabled>
                  自定义
                </option>
                {[13, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48].map(n => (
                  <option key={n} value={n + 'px'}>
                    {n} px
                  </option>
                ))}
              </select>
            </label>
            <label className="rv-label">
              文字颜色
              <TextInk target={target} apply={value => style('target', 'color', value)} />
            </label>
          </div>
        </>
      )}
      {movable && (
        <div className="rv-row">
          <button
            type="button"
            data-workspace="up"
            disabled={!before || before.matches('style')}
            onClick={() => move(-1)}
          >
            上移
          </button>
          <button
            type="button"
            data-workspace="down"
            disabled={!after || after.matches('style')}
            onClick={() => move(1)}
          >
            下移
          </button>
          <button
            type="button"
            className="fl-danger"
            data-workspace="remove"
            disabled={!standalone || !simple}
            onClick={() => move(0)}
          >
            移除
          </button>
        </div>
      )}
      <p className="rv-note">单独指定过颜色的文字仍保留原色。复杂卡片只允许移动独立的顶层区域。</p>
    </>
  )
}
