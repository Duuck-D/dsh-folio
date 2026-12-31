import type { CardFrame, ReportView, Runtime, Surface } from '../core/ports.ts'
import { bareChart } from '../core/segments.ts'
import { mentionsFace } from '../core/typefaces.ts'
import { drawCharts, autoStyle, type CollectChart } from './chart.ts'
import { drawDiagram } from './diagram.ts'
import { fitDesktop } from './desktop.ts'
import { readCard } from './parse.ts'
import { reconcile } from './reconcile.ts'
import { paletteNodes, hasMath, typeset, colorize, typefaces } from './resources.ts'
import controls from './controls.css'
import paper from './paper.css'
export { describeCard, staticCard } from './parse.ts'
export { bindCard, chartSources } from './bindings.ts'

export function mount(
  target: HTMLElement,
  runtime: Runtime,
  report: ReportView,
  preview?: { readOnly: true; collect: CollectChart },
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
  let width = 0
  let resize = 0
  let compact: boolean | undefined
  let show: () => void
  function fitWidth() {
    resize = 0
    if (!preview && root && previous?.desktop && stage.clientWidth && width !== stage.clientWidth) {
      width = stage.clientWidth
      const next = fitDesktop(root, desktop, previous.desktop)
      if (next !== compact) {
        compact = next
        show()
      }
    }
    measure()
  }
  const size = new ResizeObserver(() => {
    // A horizontal scrollbar can change the enclosing Reader row's height.
    // Coalesce both overflow and width updates outside the resize delivery.
    if (!resize) resize = requestAnimationFrame(fitWidth)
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
  let previous: CardFrame | undefined
  let active = new AbortController()
  let ready = Promise.resolve()
  let pending: CardFrame | undefined
  let timer = 0
  let warnings: string[] = []
  let title = ''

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
      media.textContent = ''
      const parsed = readCard(source, page, preview?.readOnly)
      title = parsed.title
      if (author.textContent !== parsed.css) author.textContent = parsed.css
      const bindCharts = drawCharts(parsed.root, preview?.collect)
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
        frame.personal && !streaming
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
    const label = frame.personal?.label || (css ? catalog!.builtins[slug].label : slug ? '未匹配风格' : '')
    width = frame.desktop && !preview ? stage.clientWidth : 0
    compact = fitDesktop(root, desktop, preview ? undefined : frame.desktop)
    show = () => report({ theme: label, title, warnings: [...warnings], compact })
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
    if (mentionsFace(source)) run('本地字体', typefaces(source, media, runtime.call, signal))
    if (hasMath(root)) run('公式', typeset(root, media, signal))
    for (const node of root.querySelectorAll<HTMLElement>('.mermaid')) {
      if (!node.parentElement?.closest('.mermaid'))
        run('图表', drawDiagram(node, title, signal, preview?.readOnly))
    }
    ready = Promise.all(work).then(() => {
      if (signal.aborted) return
      measure()
      if (warnings.length) {
        const last = previous
        if (last && last !== frame) paint(last)
        else show()
      }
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
    async settle() {
      flush()
      await Promise.all([ready, fontReady])
      if (resize) {
        cancelAnimationFrame(resize)
        fitWidth()
      }
    },
    destroy() {
      size.disconnect()
      if (resize) cancelAnimationFrame(resize)
      resize = 0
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
