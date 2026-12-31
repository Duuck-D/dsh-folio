import { labelWithoutReading, numeric, timeAxis, type Series, type Row } from '../core/series.ts'
import { readings } from '../core/readings.ts'
import { amount } from '../core/metrics.ts'
import type { CardFrame, RenderModule } from '../core/ports.ts'

type Engine = Pick<RenderModule, 'staticCard' | 'chartSources' | 'bindCard'>
// Template labels are editable, and a newly imported point can sort between
// existing rows. Keep the original field identity only in this in-memory draft.
const sourceRow = Symbol('template field')
type SourceRow = Row & { [sourceRow]?: string }
interface TextSlot {
  index: number
  original: string
  context: string
  attribute?: string
  rowLabel?: boolean
}

const descriptions = {
  title: '悬停提示',
  alt: '图片说明',
  placeholder: '表单提示',
  label: '选项标签',
  'aria-label': '辅助标签',
  'aria-description': '辅助说明',
  'aria-valuetext': '辅助读数',
  'aria-valuenow': '辅助数值',
}
function described(root: HTMLElement) {
  return [
    root,
    ...root.querySelectorAll(
      Object.keys(descriptions)
        .map(key => '[' + key + ']')
        .join(','),
    ),
  ]
}

function textNodes(root: HTMLElement) {
  const list: Text[] = []
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) list.push(node as Text)
  return list
}

// CSS-generated captions are not editable text nodes. Keep the original view
// intact, and retain the geometry of decorative pseudo-elements in the draft.
// No author expression, attribute lookup or replacement text is evaluated.
function withoutCaptions(root: HTMLElement) {
  const replacements = new Map<number, string>()
  function clean(style: CSSStyleDeclaration) {
    const text = style.getPropertyValue('content')
    if (!text || /^(?:none|normal)$/.test(text) || !/[\p{L}\p{N}]/u.test(text)) return false
    style.setProperty('content', '""', style.getPropertyPriority('content'))
    return true
  }
  function walk(rules: CSSRuleList) {
    let changed = false
    for (const rule of rules) {
      if ('style' in rule && clean((rule as CSSStyleRule).style)) changed = true
      if ('cssRules' in rule && walk((rule as CSSGroupingRule).cssRules)) changed = true
    }
    return changed
  }
  root.querySelectorAll('style').forEach((element, i) => {
    const css = element.textContent || ''
    if (!/content\s*:/i.test(css)) return
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(css)
    if (walk(sheet.cssRules))
      replacements.set(
        i,
        Array.from(sheet.cssRules, r => r.cssText)
          .join('\n')
          .replace(/<\/style/gi, '\\3c /style'),
      )
  })
  const styled = (node: HTMLElement) => [node, ...node.querySelectorAll<HTMLElement>('[style]')]
  if (!replacements.size && !styled(root).some(el => el.style?.content)) return root
  const copy = root.cloneNode(true) as HTMLElement
  let changed = !!replacements.size
  for (const el of styled(copy)) if (el.style && clean(el.style)) changed = true
  const styles = copy.querySelectorAll('style')
  for (const [i, css] of replacements) styles[i].textContent = css
  return changed ? copy : root
}

