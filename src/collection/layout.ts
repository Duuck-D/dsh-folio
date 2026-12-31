// Measurements and gap are CSS pixels. Each source PNG has its own pixel
// density, so use the measured card size, not the encoded width, for alignment.
export const posterLimit = 12
export const posterMaxGap = 64

export function movePosterCard<T>(items: T[], from: number, direction: -1 | 1) {
  const to = from + direction
  if (!Number.isInteger(from) || from < 0 || from >= items.length || to < 0 || to >= items.length) return items
  const next = items.slice()
  next[from] = items[to]
  next[to] = items[from]
  return next
}

type Size = { width: number; height: number }

export function posterLayout(cards: readonly Size[], gap: number) {
  if (cards.length < 2 || cards.length > posterLimit) throw Error('请选择 2 至 ' + posterLimit + ' 张卡片')
  if (!Number.isInteger(gap) || gap < 0 || gap > posterMaxGap) throw Error('请调整卡片间距')
  let width = 0
  let height = gap * (cards.length - 1)
  for (const card of cards) {
    if (![card.width, card.height].every(n => Number.isSafeInteger(n) && n > 0))
      throw Error('有卡片无法获取尺寸，请重新选择')
    width = Math.max(width, card.width)
    height += card.height
  }
  const scale = Math.min(2, 8192 / width, 8192 / height, Math.sqrt(16_000_000 / (width * height)))
  if (scale < 0.5) throw Error('长图尺寸过大，请减少卡片或缩小间距')
  const pixels = (n: number) => Math.floor(n * scale)
  let top = 0
  const slots = cards.map(card => {
    // Round shared edges together. Even fractional scales must not leave a
    // hairline between adjacent cards when the user chose zero spacing.
    const y = pixels(top)
    const w = pixels(card.width)
    const h = pixels(top + card.height) - y
    if (!w || !h) throw Error('有卡片缩小后无法显示，请减少卡片')
    top += card.height + gap
    return { x: Math.floor((pixels(width) - w) / 2), y, width: w, height: h }
  })
  return { width: pixels(width), height: pixels(height), scale, slots }
}
