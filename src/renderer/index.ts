import type { CardFrame, Report, ReportView, Runtime, Surface } from '../core/ports.ts'
import { bareChart } from '../core/segments.ts'
import { mentionsFace } from '../core/typefaces.ts'
import { drawCharts, autoStyle, type CollectChart } from './chart.ts'
import { drawDiagram } from './diagram.ts'
import { fitDesktop } from './desktop.ts'
import { cardReader } from './parse.ts'
import { reconcile } from './reconcile.ts'
import { paletteNodes, typeset, colorize, typefaces } from './resources.ts'
import controls from './controls.css'
import paper from './paper.css'
export { describeCard, staticCard } from './parse.ts'
export { bindCard, chartSources } from './bindings.ts'

export function mount(
  target: HTMLElement,
  runtime: Runtime,
  report: ReportView,
  preview?: { readOnly: true; collect: CollectChart; offline?: boolean },
): Surface {
  const shadow = target.shadowRoot || target.attachShadow({ mode: 'open' })
  shadow.replaceChildren()
  function layer(name: string, text = '') {
    const el = document.createElement('style')
    el.dataset.folioLayer = name
    el.textContent = text
    shadow.append(el)
    return el
  }
  layer('paper', paper)
  layer('controls', controls)
  const theme = layer('theme'),
    author = layer('author'),
    media = layer('media')

  const desktop = layer('desktop')
  const personalFaces = layer('personal-fonts')
  let personalLife = new AbortController()
  let fontReady = Promise.resolve()
  const stage = document.createElement('div')
  stage.dataset.folioStage = ''
  shadow.append(stage)
  // Clip fixed-position content to its own card. Leave room for native shadows
  // and enable horizontal scrolling only when author content is actually wider.
  const measure = () => target.toggleAttribute('data-folio-wide', stage.scrollWidth > stage.clientWidth + 1)
  const readCard = cardReader(preview?.readOnly)
  let last: Report | undefined
  let width = 0
  let resize = 0
  let delay = 0
  let compact: boolean | undefined
  let show: () => void
  function cancelResize() {
    if (resize) cancelAnimationFrame(resize)
    if (delay) clearTimeout(delay)
    resize = delay = 0
  }
  function fitWidth(force = false) {
    cancelResize()
    if (!preview && root && previous?.desktop) {
      const current = stage.clientWidth
      if (current && (force || width !== current)) {
        width = current
        const next = fitDesktop(root, desktop, previous.desktop)
        if (next !== compact) {
          compact = next
          show()
        }
      }
    }
    measure()
  }
  const size = new ResizeObserver(([entry]) => {
    // During a drag, CSS container rules still apply immediately. Wait for a
    // quiet width before measuring candidate grids. Exports flush this below.
    if (!preview && previous?.desktop && Math.round(entry.contentRect.width) !== width) {
      if (delay) clearTimeout(delay)
      delay = window.setTimeout(() => fitWidth(), 80)
    }
    if (!resize)
      resize = requestAnimationFrame(() => {
        resize = 0
        measure()
      })
  })
  size.observe(stage)
  const lifetime = new AbortController()
  shadow.addEventListener(
    'click',
    e => {
      if (!(e.target instanceof Element)) return
      const shortcut = e.target.closest(':is(button,a,[role="button"])[data-folio-reply]')
      if (shortcut) {
        e.preventDefault()
        const text = shortcut.getAttribute('data-folio-reply')?.trim()
        if (!preview && previous && !previous.streaming && text && e.isTrusted && text.length <= 2000)
          runtime.reply(text)
        return
      }
      const href = e.target.closest('a')?.getAttribute('href')
      if (href?.startsWith('#')) {
        e.preventDefault()
        shadow.getElementById(href.slice(1))?.scrollIntoView({ block: 'nearest' })
      }
    },
    { signal: lifetime.signal },
  )
  shadow.addEventListener('submit', e => e.preventDefault(), { signal: lifetime.signal })

  let root: HTMLElement | null = null
  let defaults: boolean[] = []
  let previous: CardFrame | undefined
  let active = new AbortController()
  let ready = Promise.resolve()
  let pending: CardFrame | undefined
  let timer = 0
  let warnings: string[] = []
  let title = ''
  let externalLink = false

  function paint(frame: CardFrame) {
    const { source, streaming, page, override, catalog } = frame
    const same =
      !!previous &&
      previous.source === source &&
      previous.streaming === streaming &&
      previous.page === page &&
      root !== null
    if (!same) {
      active.abort()
      active = new AbortController()
      warnings = []
      externalLink = false
      media.textContent = ''
      const parsed = readCard(source, page, streaming)
      title = parsed.title
      if (author.textContent !== parsed.css) author.textContent = parsed.css
      const bindCharts = drawCharts(parsed.root, preview?.collect)
      // Before reconciliation preserves any user changes from the live stream,
      // record the folding state a newly mounted copy would have.
      if (!streaming && !preview)
        defaults = Array.from(parsed.root.querySelectorAll('details'), item => item.open)
      if (root && previous?.streaming && previous.page === page && source.startsWith(previous.source)) {
        reconcile(root, parsed.root)
      } else {
        root?.remove()
        root = parsed.root
        stage.append(root)
      }
      if (!streaming && !preview) bindCharts(root)
    }
    if (!previous || frame.personal !== previous.personal || frame.streaming !== previous.streaming) {
      personalLife.abort()
      personalLife = new AbortController()
      personalFaces.textContent = ''
      fontReady =
        frame.personal && !streaming && !preview?.offline
          ? typefaces(frame.personal.css, personalFaces, runtime.call, personalLife.signal).catch(() => {
              /* The personal style specifies fallback system faces. */
            })
          : Promise.resolve()
    }
    previous = frame
    if (!root) return
    const choice =
      override ||
      root.dataset.vcpStyle?.toLowerCase().trim() ||
      (bareChart(source) && root.querySelector('[data-folio-bars],[data-folio-trend]') ? 'auto' : '')
    const slug = choice === 'auto' ? autoStyle(root) : catalog?.presetSlug(choice) || choice
    const css = frame.personal?.css || catalog?.themeCss(slug) || ''
    if (theme.textContent !== css) theme.textContent = css
    const label = frame.personal?.label || (css ? catalog!.builtins[slug].label : '')
    cancelResize()
    width = frame.desktop && !preview ? stage.clientWidth : 0
    compact = fitDesktop(root, desktop, preview ? undefined : frame.desktop)
    const themeState = frame.personal || css ? 'ready' : !slug ? 'none' : catalog ? 'unknown' : 'unavailable'
    show = () => {
      const prior = last
      if (
        prior &&
        prior.theme === label &&
        prior.themeState === themeState &&
        prior.title === title &&
        prior.compact === compact &&
        prior.externalLink === externalLink &&
        prior.warnings.length === warnings.length &&
        warnings.every((name, i) => prior.warnings[i] === name)
      )
        return
      last = { theme: label, themeState, title, warnings: [...warnings], compact, externalLink }
      report(last)
    }
    show()
    if (same || streaming) return
    const { signal } = active
    const work: Promise<void>[] = []
    function run(name: string, promise: Promise<void>) {
      work.push(
        promise.catch(() => {
          if (!signal.aborted && !warnings.includes(name)) warnings.push(name)
        }),
      )
    }
    const colored = [...root.querySelectorAll<HTMLElement>(paletteNodes)]
    if (root.matches(paletteNodes)) colored.unshift(root)
    if (colored.length) run('预设配色', colorize(colored, signal))
    if (!preview?.offline && mentionsFace(source))
      run('本地字体', typefaces(source, media, runtime.call, signal))
    run('公式', typeset(root, media, signal))
    for (const node of root.querySelectorAll<HTMLElement>('.mermaid')) {
      if (!node.parentElement?.closest('.mermaid'))
        run(
          '图表',
          drawDiagram(node, title, signal, preview?.readOnly, preview?.offline).then(link => {
            if (link && !signal.aborted && !externalLink) {
              externalLink = true
              show()
            }
          }),
        )
    }
    ready = Promise.all(work).then(() => {
      if (signal.aborted) return
      // Palette spacing, math and custom faces can change overflow at the
      // same stage width. Re-check once after the optional resources settle.
      if (previous?.desktop === 'auto' && (colored.length || media.textContent)) fitWidth(true)
      else measure()
      if (warnings.length) show()
    })
  }

  function flush() {
    if (timer) cancelAnimationFrame(timer)
    timer = 0
    const frame = pending
    pending = undefined
    if (frame && !lifetime.signal.aborted) {
      try {
        paint(frame)
      } catch (error) {
        active.abort()
        root?.remove()
        root = null
        last = undefined
        report({
          title: '',
          theme: '',
          warnings: ['静态渲染'],
          failure: error instanceof Error ? error.message : '卡片解析失败',
        })
      }
    }
  }
  return {
    update(next) {
      pending = next
      if (next.streaming) {
        if (!timer) timer = requestAnimationFrame(flush)
      } else flush()
    },
    disclosuresChanged() {
      if (!root) return false
      const items = root.querySelectorAll('details')
      if (items.length !== defaults.length) return true
      for (let i = 0; i < items.length; i++) if (items[i].open !== defaults[i]) return true
      return false
    },
    async settle() {
      flush()
      await Promise.all([ready, fontReady])
      if (resize || delay || (previous?.desktop && stage.clientWidth !== width)) fitWidth()
    },
    destroy() {
      size.disconnect()
      cancelResize()
      target.removeAttribute('data-folio-wide')
      lifetime.abort()
      personalLife.abort()
      active.abort()
      if (timer) cancelAnimationFrame(timer)
      pending = previous = undefined
      root = null
      shadow.replaceChildren()
    },
  }
}