function notes(
  root: HTMLElement,
  bound: Set<Element>,
  charts: Set<Element>,
  unresolved: Set<Element>,
  template: boolean,
) {
  const slots: TextSlot[] = []
  textNodes(root).forEach((node, index) => {
    const parent = node.parentElement!
    const original = node.data.trim()
    if (!original || bound.has(parent) || parent.closest('style,textarea')) return
    let fallback = false
    for (let el: Element | null = parent; el; el = el.parentElement) {
      if (charts.has(el)) return
      if (unresolved.has(el)) fallback = true
    }
    if (!/[\p{L}\p{N}]/u.test(original)) return
    // Numeric conclusions always require review, even if the author mistakenly
    // put them in a static block. Chart data and bound fields are handled above.
    if (!template && !fallback && !/\p{N}/u.test(original) && parent.closest('[data-folio-static]')) return
    const context = parent.closest('select')
      ? '表单选项'
      : parent.closest('summary')
        ? '折叠标题'
        : parent.closest('details')
          ? '折叠正文'
          : parent.closest('h1,h2,h3,h4,h5,h6')
            ? '标题'
            : parent.closest('header')
              ? '封面'
              : parent.closest('svg')
                ? '插画文字'
                : '正文'
    slots.push({ index, original, context })
  })
  // A visually updated number must not leave the old figure as its spoken name.
  // Only the fixed set of human-readable attributes is editable.
  described(root).forEach((el, index) => {
    for (const [attribute, context] of Object.entries(descriptions)) {
      const original = el.getAttribute(attribute)?.trim()
      if (!original || !/[\p{L}\p{N}]/u.test(original)) continue
      if (!template && !/\p{N}/u.test(original) && el.closest('[data-folio-static]')) continue
      slots.push({ index, attribute, original, context })
    }
  })
  return slots
}

export function prepare(engine: Engine, frame: CardFrame, template = false) {
  const root = engine.staticCard(frame.source, frame.page)
  const bound = engine.bindCard(root, true)
  const unresolved = new Set<Element>()
  for (const el of root.querySelectorAll('[data-folio-bind]')) {
    if (bound.has(el)) continue
    unresolved.add(el)
    // An unknown expression or ambiguous key is plain prose. Never run it or
    // silently re-activate it after a rename.
    el.removeAttribute('data-folio-bind')
  }
  const sources = engine.chartSources(root)
  const slots = notes(root, bound, new Set(sources.map(item => item.element)), unresolved, template)
  const groups: Series[] = sources.map(({ series }, index) => {
    const unique = originals(series).size === series.rows.length && series.rows.every(row => row.label)
    const rows = series.rows.map(row => {
      if (template) return { ...row, [sourceRow]: row.label }
      if (!unique || row.value === null || labelWithoutReading(row.label, row.raw, series.unit) === row.label)
        return row
      slots.push({
        index,
        rowLabel: true,
        original: row.label,
        context: '图表 ' + (index + 1) + ' · 项目名含上期读数',
      })
      return { ...row, [sourceRow]: row.label }
    })
    return { ...series, rows }
  })
  const number = root.dataset.folioIssue || ''
  const issue = /^[1-9]\d{0,8}$/.test(number) ? Number(number) : undefined
  return {
    root,
    draft: withoutCaptions(root),
    groups,
    slots,
    issue,
    unresolved: unresolved.size,
    template,
    engine,
  }
}
export type DraftSource = ReturnType<typeof prepare>

export function renameRow(group: Series, original: string, label: string) {
  return {
    ...group,
    rows: group.rows.map((row: SourceRow) => (row[sourceRow] === original ? { ...row, label } : row)),
  }
}

export function rowWithValue(row: Row, text: string): Row {
  const raw = text.trim()
  const value = numeric(raw)
  return { ...row, raw, value: Number.isFinite(value) ? value : null }
}
export function invalidRow(row: Row) {
  return !!row.raw && row.value === null
}
export function check(group: Series) {
  const labels = new Set<string>()
  for (const row of group.rows) {
    if (!row.label.trim() || labels.has(row.label.trim())) return '标签为空或重复，请逐一核对。'
    if (invalidRow(row)) return row.label + ' 的读数无效。缺失请留空。'
    labels.add(row.label.trim())
  }
  if (group.kind === 'trend' && timeAxis(group.rows).invalid) return '时间坐标需完整且严格递增。'
  return ''
}

export function summary(groups: Series[]) {
  return groups
    .map(group => {
      if (check(group)) return ''
      const values = readings(group)
      const total = values.sum !== undefined
      const value = total
        ? values.sum === '—'
          ? '暂无读数'
          : '合计 ' + amount(values.sum!, group.unit)
        : values['max-note']
      return [group.metric, value, total && values.change !== '暂无可比读数' ? values.change : '']
        .filter(Boolean)
        .join(' · ')
    })
    .filter(Boolean)
    .join(' / ')
}

