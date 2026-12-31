// A page may never wrap to the first one after an accidental extra key.
// Space activates the focused control normally, including a card's summary.
export function stagePage(key: string, page: number, length: number, onControl = false, shift = false) {
  if (!Number.isInteger(page) || !Number.isInteger(length) || page < 0 || page >= length) return
  if (key === ' ' && !onControl) return shift ? Math.max(0, page - 1) : Math.min(length - 1, page + 1)
  if (shift) return
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(key)) return Math.max(0, page - 1)
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(key)) return Math.min(length - 1, page + 1)
}

// Preserve vertical scrolling on tall cards. Require a deliberate horizontal
// movement, including on a tablet where a finger can move farther on a tap.
export function stageSwipe(dx: number, dy: number, width: number) {
  if (![dx, dy, width].every(Number.isFinite) || width <= 0) return 0
  if (Math.abs(dx) < Math.max(44, Math.min(width / 7, 104)) || Math.abs(dx) < Math.abs(dy) * 1.6) return 0
  return dx < 0 ? 1 : -1
}

// Scale an outer wrapper only. Layout, chart geometry and the exported image
// always use the unscaled card. Full width keeps tall cards scrollable.
export function stageScale(width: number, height: number, paper: number, content: number, fit: boolean) {
  if (![width, height, paper, content].every(n => Number.isFinite(n) && n > 0)) return 1
  const w = Math.min(2, width / paper)
  return fit ? Math.min(w, height / content) : w
}
