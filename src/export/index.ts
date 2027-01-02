import { download, nameFor } from '../core/tasks.ts'
import { embedFonts } from './fonts.ts'
import fontNotices from '../../licenses/FONT-NOTICES.txt'
import { capturePng, framePng } from './capture.ts'
import { escape, notices } from './notices.ts'
export { frameDocument } from './frame.ts'
export { posterCards, posterPng } from './poster.ts'

function copyState(source: HTMLElement) {
  const copy = source.cloneNode(true) as HTMLElement
  const selector = 'input,textarea,option'
  const live = source.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLOptionElement>(selector)
  copy.querySelectorAll(selector).forEach((node, i) => {
    const item = live[i]
    if (item instanceof HTMLInputElement) {
      node.setAttribute('value', ['password', 'file'].includes(item.type) ? '' : item.value)
      node.toggleAttribute('checked', item.checked)
    } else if (item instanceof HTMLTextAreaElement) node.textContent = item.value
    else node.toggleAttribute('selected', item.selected)
  })
  copy.querySelectorAll('[data-folio-inspect]').forEach(el => el.remove())
  for (const el of copy.querySelectorAll('[data-folio-linked]')) el.removeAttribute('data-folio-linked')
  copy.querySelectorAll('.vcp-mermaid-toolbar,[data-folio-reply]').forEach(el => {
    if (el.classList.contains('vcp-mermaid-toolbar')) el.remove()
    else el.removeAttribute('data-folio-reply')
  })
  return copy.outerHTML
}

function standalone(
  title: string,
  content: string,
  css: string,
  { interactive = false, licensed = false } = {},
) {
  const staticPolicy =
    "script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; font-src data:"
  return (
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="referrer" content="no-referrer">' +
    (interactive ? '' : '<meta http-equiv="Content-Security-Policy" content="' + staticPolicy + '">') +
    '<title>' +
    escape(title) +
    '</title><style>body{margin:0}' +
    css.replace(/<\/style/gi, '\\3c /style') +
    '</style></head><body><div data-folio-stage>' +
    content +
    '</div>' +
    notices(licensed ? fontNotices : undefined) +
    '</body></html>'
  )
}
// Only the renderer owns these two top-level layers. Never promote an
// author's rule from a card (or an SVG style with a matching attribute).
function styles(shadow: ShadowRoot, kind: 'png' | 'html', faces: Set<string>) {
  const sheets: string[] = []
  for (const el of shadow.children) {
    if (!(el instanceof HTMLStyleElement)) continue
    const name = el.dataset.folioLayer
    if (!name || name === 'controls') continue
    let css = el.textContent || ''
    if (name === 'media' || name === 'personal-fonts') {
      css = css.replace(/@font-face\s*\{[^}]*\}/g, rule => {
        faces.add(rule)
        return ''
      })
    } else if (kind === 'png') continue
    sheets.push(css)
  }
  return sheets.join('\n')
}

export async function save(
  host: HTMLElement,
  kind: 'png' | 'html',
  caption: string,
  signal: AbortSignal,
  beforeDownload?: () => Promise<void>,
) {
  const title = caption.trim() || '画页'
  const frame = host.querySelector('iframe')
  const shadow = host.shadowRoot
  const root = shadow?.getElementById('vcp-root')
  let skipped = false
  let file: Blob
  if (frame) {
    if (kind === 'png') {
      const output = await framePng(frame, signal)
      file = output.blob
      skipped = output.skipped
    } else {
      const copy = frame.cloneNode(false) as HTMLIFrameElement
      copy.style.cssText = 'width:100%;height:100dvh;display:block;border:none'
      file = new Blob([standalone(title, copy.outerHTML, '', { interactive: true })], {
        type: 'text/html;charset=utf-8',
      })
    }
  } else if (shadow && root) {
    const faces = new Set<string>()
    const rules = styles(shadow, kind, faces)
    const embedded = await embedFonts([...faces].join('\n'), signal)
    const css = embedded.css + '\n' + rules
    if (signal.aborted) return false
    skipped = embedded.skipped
    if (kind === 'png') {
      const output = await capturePng(root, css)
      file = output.blob
      skipped ||= output.skipped
    } else {
      file = new Blob([standalone(title, copyState(root), css, { licensed: embedded.licensed })], {
        type: 'text/html;charset=utf-8',
      })
    }
  } else throw Error('卡片尚未就绪')
  if (!host.isConnected || signal.aborted) return false
  if (beforeDownload) {
    await beforeDownload()
    if (!host.isConnected || signal.aborted) return false
  }
  download(file, nameFor(title) + '.' + kind)
  return skipped
}