// Resolve row identity by label and explicit time, never by pasted position.
// Template field renames may move a binding but never inherit previous readings.
export function originals(old: Series) {
  const counts = new Map<string, Row | undefined>()
  for (const row of old.rows) if (row.label) counts.set(row.label, counts.has(row.label) ? undefined : row)
  return counts
}
function revise(group: Series, old: Series, template: boolean) {
  const counts = originals(old)
  const rows = group.rows.map(row => {
    const label = row.label.trim()
    const before = template ? undefined : counts.get(label)
    const paired = before && (group.kind === 'bars' || row.time === before.time)
    return { ...row, label, previous: paired ? before.value : undefined }
  })
  return { ...group, metric: group.metric.trim(), unit: group.unit.trim(), rows }
}
export function compose(model: DraftSource, edits: Series[], text: string[], issue: number) {
  const { engine, template, slots } = model
  const root = model.draft.cloneNode(true) as HTMLElement
  root.dataset.folioIssue = String(issue)
  const nodes = textNodes(root)
  const elements = described(root)
  slots.forEach(({ index, original, attribute, rowLabel }, i) => {
    if (rowLabel || text[i] === original) return
    if (attribute) {
      if (text[i]) elements[index].setAttribute(attribute, text[i])
      else elements[index].removeAttribute(attribute)
      return
    }
    const node = nodes[index]
    node.data = node.data.replace(original, () => text[i])
    node.parentElement?.closest('time')?.removeAttribute('datetime')
  })
  const groups = edits.map((series, i) => revise(series, model.groups[i], template))
  const sources = engine.chartSources(root)
  const fields = Array.from(root.querySelectorAll<HTMLElement>('[data-folio-bind]'))
  sources.forEach(({ element, series: old }, index) => {
    const series = groups[index]
    const key = element.dataset.folioKey?.trim() || old.metric
    if (template || series.rows.some((row: SourceRow) => row[sourceRow] !== undefined))
      for (const node of fields) {
        const name = node.dataset.folioFor?.trim()
        if (name ? name !== key : groups.length !== 1) continue
        if (template && name && !element.dataset.folioKey) node.dataset.folioFor = series.metric
        const label = node.dataset.folioItem?.trim()
        const field = label && series.rows.find((row: SourceRow) => row[sourceRow] === label)
        if (field) node.dataset.folioItem = field.label
      }
    if (series.metric) element.dataset.folioMetric = series.metric
    else element.removeAttribute('data-folio-metric')
    element.setAttribute('data-folio-' + series.kind, series.unit)
    const rows = new Map(Array.from(element.children, el => [el.textContent?.trim(), el]))
    const fragment = root.ownerDocument.createDocumentFragment()
    for (const row of series.rows) {
      const source = rows.get((row as SourceRow)[sourceRow] ?? row.label)
      const span = source ? (source.cloneNode(false) as HTMLElement) : root.ownerDocument.createElement('span')
      span.textContent = row.label
      span.dataset.value = invalidRow(row) ? '' : row.raw
      if (row.time === undefined) span.removeAttribute('data-x')
      else span.dataset.x = String(row.time)
      if (row.previous === undefined) span.removeAttribute('data-previous')
      else span.dataset.previous = row.previous === null ? '' : String(row.previous)
      fragment.append(span)
    }
    element.replaceChildren(fragment)
  })
  const updated = engine.bindCard(root)
  const title =
    root.querySelector('h1,h2,h3,[data-vcp-title]')?.textContent?.trim().replace(/\s+/g, ' ') ||
    groups[0]?.metric ||
    '画页'
  const unbound = fields.filter(n => !updated.has(n))
  for (const field of unbound) field.textContent = '—'
  return { source: root.outerHTML, title, groups, summary: summary(groups), unbound: unbound.length > 0 }
}

