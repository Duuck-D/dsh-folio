import type { ExportModule } from '../core/ports.ts'
import { coastline, pagesFor, type Book } from './album.ts'

type Pictures = Awaited<ReturnType<ExportModule['posterCards']>>
type Jump = { top: number; bottom: number; destination: number }
type Sheet = { jpeg: Blob; width: number; height: number; links: Jump[] }

// Each PDF page is a high-resolution raster of the static edition. This
// preserves CJK glyphs and SVG artwork without bundling or sharing local fonts.
// The only actions are page references within this document. No untrusted
// strings are interpolated into PDF objects, file paths, URIs, or streams.
function pdf(sheets: Sheet[]) {
  const chunks: BlobPart[] = []
  const offsets: number[] = [0]
  let length = 0
  function append(value: string | Blob) {
    chunks.push(value)
    // All generated syntax is ASCII. Image bytes are written unmodified.
    length += typeof value === 'string' ? value.length : value.size
  }
  function object(...values: (string | Blob)[]) {
    offsets.push(length)
    append(offsets.length - 1 + ' 0 obj\n')
    for (const value of values) append(value)
    append('\nendobj\n')
  }
  const pageRef = (i: number) => 3 + 3 * i + ' 0 R'
  append('%PDF-1.4\n')
  object('<< /Type /Catalog /Pages 2 0 R >>')
  object(`<< /Type /Pages /Count ${sheets.length} /Kids [${sheets.map((_, i) => pageRef(i)).join(' ')}] >>`)
  for (const [index, sheet] of sheets.entries()) {
    const { width, height, jpeg, links } = sheet
    const w = 595
    const h = Math.round((w * height) / width)
    const paint = `q ${w} 0 0 ${h} 0 0 cm /Artwork Do Q`
    const image = index * 3 + 4
    const annotations = links.map(({ top, bottom, destination }) => {
      const y = (n: number) => Math.round(h - (n * w) / pageWidth)
      return `<< /Type /Annot /Subtype /Link /Rect [15 ${y(bottom)} ${w - 15} ${y(top)}] /Border [0 0 0] /Dest [${pageRef(destination)} /Fit] >>`
    })
    object(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}]`,
      ` /Resources << /XObject << /Artwork ${image} 0 R >> >> /Contents ${image + 1} 0 R /Annots [${annotations.join(' ')}] >>`,
    )
    object(
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB`,
      ` /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`,
      jpeg,
      '\nendstream',
    )
    object(`<< /Length ${paint.length} >>\nstream\n${paint}\nendstream`)
  }
  const xref = length
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`)
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10, '0') + ' 00000 n \n')
  append(`trailer\n<< /Root 1 0 R /Size ${offsets.length} >>\nstartxref\n${xref}\n%%EOF\n`)
  return new Blob(chunks, { type: 'application/pdf' })
}

const pageWidth = 840
const paperHeight = 1188
const family = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'

// Use real font measurements to wrap both Chinese and Latin titles. Long
// headings fit within the fixed number of lines reserved by the layout.
function heading(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  width: number,
  size: number,
  limit: number,
  serif = false,
) {
  const glyphs =
    typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter('zh').segment(value), part => part.segment)
      : Array.from(value)
  let rows: string[]
  do {
    ctx.font = '650 ' + size + 'px ' + (serif ? 'Charter, "Songti SC", SimSun, serif' : family)
    rows = ['']
    for (const glyph of glyphs) {
      const row = rows.length - 1
      if (rows[row] && ctx.measureText(rows[row] + glyph).width > width) rows.push(glyph)
      else rows[row] += glyph
    }
    if (rows.length <= limit || size <= 10) break
    size -= 1
  } while (true)
  rows.forEach((text, i) => ctx.fillText(text, x, y + i * size * 1.35, width))
  return y + rows.length * size * 1.35
}

export async function albumPdf(book: Book, pictures: Pictures, signal: AbortSignal) {
  const pages = pagesFor(book)
  const toc = pages.findIndex(p => p.type === 'contents')
  const sheets: Sheet[] = []
  const { dark, light } = book.ink
  const surface = document.createElement('canvas')
  let bytes = 0
  try {
    for (const [i, page] of pages.entries()) {
      signal.throwIfAborted()
      const picture = page.type === 'chapter' ? pictures.get(page.chapter.work.id) : undefined
      if (page.type === 'chapter' && !picture) throw Error('作品图像缺失，请重新打开作品集。')
      const cardHeight = picture ? (760 * picture.height) / picture.width : 0
      // Extend a long page instead of cutting text in half or shrinking
      // everything to an unreadable thumbnail in a single A4 rectangle.
      const height = Math.max(paperHeight, Math.ceil(200 + cardHeight))
      if (height > 17000) throw Error('有作品过长，请改用离线 HTML。')
      // A narrow, long chapter can retain a readable raster without breaking
      // page numbering. Bound both the long edge and total pixel count.
      const scale = Math.min(2, 16384 / height, Math.sqrt(16_000_000 / (pageWidth * height)))
      function prepare(density: number) {
        surface.width = Math.floor(pageWidth * density)
        surface.height = Math.floor(height * density)
        const ctx = surface.getContext('2d', { alpha: false })
        if (!ctx) throw Error('浏览器无法生成 PDF 页面。')
        if (surface.height > 8192) {
          // Some engines report a context for an unsupported canvas size.
          ctx.fillStyle = '#fff'
          ctx.fillRect(0, surface.height - 1, 1, 1)
          if (ctx.getImageData(0, surface.height - 1, 1, 1).data[0] !== 255) throw Error('页面超出绘图范围。')
        }
        return ctx
      }
      let ctx: CanvasRenderingContext2D
      try {
        ctx = prepare(scale)
      } catch (error) {
        if (height * scale <= 8192) throw error
        ctx = prepare(8192 / height)
      }
      const links: Jump[] = []
      ctx.scale(surface.width / pageWidth, surface.height / height)
      ctx.textBaseline = 'top'
      const front = page.type === 'cover'
      ctx.fillStyle = front ? light : '#fff'
      ctx.fillRect(0, 0, pageWidth, height)
      ctx.fillStyle = dark
      if (front) {
        ctx.font = '600 20px ' + family
        ctx.fillText('FOLIO　/　' + book.chapters.length + ' 篇', 74, 100)
        const end = heading(ctx, book.title, 74, 288, 692, 66, 4, true)
        heading(ctx, book.subtitle, 74, end + 28, 692, 25, 3)
        const art = new Image()
        art.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(coastline(book.ink))
        await art.decode()
        signal.throwIfAborted()
        ctx.drawImage(art, 0, height - 416, pageWidth, 336)
        ctx.fillRect(0, height - 81, pageWidth, 82)
        ctx.fillStyle = '#fff'
        ctx.font = '600 18px ' + family
        ctx.fillText('开始阅读 →', 40, height - 44)
        links.push({ top: 0, bottom: height, destination: 1 })
      } else {
        ctx.font = '500 16px ' + family
        ctx.fillText(book.title, 40, 30, 760)
        if (page.type === 'contents') {
          heading(ctx, '目录', 40, 80, 760, 42, 1)
          pages.forEach((item, j) => {
            if (item.type !== 'chapter') return
            const top = 158 + item.index * 78
            ctx.fillStyle = '#dfe7ea'
            ctx.fillRect(40, top, 760, 1)
            ctx.fillStyle = dark
            heading(ctx, item.chapter.label, 40, top + 13, 680, 20, 2)
            if (book.numbers) {
              ctx.textAlign = 'right'
              ctx.font = '600 19px ' + family
              ctx.fillText(String(j + 1), 800, top + 13)
              ctx.textAlign = 'left'
            }
            links.push({ top, bottom: top + 78, destination: j })
          })
        } else if (page.type === 'chapter' && picture) {
          heading(ctx, page.chapter.label, 40, 64, 760, 24, 2)
          const image = await createImageBitmap(picture.blob)
          try {
            signal.throwIfAborted()
            ctx.imageSmoothingQuality = 'high'
            ctx.drawImage(image, 40, 138, 760, cardHeight)
          } finally {
            image.close()
          }
          if (toc >= 0) {
            ctx.font = '600 16px ' + family
            ctx.fillText('返回目录', 40, height - 44)
            links.push({ top: height - 60, bottom: height, destination: toc })
          }
        }
      }
      if (book.numbers) {
        ctx.font = '550 16px ' + family
        ctx.textAlign = 'right'
        ctx.fillText(i + 1 + ' / ' + pages.length, 800, height - 44)
      }
      const jpeg = await new Promise<Blob | null>(resolve => surface.toBlob(resolve, 'image/jpeg', 0.96))
      signal.throwIfAborted()
      if (!jpeg || jpeg.type !== 'image/jpeg') throw Error('无法编码 PDF 页面，请改用离线 HTML。')
      bytes += jpeg.size
      if (bytes > 64 * 1024 * 1024) throw Error('PDF 文件过大，请减少作品数量。')
      sheets.push({ width: surface.width, height: surface.height, jpeg, links })
    }
    return pdf(sheets)
  } finally {
    surface.width = surface.height = 0
  }
}