// Declarative shadow roots keep identically named classes, SVG ids and
// #vcp-root selectors in the two original cards independent, without scripts.
type Panel = { host: HTMLElement; title: string }
export async function savePair(panels: Panel[], kind: 'png' | 'html', caption: string, signal: AbortSignal) {
  const title = caption.trim() || '画页'
  // One export, one set of declarations and one fetch per asset. Nothing is
  // shared across downloads, so a changed font source is always revalidated.
  const faces = new Set<string>()
  const cards = panels.map(({ host, title }) => {
    const shadow = host.shadowRoot
    const root = shadow?.getElementById('vcp-root')
    if (!shadow || !root) throw Error('原卡尚未就绪')
    return { root, title, rules: styles(shadow, kind, faces) }
  })
  const embedded = await embedFonts([...faces].join('\n'), signal)
  if (signal.aborted) return false
  let skipped = embedded.skipped
  const html: string[] = []
  const pictures: ImageBitmap[] = []
  const stacked = panels[0].host.getBoundingClientRect().top < panels[1].host.getBoundingClientRect().top - 20
  try {
    for (const { root, title, rules } of cards) {
      if (signal.aborted) return false
      if (kind === 'html') {
        const css = rules.replace(/<\/style/gi, '\\3c /style')
        html.push(
          '<article><h2>' +
            escape(title) +
            '</h2><div><template shadowrootmode="open"><style>' +
            css +
            '</style><div data-folio-stage>' +
            copyState(root) +
            '</div></template></div></article>',
        )
      } else {
        const output = await capturePng(root, embedded.css + '\n' + rules)
        if (signal.aborted) return false
        skipped ||= output.skipped
        pictures.push(await createImageBitmap(output.blob))
      }
    }
    const blob =
      kind === 'html'
        ? new Blob(
            [
              standalone(
                title,
                '<main>' + html.join('') + '</main>',
                embedded.css +
                  '\nbody{background:#f1f5f5;color:#1c2c34;font:14px/1.6 system-ui}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:16px}article{display:block;background:white;border-radius:12px;padding:16px;overflow:auto}h2{overflow-wrap:anywhere;font-size:16px;margin:0 0 16px;color:#12695f}@media(max-width:720px){main{grid-template-columns:minmax(0,1fr)}}',
                { licensed: embedded.licensed },
              ),
            ],
            { type: 'text/html;charset=utf-8' },
          )
        : await combine(pictures, panels, stacked)
    if (!signal.aborted && panels.every(p => p.host.isConnected)) download(blob, nameFor(title) + '.' + kind)
    return skipped
  } finally {
    pictures.forEach(image => image.close())
  }
}

async function combine(images: ImageBitmap[], panels: Panel[], stacked: boolean) {
  const gap = 32,
    label = 72
  const [a, b] = images
  const width = stacked ? Math.max(a.width, b.width) + 2 * gap : a.width + b.width + gap * 3
  const height = stacked
    ? a.height + b.height + 2 * label + 3 * gap
    : Math.max(a.height, b.height) + label + 2 * gap
  const scale = Math.min(1, 8192 / width, 8192 / height, Math.sqrt(16000000 / (width * height)))
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('浏览器无法合并图片')
    ctx.scale(scale, scale)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    ctx.font = '600 28px system-ui, sans-serif'
    let x = gap,
      y = gap
    for (const [i, img] of images.entries()) {
      ctx.fillStyle = i ? '#096c62' : '#53667a'
      ctx.fillText(panels[i].title, x, y + 40, img.width)
      ctx.drawImage(img, x, y + label)
      if (stacked) y += img.height + gap + label
      else x += img.width + gap
    }
    const file = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!file) throw Error('浏览器无法生成图片')
    return file
  } finally {
    canvas.width = canvas.height = 0
  }
}