// A version can supply layout and copy, but its old numbers never become
// the baseline when the user explicitly chooses a different parent issue.
export function withReadings(design: DraftSource, parent: DraftSource) {
  if (design.groups.length !== parent.groups.length) return
  const groups = []
  const keys = (model: DraftSource) =>
    model.engine.chartSources(model.root).map(c => c.element.dataset.folioKey || '')
  const from = keys(parent)
  const to = keys(design)
  for (const [index, chart] of design.groups.entries()) {
    const source = parent.groups[index]
    if (
      from[index] !== to[index] ||
      chart.kind !== source.kind ||
      chart.unit !== source.unit ||
      chart.metric !== source.metric ||
      chart.sum !== source.sum ||
      chart.target !== source.target ||
      chart.rows.length !== source.rows.length
    )
      return
    const lookup = originals(source)
    if (originals(chart).size !== chart.rows.length) return
    const rows = []
    for (const row of chart.rows) {
      const prior = lookup.get(row.label)
      if (!prior || prior.time !== row.time) return
      rows.push({ ...row, raw: prior.raw, value: prior.value, previous: prior.previous })
    }
    groups.push({ ...chart, rows })
  }
  return { ...design, groups, issue: parent.issue }
}

// Persist editable values only. On recovery, rebuild series metadata and
// symbol-backed template bindings from the current source, not from storage.
export function draftValues(groups: Series[], prose: string[], issue: number) {
  return {
    issue,
    prose,
    groups: groups.map(({ metric, unit, rows }) => ({
      metric,
      unit,
      rows: rows.map((row: SourceRow) => ({
        label: row.label,
        raw: row.raw,
        time: row.time,
        source: row[sourceRow],
      })),
    })),
  }
}
export function recoverValues(model: DraftSource, first: number, fixed: boolean, value: unknown) {
  const data = value as ReturnType<typeof draftValues>
  if (
    !data ||
    !Number.isSafeInteger(data.issue) ||
    data.issue < (model.template ? 1 : 2) ||
    data.issue > 999999999 ||
    (fixed && data.issue !== first) ||
    !Array.isArray(data.prose) ||
    data.prose.length !== model.slots.length ||
    !data.prose.every(item => typeof item === 'string') ||
    !Array.isArray(data.groups) ||
    data.groups.length !== model.groups.length
  )
    return
  const restored: Series[] = []
  for (const [index, group] of model.groups.entries()) {
    const edit = data.groups[index]
    if (
      !edit ||
      typeof edit.metric !== 'string' ||
      typeof edit.unit !== 'string' ||
      (!model.template && (edit.unit !== group.unit || edit.metric !== group.metric)) ||
      !Array.isArray(edit.rows) ||
      edit.rows.length < group.rows.length ||
      edit.rows.length > group.rows.length + 5000
    )
      return
    const bindings = new Map<string, number>()
    for (const row of group.rows as SourceRow[]) {
      const key = row[sourceRow]
      if (key !== undefined) bindings.set(key, (bindings.get(key) || 0) + 1)
    }
    const rows: SourceRow[] = []
    for (const row of edit.rows) {
      if (
        !row ||
        typeof row.label !== 'string' ||
        typeof row.raw !== 'string' ||
        (row.time !== undefined && !Number.isFinite(row.time))
      )
        return
      const item: SourceRow = rowWithValue({ label: row.label, raw: '', time: row.time, value: null }, row.raw)
      if (row.source !== undefined) {
        const count = bindings.get(row.source)
        if (!count) return
        bindings.set(row.source, count - 1)
        item[sourceRow] = row.source
      }
      rows.push(item)
    }
    if ([...bindings.values()].some(Boolean)) return
    restored.push({ ...group, metric: edit.metric, unit: edit.unit, rows })
  }
  return { groups: restored, issue: data.issue, prose: data.prose }
}
