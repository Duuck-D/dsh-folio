import { posterLayout, posterLimit } from '../collection/layout.ts'
import { stillFrame } from '../collection/still.ts'
import { plainFrame } from '../collection/snapshot.ts'
import type { ToolProps } from '../collection/types.ts'
import type { Capture, CardFrame } from '../core/ports.ts'
import { capturePng } from './capture.ts'

type Options = Pick<ToolProps, 'engine' | 'catalog' | 'signal' | 'items' | 'read'>
type Picture = Capture & { width: number; height: number; expandable: boolean }

async function snapshot(frame: CardFrame, { engine, catalog, signal }: Options, expanded: boolean) {
  // Keep the same static subset as a collection thumbnail. Never attach the
  // source directly, even when it arrived from a saved, read-only card.
  const clean = plainFrame(engine, frame)
  const closed = clean.root.querySelectorAll('details:not([open])')
  if (expanded && closed.length) {
    for (const el of closed) el.setAttribute('open', '')
    clean.frame.source = clean.root.outerHTML
  }
  const host = document.createElement('div')
  host.style.cssText =
    'position:fixed;left:-16000px;top:0;width:760px;max-width:none;contain:layout paint;pointer-events:none;color:#1c2c34;color-scheme:light'
  host.inert = true
  let failure = ''
  const surface = engine.mount(
    host,
    {
      call: async () => {
        throw Error('长图仅使用离线内容')
      },
      reply: () => false,
    },
    report => {
      failure = report.failure || ''
    },
    { readOnly: true, collect: () => {} },
  )
  function remove() {
    surface.destroy()
    host.remove()
  }
  document.body.append(host)
  signal.addEventListener('abort', remove, { once: true })
  try {
    // Flushing a streaming frame builds the native charts synchronously but
    // skips the optional diagram, font, palette and formula loaders.
    surface.update({ ...clean.frame, catalog, streaming: true })
    await surface.settle()
    signal.throwIfAborted()
    const root = host.shadowRoot!.getElementById('vcp-root')
    if (failure || !root) throw Error('卡片无法生成长图，请重新选择')
    await stillFrame(host, signal)
    for (const img of root.querySelectorAll<HTMLImageElement>('img[src]')) {
      img.loading = 'eager'
      await img.decode().catch(() => {})
      signal.throwIfAborted()
    }
    const width = Math.max(root.scrollWidth, root.offsetWidth)
    const height = Math.max(root.scrollHeight, root.offsetHeight)
    if (!width || !height) throw Error('有卡片没有可显示的静态内容，请重新选择')
    if (
      Math.max(width, height) > 16384 ||
      width * height > 64_000_000 ||
      root.querySelectorAll('*').length >= 12000
    )
      throw Error('单张卡片过大，请重新选择')
    const capture = await capturePng(root, '').catch(() => {
      throw Error('卡片无法生成图片，请检查内容或尺寸')
    })
    signal.throwIfAborted()
    return { ...capture, width, height, expandable: !!closed.length }
  } finally {
    signal.removeEventListener('abort', remove)
    if (!signal.aborted) remove()
  }
}

// Cache compressed layers only. Reordering and gap changes should neither
// reopen the underlying records nor keep a full bitmap for each card.
export async function posterCards(options: Options, expanded: boolean, progress: (count: number) => void) {
  const { items, read, signal } = options
  if (
    items.length < 2 ||
    items.length > posterLimit ||
    new Set(items.map(item => item.id)).size !== items.length
  )
    throw Error('请选择 2 至 ' + posterLimit + ' 张不同的卡片')
  const pictures = new Map<string, Picture>()
  let bytes = 0
  for (const item of items) {
    signal.throwIfAborted()
    const frame = await read(item)
    signal.throwIfAborted()
    const picture = await snapshot(frame, options, expanded)
    signal.throwIfAborted()
    bytes += picture.blob.size
    if (bytes > 32 * 1024 * 1024) throw Error('图片占用空间过大，请减少卡片')
    pictures.set(item.id, picture)
    progress(pictures.size)
  }
  return pictures
}

export async function posterPng(pictures: Picture[], gap: number, signal: AbortSignal) {
  signal.throwIfAborted()
  const { width, height, slots, scale } = posterLayout(pictures, gap)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  try {
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw Error('浏览器无法合并图片')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    ctx.imageSmoothingQuality = 'high'
    for (const [i, slot] of slots.entries()) {
      const bitmap = await createImageBitmap(pictures[i].blob)
      try {
        signal.throwIfAborted()
        ctx.drawImage(bitmap, slot.x, slot.y, slot.width, slot.height)
      } finally {
        bitmap.close()
      }
    }
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    signal.throwIfAborted()
    if (!blob) throw Error('浏览器无法生成图片，请减少卡片')
    return { blob, width, height, scaled: scale < 2, skipped: pictures.some(p => p.skipped) }
  } finally {
    canvas.width = canvas.height = 0
  }
}
