// Better Display publishes the measured sticky lanes on the Reader and on
// each turn. A wrapped summary can be taller than the entire usual jump gap.
export function readerInset(node: Element) {
  if (!node.closest('[data-dsh-better-display]')) return 0
  const css = getComputedStyle(node)
  const lane = (name: string) =>
    Math.max(0, parseFloat(css.getPropertyValue('--reader-' + name + '-height')) || 0)
  return lane('toolbar') + lane('status') + lane('summary')
}

type Rows = Map<HTMLElement, number>
const answers = new WeakMap<Element, ReturnType<typeof observeRows>>()
const readers = new WeakMap<HTMLElement, IntersectionObserver>()
const visible = new WeakSet<Element>()

// Match the Reader's anchor line. Intersection records describe the previous
// frame during resize delivery, even if a large collapse just hid the answer.
function observeAnswers(port: HTMLElement) {
  let observer = readers.get(port)
  if (!observer) {
    observer = new IntersectionObserver(
      entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target)
          else visible.delete(target)
        }
      },
      { root: port, rootMargin: '-8px 0px 0px' },
    )
    readers.set(port, observer)
  }
  return observer
}

// The Reader compensates for movement of whole answers. Within one long
// answer, replacing several placeholders can move the text under the finger
// without moving the answer at all. Account only for our own rows above it.
function measure(port: HTMLElement, body: Element, rows: Rows, entries: ResizeObserverEntry[]) {
  const changes: { bottom: number; delta: number }[] = []
  let total = 0
  for (const entry of entries) {
    const row = entry.target as HTMLElement
    const previous = rows.get(row)
    const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height
    if (previous === undefined || height === previous) continue
    rows.set(row, height)
    if (!height || !previous) continue
    const delta = height - previous
    changes.push({ bottom: row.getBoundingClientRect().bottom, delta })
    total += delta
  }
  if (!changes.length || !body.isConnected || port.scrollTop <= 0) return
  // Never detach the Reader's own bottom follow, or double a native anchor.
  const remaining = port.scrollHeight - port.clientHeight - port.scrollTop
  if (remaining <= 1 || remaining - total < 25 || getComputedStyle(port).overflowAnchor === 'auto') return
  const selection = document.getSelection()
  if (selection && !selection.isCollapsed && port.contains(selection.anchorNode)) return
  const top = port.getBoundingClientRect().top + port.clientTop
  const rect = body.getBoundingClientRect()
  const line = top + readerInset(body)
  if (rect.top > line || rect.bottom - total <= top + 8) return
  // The Reader may already have scrolled by the full change of a previous
  // answer. Don't infer that a shrinking, still offscreen answer was visible.
  if (rect.bottom <= top + 8 && !visible.has(body)) return

  // ResizeObserver delivers the *new* boxes, in observation order. Undo all
  // earlier deltas before testing the old bottom against the reading line.
  let offset = 0
  for (const change of changes.sort((a, b) => a.bottom - b.bottom)) {
    if (change.bottom - offset - change.delta > line + 1) break
    offset += change.delta
  }
  if (Math.abs(offset) >= 0.5) port.scrollTop += offset
}

function observeRows(port: HTMLElement, body: Element) {
  const rows: Rows = new Map()
  const pending = new Map<Element, ResizeObserverEntry>()
  let width = port.clientWidth
  let frame = 0
  function update(entries: ResizeObserverEntry[]) {
    measure(port, body, rows, entries)
    // Finish all layout reads before writing a batch of saved heights.
    for (const { target } of entries) {
      const row = target as HTMLElement
      const height = rows.get(row)
      if (height) row.style.setProperty('--fo-row-height', height + 'px')
    }
  }
  function flush() {
    frame = 0
    update([...pending.values()])
    pending.clear()
  }
  const resize = new ResizeObserver(entries => {
    const next = port.clientWidth
    const changed = width !== next
    width = next
    // The old sidebar can briefly leave a column too narrow even for one
    // toolbar line. Only coalesce that transition. On ordinary rotations
    // the next card must stay in place before the browser paints.
    if (!frame && (!changed || entries.every(entry => entry.contentRect.width >= 256))) return update(entries)
    for (const entry of entries) pending.set(entry.target, entry)
    if (!changed) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(flush)
    })
  })
  observeAnswers(port).observe(body)
  return (row: HTMLElement) => {
    rows.set(row, 0)
    resize.observe(row)
    return () => {
      resize.unobserve(row)
      pending.delete(row)
      rows.delete(row)
      row.style.removeProperty('--fo-row-height')
      if (rows.size) return
      cancelAnimationFrame(frame)
      resize.disconnect()
      readers.get(port)?.unobserve(body)
      visible.delete(body)
      answers.delete(body)
    }
  }
}

