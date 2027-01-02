import { posterLayout, posterLimit } from '../collection/layout.ts'
import type { Capture } from '../core/ports.ts'
import { offlineRenderer, type Options } from './offline.ts'
import { capturePng } from './capture.ts'

type Picture = Capture & { width: number; height: number; expandable: boolean }

// Cache compressed layers only. Reordering and gap changes should neither
// reopen the underlying records nor keep a full bitmap for each card.
export async function posterCards(
  options: Options,
  expanded: boolean,
  progress: (count: number) => void,
  purpose: 'poster' | 'pdf' = 'poster',
) {
  const { items, signal } = options
  const render = offlineRenderer(options, expanded)
  if (
    items.length < 2 ||
    items.length > posterLimit ||
    new Set(items.map(item => item.id)).size !== items.length
  )
    throw Error('请选择 2 至 ' + posterLimit + ' 张不同的卡片')
  const pictures = new Map<string, Picture>()
  let bytes = 0
  for (const item of items) {
    const picture = await render(item, async ({ root, shadow, fonts, expandable, skipped }) => {
      const host = shadow.host as HTMLElement
      host.style.cssText =
        'position:fixed;left:-16000px;top:0;width:760px;max-width:none;contain:layout paint;pointer-events:none;color:#1c2c34;color-scheme:light'
      host.inert = true
      document.body.append(host)
      for (const img of root.querySelectorAll<HTMLImageElement>('img[src]')) {
        img.loading = 'eager'
        await img.decode().catch(() => {})
        signal.throwIfAborted()
      }
      const width = Math.max(root.scrollWidth, root.offsetWidth)
      const height = Math.max(root.scrollHeight, root.offsetHeight)
      if (!width || !height) throw Error('有卡片没有可显示的静态内容，请重新选择')
      if (Math.max(width, height) > 16384 || width * height > 64_000_000)
        throw Error('单张卡片过大，请重新选择')
      const capture = await capturePng(root, fonts, purpose === 'pdf').catch(() => {
        throw Error('卡片无法生成图片，请检查内容或尺寸')
      })
      return { ...capture, width, height, expandable, skipped: skipped || capture.skipped }
    })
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
