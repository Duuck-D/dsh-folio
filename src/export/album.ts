import { posterLimit } from '../collection/layout.ts'
import { plainFrame } from '../collection/snapshot.ts'
import { stillFrame } from '../collection/still.ts'
import type { ToolProps, Work } from '../collection/types.ts'
import reader from '../collection/album-reader.css'
import { escape, notices } from './notices.ts'

export const inks = [
  { name: '海湾', dark: '#153963', light: '#b3e7e2', sun: '#ffce71', hill: '#23688b' },
  { name: '林间', dark: '#174737', light: '#c5e7bb', sun: '#ffd580', hill: '#458275' },
  { name: '暮霞', dark: '#533558', light: '#f7d5c4', sun: '#fda471', hill: '#8c5579' },
]
export type Chapter = { work: Work; label: string }
export type Book = {
  title: string
  subtitle: string
  ink: (typeof inks)[number]
  cover: boolean
  contents: boolean
  numbers: boolean
  expanded: boolean
  chapters: Chapter[]
}
type Page = { type: 'cover' } | { type: 'contents' } | { type: 'chapter'; chapter: Chapter; index: number }

export function pagesFor(book: Book) {
  const pages: Page[] = []
  if (book.cover) pages.push({ type: 'cover' })
  if (book.contents) pages.push({ type: 'contents' })
  book.chapters.forEach((chapter, index) => pages.push({ type: 'chapter', chapter, index }))
  return pages
}

// The same original illustration appears on the HTML and PDF cover.
export function coastline({ dark, light, sun, hill }: Book['ink']) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320" aria-hidden="true">
    <path fill="${light}" d="M0 0h800v320H0z"/>
    <circle fill="${sun}" cx="569" cy="123" r="90"/>
    <path fill="${hill}" d="M0 120Q132 59 315 187T800 94v226H0z"/>
    <path fill="${dark}" d="M0 164Q155 108 343 228T800 139v181H0z"/>
    <path fill="none" stroke="${light}" stroke-width="3" d="M110 230h75m-50 14h117m326 27h80m-22-16h77"/>
    <path stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round" d="M283 65q21 1 28 18q10-17 29-18m40-25q13 0 20 12q7-11 20-12"/>
  </svg>`
}

type Options = Pick<ToolProps, 'engine' | 'read' | 'signal' | 'items' | 'catalog'>

// Build from freshly sanitized static artwork, never the user's running DOM.
// Keep the card's styles and repeated SVG IDs in a separate declarative root.
async function cardHtml({ read, engine, catalog, signal }: Options, work: Work, expanded: boolean) {
  const frame = await read(work)
  signal.throwIfAborted()
  const clean = plainFrame(engine, frame)
  if (expanded) {
    for (const detail of clean.root.querySelectorAll('details')) detail.open = true
    clean.frame.source = clean.root.outerHTML
  }
  const host = document.createElement('div')
  let failure = ''
  const surface = engine.mount(
    host,
    {
      call: async () => {
        throw Error('作品集只使用离线内容。')
      },
      reply: () => false,
    },
    state => {
      failure = state.failure || ''
    },
    { readOnly: true, collect: () => {} },
  )
  try {
    // As in the library, streaming mode omits optional resource loaders.
    surface.update({ ...clean.frame, catalog, streaming: true })
    await surface.settle()
    signal.throwIfAborted()
    await stillFrame(host, signal)
    signal.throwIfAborted()
    const shadow = host.shadowRoot!
    const root = shadow.getElementById('vcp-root')
    if (failure || !root) throw Error('有作品未能生成静态卡面。')
    if (root.querySelectorAll('*').length >= 12000) throw Error('单张作品过长，请减少内容后重试。')
    const sheet = [...shadow.querySelectorAll('style[data-folio-layer]:not([data-folio-layer="controls"])')]
      .map(style => style.textContent)
      .join('\n')
      .replace(/<\/style/gi, '\\3c /style')
    for (const node of root.querySelectorAll('[data-folio-inspect],.vcp-mermaid-toolbar')) node.remove()
    return (
      '<div class="card"><template shadowrootmode="open"><style>' +
      sheet +
      '</style><div data-folio-stage>' +
      root.outerHTML +
      '</div></template></div>'
    )
  } finally {
    surface.destroy()
  }
}

export async function albumCards(options: Options, expanded: boolean) {
  const { items, signal } = options
  if (items.length < 2 || items.length > posterLimit || new Set(items.map(w => w.id)).size !== items.length)
    throw Error('请选择 2 至 ' + posterLimit + ' 张不同的卡片。')
  const cards = new Map<string, Blob>()
  let bytes = 0
  for (const item of items) {
    signal.throwIfAborted()
    const blob = new Blob([await cardHtml(options, item, expanded)])
    bytes += blob.size
    if (bytes > 32 * 1024 * 1024) throw Error('作品集过大，请减少作品数量。')
    cards.set(item.id, blob)
  }
  return cards
}

// Fragment links work from file:// with scripts disabled. Only locally
// generated coordinates, never user text, are used as attributes or CSS.
export function albumHtml(book: Book, cards: Map<string, Blob>) {
  const pages = pagesFor(book)
  const toc = pages.findIndex(p => p.type === 'contents')
  const title = escape(book.title)
  const { dark, light } = book.ink
  const link = (page: number, name: string) => `<a href="#p${page + 1}">${name}</a>`
  const html: BlobPart[] = [
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="referrer" content="no-referrer">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">`,
    `<title>${title}</title><style>:root{--ink:${dark};--mist:${light}}${reader}</style></head><body><main>`,
  ]
  for (const [i, page] of pages.entries()) {
    html.push(`<section id="p${i + 1}" class="${page.type}">`)
    if (page.type === 'cover') {
      html.push(
        `<header><small>FOLIO　/　${book.chapters.length} 篇</small><h1>${title}</h1><p>${escape(book.subtitle)}</p></header>`,
        coastline(book.ink),
      )
    } else if (page.type === 'contents') {
      html.push(`<small>${title}</small><h1>目录</h1><ol>`)
      pages.forEach((p, index) => {
        if (p.type !== 'chapter') return
        const number = book.numbers ? `<b>${index + 1}</b>` : ''
        html.push('<li>' + link(index, `<span>${escape(p.chapter.label)}</span>${number}`) + '</li>')
      })
      html.push('</ol>')
    } else {
      const fragment = cards.get(page.chapter.work.id)
      if (!fragment) throw Error('请重新打开作品集。')
      html.push(`<small>${title}</small><h1>${escape(page.chapter.label)}</h1>`, fragment)
    }
    html.push(
      '<nav aria-label="翻页">',
      i ? link(i - 1, '上一页') : '',
      book.cover && i === toc ? link(0, '封面') : '',
      toc >= 0 && i > toc ? link(toc, '目录') : '',
      book.numbers ? `<span>${i + 1} / ${pages.length}</span>` : '<span></span>',
      i + 1 < pages.length ? link(i + 1, page.type === 'cover' ? '开始阅读 →' : '下一页') : link(0, '回到开头'),
      '</nav></section>',
    )
  }
  html.push('</main>', notices(), '</body></html>')
  return new Blob(html, { type: 'text/html;charset=utf-8' })
}
