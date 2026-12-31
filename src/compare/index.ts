import type { Candidate } from '../client/selection.ts'
import type { Catalog, ExportModule, RenderModule, Runtime } from '../core/ports.ts'
import { errorText } from '../core/model.ts'
import { bestPair, compare, type Report } from './data.ts'
import { original, type Original } from './original.ts'
import { drawReport, describe, reading, printable } from './report.ts'
import { button, el, select } from './elements.ts'
import css from './dialog.css'
export { bestPair, compare, rank } from './data.ts'

interface Options {
  first: Candidate
  second: Candidate
  choices: Candidate[]
  catalog?: Catalog
  runtime: Runtime
  engine: RenderModule
  exporting: () => Promise<ExportModule>
  signal: AbortSignal
  trace: (card: Candidate, pause: () => () => void) => boolean
  close: () => void
}

function defaultGroups(sides: Original[]) {
  const [a, b] = sides.map(s => s.charts.map(c => c.series))
  const match = bestPair(a, b)
  return match ? [match.first, match.second] : [0, 0]
}

export function open(options: Options) {
  const { first, second, choices, signal, close } = options
  const available = new Map(choices.map(c => [c.id, c]))
  available.set(first.id, first)
  available.set(second.id, second)
  const cards = [...available.values()]
  const repeats = new Set<string>()
  const names = new Set<string>()
  for (const card of cards) {
    if (card.title && names.has(card.title)) repeats.add(card.title)
    names.add(card.title)
  }
  const displayName = (card: Candidate, n: number) =>
    !card.title
      ? '第 ' + (n + 1) + ' 张卡片'
      : repeats.has(card.title)
        ? card.title + '（第 ' + (n + 1) + ' 张）'
        : card.title
  const dialog = el('dialog', 'vcp-comparison')
  dialog.setAttribute('aria-label', '卡片对比')
  const heading = el('header')
  const headingView = el('span')
  const end = button('结束对比', 'close', close)
  heading.append(el('strong', '', '卡片对比'), headingView, end)
  const sources = el('div', 'fc-sources')
  const notice = el('div', 'fc-notice')
  const message = el('div', 'fc-message')
  message.setAttribute('role', 'status')
  const confirm = button('确认指标和单位相同', 'confirm', () => {
    confirmed = true
    update()
    reportHost.shadowRoot?.querySelector<HTMLButtonElement>('[data-diff-row]')?.focus({ preventScroll: true })
  })
  const previous = button('‹', 'previous', () => show(true, index - 1))
  const next = button('›', 'next', () => show(true, index + 1))
  previous.setAttribute('aria-label', '上一项')
  next.setAttribute('aria-label', '下一项')
  notice.append(previous, message, next, confirm)
  const main = el('main')
  const reportHost = el('div', 'fc-report')
  const previews = el('div', 'fc-originals')
  main.append(reportHost, previews)
  const footer = el('footer')
  const flip = button('查看原卡', 'toggle', () => show(!originals))
  const hint = el('span', 'fc-help')
  const status = el('span', 'fc-result')
  status.setAttribute('role', 'status')
  const html = button('下载 HTML', 'html', () => void save('html'))
  const png = button('下载 PNG', 'png', () => void save('png'))
  footer.append(flip, hint, status, html, png)
  dialog.append(el('style', '', css), heading, sources, notice, main, footer)
  const sides: Original[] = []
  let groups: number[] = []
  let confirmed = false
  let originals = false
  let report: Report | undefined
  let index = -1
  let job: AbortController | undefined
  let scroll = 0
  let readingSource = false

  function stopExport() {
    job?.abort()
    job = undefined
    status.textContent = ''
    html.disabled = png.disabled = false
  }
  async function save(kind: 'html' | 'png') {
    if (job) return
    const task = (job = new AbortController())
    const { signal } = task
    status.textContent = '正在导出…'
    html.disabled = png.disabled = true
    try {
      const [api] = await Promise.all([
        options.exporting(),
        ...(originals ? sides.map(s => s.surface.settle()) : []),
      ])
      if (signal.aborted) return
      const name = '卡片对比 · ' + sides.map(s => s.name).join(' 与 ')
      const skipped = originals
        ? await api.savePair(
            sides.map((s, i) => ({ host: s.host, title: (i ? '对比 · ' : '基准 · ') + s.name })),
            kind,
            name,
            signal,
          )
        : await printable(reportHost, host => api.save(host, kind, name, signal))
      if (!signal.aborted)
        status.textContent = skipped ? '已下载，部分资源未嵌入' : '已下载 ' + kind.toUpperCase()
    } catch (error) {
      if (!signal.aborted) status.textContent = '导出失败 · ' + errorText(error)
    } finally {
      if (!signal.aborted) {
        job = undefined
        html.disabled = png.disabled = false
      }
    }
  }
  function chart(i: number) {
    return sides[i].charts[groups[i]]
  }
  function show(showOriginals: boolean, position = -1, initial = false) {
    stopExport()
    const row = report?.rows[position]
    const last = index
    if (!originals && showOriginals) scroll = main.scrollTop
    originals = showOriginals
    index = position
    reportHost.hidden = originals
    previews.hidden = !originals
    dialog.dataset.view = originals ? 'originals' : 'difference'
    headingView.textContent = originals ? '原卡' : '差异'
    flip.hidden = !report
    flip.textContent = originals ? '返回差异' : '查看原卡'
    hint.textContent = originals
      ? report
        ? '点原卡数据行可联动 · 脚本与回复已停用'
        : '只读快照 · 脚本与回复已停用'
      : '选择一行，定位两张原卡中的对应项'
    notice.hidden = !!report && !row
    previous.hidden = next.hidden = !row
    if (row && report) {
      message.textContent = describe(row, report.unit)
      previous.disabled = index === 0
      next.disabled = index === report.rows.length - 1
    }
    if (originals) {
      main.scrollTop = 0
      sides.forEach((s, i) => {
        const entry = i ? row?.b : row?.a
        const caption =
          (i ? '对比 · ' : '基准 · ') +
          (row && report ? row.label + '　' + reading(entry, report.unit) : s.name)
        s.mark(entry, caption)
      })
      if (!initial && !flip.hidden && (last === -1 || document.activeElement?.matches(':disabled')))
        flip.focus({ preventScroll: true })
    } else {
      main.scrollTop = initial ? 0 : scroll
      if (!initial && last >= 0) {
        const target = reportHost.shadowRoot?.querySelector<HTMLElement>('[data-diff-row="' + last + '"]')
        target?.focus({ preventScroll: true })
        target?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
  }
  function swap() {
    sides.reverse()
    groups.reverse()
    update(true)
    sources.querySelector<HTMLButtonElement>('[data-compare-action=swap]')?.focus()
  }
  function mount(card: Candidate) {
    const side = original(card, displayName(card, cards.indexOf(card)), options)
    if (!card.title) card.title = side.name
    return side
  }
  function trace(side: Original, origin: HTMLButtonElement) {
    stopExport()
    const shown = options.trace(side.card, () => {
      const positions = [main, ...Array.from(previews.querySelectorAll<HTMLElement>('.fc-scroll'))]
      const offsets = positions.map(p => p.scrollTop)
      readingSource = true
      dialog.close()
      return () => {
        if (signal.aborted || !dialog.isConnected) return
        readingSource = false
        dialog.showModal()
        positions.forEach((p, n) => (p.scrollTop = offsets[n]))
        origin.focus({ preventScroll: true })
      }
    })
    if (!shown) status.textContent = '这条消息已不在当前会话中，仍可查看快照'
  }
  function selector(side: Original, i: number) {
    const wrap = el('div', 'fc-pick')
    const field = el('label', 'fc-source')
    const prefix = i ? '对比' : '基准'
    const dropdown = select('更换' + prefix + '卡', cards.map(displayName), cards.indexOf(side.card), n => {
      if (cards[n] === sides[1 - i].card) return
      const replacement = mount(cards[n])
      side.surface.destroy()
      sides[i] = replacement
      confirmed = false
      groups = defaultGroups(sides)
      update()
      sources.querySelectorAll<HTMLSelectElement>('.fc-source select')[i].focus()
    })
    dropdown.options[cards.indexOf(sides[1 - i].card)].disabled = true
    dropdown.disabled = cards.length < 3
    field.title = side.name
    field.append(el('i'), el('span', '', prefix), el('b', '', side.name), dropdown)
    if (!dropdown.disabled) field.append(el('span', 'fc-down', '⌄'))
    const line = el('div', 'fc-origin')
    line.append(field)
    if (!side.card.edition || side.card.edition.origin) {
      const link = button('原文', i ? 'source-b' : 'source-a', () => trace(side, link))
      link.title = '查看' + prefix + '卡所在的原始消息'
      link.setAttribute('aria-label', link.title)
      line.append(link)
    }
    wrap.append(line)
    if (side.charts.length > 1) {
      const list = select(
        prefix + '图表',
        side.charts.map(
          ({ series: s }, n) =>
            n +
            1 +
            '. ' +
            (s.metric || (s.kind === 'bars' ? '柱形图' : '趋势图')) +
            (s.unit ? ' · ' + s.unit : ''),
        ),
        groups[i],
        n => {
          groups[i] = n
          confirmed = false
          update()
          sources
            .querySelectorAll<HTMLElement>('.fc-pick')
            [i].querySelector<HTMLSelectElement>('select.fc-group')
            ?.focus()
        },
      )
      list.className = 'fc-group'
      wrap.append(list)
    }
    return wrap
  }
  function update(preserve = false) {
    const stay = preserve && originals && !!report
    const label = report?.rows[index]?.label
    const reverse = button('⇄', 'swap', swap)
    reverse.title = '交换基准卡和对比卡'
    reverse.setAttribute('aria-label', reverse.title)
    sources.replaceChildren(selector(sides[0], 0), reverse, selector(sides[1], 1))
    previews.replaceChildren(...sides.map(s => s.pane))
    const a = chart(0),
      b = chart(1)
    const result =
      a && b
        ? compare(a.series, b.series, confirmed)
        : { reason: '缺少可对齐的结构化图表，已并排展示两张原卡。' }
    report = 'reason' in result ? undefined : result
    const positions = new Map(report?.rows.map((r, i) => [r.label, i]))
    sides.forEach((s, i) =>
      s.link(report ? chart(i) : undefined, row => {
        const pos = positions.get(row.label)
        if (pos !== undefined) show(true, pos)
      }),
    )
    confirm.hidden = !('confirm' in result && result.confirm)
    if ('reason' in result) {
      message.textContent = result.reason
      reportHost.shadowRoot?.replaceChildren()
    } else
      drawReport(
        reportHost,
        result,
        sides.map(s => s.name),
        i => show(true, i),
      )
    show(!report || stay, stay && label ? (positions.get(label) ?? -1) : -1, true)
  }
  function destroy() {
    stopExport()
    for (const s of sides) s.surface.destroy()
    if (dialog.open) dialog.close()
    dialog.remove()
  }
  dialog.oncancel = event => {
    event.preventDefault()
    close()
  }
  dialog.onclose = () => {
    if (!signal.aborted && !readingSource && !dialog.open) close()
  }
  document.body.append(dialog)
  try {
    sides.push(mount(first))
    sides.push(mount(second))
    groups = defaultGroups(sides)
    update()
    dialog.showModal()
    signal.addEventListener('abort', destroy, { once: true })
  } catch (error) {
    destroy()
    throw error
  }
}