export function watchReaderRow(row: HTMLElement, port: HTMLElement | null) {
  const body = row.closest('[data-reader-body]')
  if (!port || !body?.closest('[data-dsh-better-display]')) return
  let watch = answers.get(body)
  if (!watch) {
    watch = observeRows(port, body)
    answers.set(body, watch)
  }
  return watch(row)
}

// A short source panel at the end of a long answer can clamp the transcript
// to the bottom and re-enable Reader follow. Fill only the missing space.
export function sourceFloor(shell: HTMLElement | null) {
  if (!shell?.closest('[data-dsh-better-display] [data-reader-body]')) return 0
  const port = shell.closest('[data-conversation-scroll]')
  // In fullscreen the preview may be zoomed and no longer occupies the
  // transcript. Reserve space against the inline row on exit instead.
  const preview = shell.classList.contains('vcp-full')
    ? shell.closest('.vcp-row')
    : shell.querySelector('.vcp-rendered')
  if (!port || !preview) return 0
  const remaining = port.scrollHeight - port.clientHeight - port.scrollTop
  return Math.max(0, preview.getBoundingClientRect().height - Math.max(0, remaining - 32))
}

// WebKit can flush layout between removing the source/popover and showing
// the preview. Keep its last position through that one DOM transition.
export function holdReaderRow(shell: HTMLElement | null) {
  const row = shell?.closest<HTMLElement>('.vcp-row')
  if (!row?.style.getPropertyValue('--fo-row-height')) return
  row.style.minHeight = row.getBoundingClientRect().height + 'px'
  // Commit the floor before the browser flushes the outgoing surface.
  void row.offsetHeight
  requestAnimationFrame(() => row.style.removeProperty('min-height'))
}

// Viewing a comparison's source can materialize many earlier cards. A saved
// pixel offset alone then points to a different part of the answer on return.
export function rememberPosition(port: Element, anchor: HTMLElement) {
  const saved = port.scrollTop
  const reader = anchor.closest('[data-dsh-better-display]')
  if (reader && saved > 0) {
    if (port.scrollHeight - port.clientHeight - saved <= 1)
      return () => {
        port.scrollTop = port.scrollHeight
      }
    const box = port.getBoundingClientRect()
    let marker: Element | undefined
    let edge: 'top' | 'bottom' = 'bottom'
    for (const row of reader.querySelectorAll('[data-reader-body] .vcp-row')) {
      const rect = row.getBoundingClientRect()
      if (rect.top >= box.bottom) break
      if (!rect.height) continue
      // An entire screen can be prose. Its offset follows the bottom of
      // the preceding card, even when that card itself changes height.
      marker = row
      if (rect.bottom <= box.top || rect.bottom <= box.top + readerInset(row)) continue
      edge = 'top'
      break
    }
    if (marker) {
      const row = marker
      const distance = row.getBoundingClientRect()[edge] - box.top
      return () => {
        if (reader.contains(row) && port.contains(reader) && row.getClientRects().length)
          port.scrollTop += row.getBoundingClientRect()[edge] - port.getBoundingClientRect().top - distance
        else port.scrollTop = saved
      }
    }
  }
  return () => {
    port.scrollTop = saved
  }
}
