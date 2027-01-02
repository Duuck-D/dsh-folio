import { plainFrame } from '../collection/snapshot.ts'
import { stillFrame } from '../collection/still.ts'
import type { ToolProps, Work } from '../collection/types.ts'
import { embedFonts } from './fonts.ts'

export type Options = Pick<ToolProps, 'engine' | 'catalog' | 'signal' | 'items' | 'read'>
type Artwork = { root: HTMLElement; shadow: ShadowRoot; expandable: boolean; fonts: string; skipped: boolean }

// A batch owns one copy of the bundled formula fonts. No personal font
// inventory is requested, even for cards saved with a custom style.
export function offlineRenderer({ read, engine, catalog, signal }: Options, expanded: boolean) {
  let math: Awaited<ReturnType<typeof embedFonts>> | undefined

  return async function render<T>(work: Work, consume: (art: Artwork) => Promise<T> | T) {
    signal.throwIfAborted()
    const frame = await read(work)
    signal.throwIfAborted()
    const clean = plainFrame(engine, frame)
    const closed = clean.root.querySelectorAll('details:not([open])')
    if (expanded && closed.length) {
      for (const el of closed) el.setAttribute('open', '')
      clean.frame.source = clean.root.outerHTML
    }
    const host = document.createElement('div')
    let failure = ''
    let skipped = false
    const surface = engine.mount(
      host,
      {
        call: async () => {
          throw Error('导出仅使用离线内容。')
        },
        reply: () => false,
      },
      report => {
        failure = report.failure || ''
        skipped ||= report.warnings.length > 0
      },
      { readOnly: true, offline: true, collect: () => {} },
    )
    // Imports cannot be cancelled. Abandon this detached surface on timeout
    // or cancellation so late results cannot reach an export or live preview.
    let timer = 0
    let abort: () => void
    const stopped = new Promise<never>((_, reject) => {
      abort = () => reject(signal.reason)
      signal.addEventListener('abort', abort, { once: true })
      timer = window.setTimeout(() => reject(Error('静态排版超时，请重试。')), 15000)
    })
    try {
      surface.update({ ...clean.frame, catalog })
      await Promise.race([surface.settle(), stopped])
      signal.throwIfAborted()
      const shadow = host.shadowRoot!
      const root = shadow.getElementById('vcp-root')
      if (failure || !root) throw Error('有作品未能生成静态卡面。')
      if (root.querySelectorAll('*').length >= 12000) throw Error('单张作品过长，请减少内容后重试。')
      // Only use the renderer's own media layer. Never lift an author rule
      // out of its shadow root or fetch an address from the stored artwork.
      const media = shadow.querySelector('style[data-folio-layer="media"]')!
      const faces = /@font-face\s*\{[^}]*\}/g
      const css = media.textContent || ''
      const declarations = css.match(faces)?.join('\n')
      if (declarations) {
        media.textContent = css.replace(faces, '')
        math ??= await embedFonts(declarations, signal)
        skipped ||= math.skipped
      }
      await Promise.race([stillFrame(host, signal), stopped])
      signal.throwIfAborted()
      const fonts = declarations && math ? math.css : ''
      return await Promise.race([
        consume({ root, shadow, expandable: !!closed.length, fonts, skipped }),
        stopped,
      ])
    } finally {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort!)
      surface.destroy()
      host.remove()
    }
  }
}
