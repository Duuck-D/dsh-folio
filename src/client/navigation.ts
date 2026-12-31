import { portOf, type Candidate, type CardRegistry, type Scope } from './registry.ts'
import { readerInset, rememberPosition } from './reader-layout.ts'

export const directoryKind = __FOLIO_ID__ + '-cards'
export interface Sidebar {
  mounted?: { getSnapshot: () => string | undefined; subscribe?: (fn: () => void) => () => void }
  openTabs?: { getSnapshot: () => readonly { sessionId: string; kind: string; tabId: string }[] }
  openTab: (kind: string) => void
  focus?: (tab: string) => void
  active?: () => { kind: string; id: string } | undefined
  isFullscreen?: () => boolean
  isExpanded?: () => boolean
  toggleExpanded?: () => void
}

export function floatingPrompt(label: string) {
  const bar = document.createElement('div')
  bar.className = 'vcp-compare-hint'
  const text = document.createElement('span')
  text.setAttribute('role', 'status')
  text.textContent = label
  function action(title: string, click: () => void) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = title
    b.onclick = click
    bar.append(b)
    return b
  }
  bar.append(text)
  const composer = document.querySelector('[data-composer-card]')
  const place = () => {
    const box = composer?.getBoundingClientRect()
    if (!box?.width) return
    bar.style.left = box.left + box.width / 2 + 'px'
    bar.style.maxWidth = Math.min(560, box.width) + 'px'
    bar.style.bottom = Math.max(12, Math.min(innerHeight * 0.66, innerHeight - box.top + 10)) + 'px'
  }
  const resize = new ResizeObserver(place)
  if (composer) resize.observe(composer)
  window.addEventListener('resize', place)
  document.body.append(bar)
  place()
  return {
    bar,
    text,
    action,
    remove() {
      resize.disconnect()
      window.removeEventListener('resize', place)
      bar.remove()
    },
  }
}

// Sidebar commands act on the host's *current* session. Never open a tab in a
// different conversation on behalf of a delayed action on a previous one.
export class Navigation {
  right?: Sidebar
  private fallback?: Scope
  private reading?: { scope: Scope; stop: () => void; end?: () => void; resume?: () => void; sheet: boolean }
  private readonly floating = new Set<{ scope: Scope; id: string }>()
  private active?: symbol
  constructor(private registry: CardRegistry) {}
  trackFloat(scope: Scope, id: string) {
    // DSH can keep several sessions alive with the same local tab id.
    const tab = { scope, id }
    this.floating.add(tab)
    return () => {
      this.floating.delete(tab)
    }
  }
  get sheet() {
    return this.fallback
  }
  get sheetVisible() {
    return !this.reading?.sheet
  }
  get current() {
    return this.active
  }
  get paused() {
    return !!this.reading?.end
  }
  isCurrent(scope: Scope) {
    return typeof scope !== 'string' || !this.right?.mounted || this.right.mounted.getSnapshot() === scope
  }
  open = (scope: Scope) => {
    if (!this.isCurrent(scope)) return
    if (!this.paused) this.finish()
    const host = this.right
    if (host && typeof scope === 'string') {
      try {
        const tab = host.openTabs?.getSnapshot().find(t => t.sessionId === scope && t.kind === directoryKind)
        if (tab && host.focus) {
          host.focus(tab.tabId)
          const floating = [...this.floating].some(t => t.scope === scope && t.id === tab.tabId)
          if (!floating && host.isExpanded?.() === false) host.toggleExpanded?.()
        } else host.openTab(directoryKind)
        return
      } catch {
        /* An inactive sidebar may not have a mounted pane yet. */
      }
    }
    this.fallback = scope
    this.registry.notify()
  }
  hideSheet = () => {
    if (this.fallback !== undefined) {
      this.fallback = undefined
      this.registry.notify()
    }
  }
  finish(end = true) {
    const previous = this.reading
    this.reading = undefined
    previous?.stop()
    if (end && previous?.sheet) this.hideSheet()
    if (this.active) {
      this.active = undefined
      this.registry.notify()
    }
    if (end) previous?.end?.()
  }
  detach(card: Candidate) {
    if (this.active === card.id && !this.paused) this.finish()
  }
  reset(scope?: Scope) {
    if (!scope || this.reading?.scope === scope) this.finish()
    if (!scope || this.fallback === scope) this.hideSheet()
  }

  read(card: Candidate, pause?: () => () => void, end?: () => void) {
    const entry = this.registry.find(card)
    const scope = card.scope
    if (!entry || !entry.anchor.isConnected || !scope || !this.isCurrent(scope)) return false
    // Follow any number of directory links without replacing the suspended
    // comparison or the scroll position from which the first jump started.
    const continuing = !pause && this.reading?.scope === scope ? this.reading.resume : undefined
    const cancel = continuing ? this.reading?.end : end
    this.finish(!continuing)
    const { anchor } = entry
    const body = anchor.closest('[data-dsh-better-display] [data-reader-body]')
    const scroll = portOf(anchor) || document.scrollingElement
    const returnTo = pause && scroll ? rememberPosition(scroll, anchor) : undefined
    const focus = document.activeElement
    const keyboard = focus?.matches(':focus-visible')
    const host = this.right
    const sheet = !continuing && this.sheet === scope
    const cover = host?.isFullscreen?.() && host.active?.()?.kind === directoryKind
    const restore = pause?.()
    const resume = restore
      ? () => {
          returnTo?.()
          restore()
        }
      : continuing
    if (!sheet) this.hideSheet()
    if (cover) host?.toggleExpanded?.()
    this.active = card.id
    const life = new AbortController()
    const { signal } = life
    let frame = 0
    let timer = 0
    const back = () => {
      this.finish(false)
      if (!this.isCurrent(scope)) return
      if (cover && this.right === host && !host?.isExpanded?.() && host?.active?.()?.kind === directoryKind)
        host?.toggleExpanded?.()
      if (resume) {
        // Otherwise WebKit remembers the focused source as the dialog's
        // opener and scrolls straight back to it when comparison closes.
        if (document.activeElement === anchor) anchor.blur()
        resume()
      } else if (focus instanceof HTMLElement && focus.isConnected) focus.focus({ preventScroll: true })
    }
    const prompt = resume || cover || sheet ? floatingPrompt(card.title || '查看原文') : undefined
    if (prompt) {
      prompt.bar.classList.add('vcp-return')
      if (body) prompt.bar.dataset.folioReader = ''
      prompt.action(resume ? '返回对比' : '返回目录', back)
      prompt.action(resume ? '结束对比' : '关闭', () => this.finish()).className = 'vcp-quiet'
      document.addEventListener(
        'keydown',
        e => {
          if (e.key !== 'Escape' || e.defaultPrevented) return
          e.preventDefault()
          e.stopPropagation()
          back()
        },
        { capture: true, signal },
      )
    }

    // Scroll just the transcript. A tall card may begin life as an 88px
    // placeholder. Re-align after it is rebuilt or the fullscreen pane folds.
    const place = () => {
      if (!anchor.isConnected || signal.aborted || !scroll) return
      const top = scroll === document.scrollingElement ? 0 : scroll.getBoundingClientRect().top
      const gap = Math.max(Math.min(84, scroll.clientHeight * 0.15), readerInset(anchor) + 8)
      const delta = anchor.getBoundingClientRect().top - top - gap
      if (Math.abs(delta) > 1) scroll.scrollTop += delta
    }
    const resize = new ResizeObserver(place)
    const scrolling = new AbortController()
    const release = () => {
      scrolling.abort()
      cancelAnimationFrame(frame)
      resize.disconnect()
      clearTimeout(timer)
    }
    this.reading = {
      scope,
      end: cancel,
      resume,
      sheet,
      stop: () => {
        life.abort()
        release()
        prompt?.remove()
        delete anchor.dataset.folioOrigin
      },
    }
    this.registry.notify()
    anchor.dataset.folioOrigin = 'true'
    frame = requestAnimationFrame(() => {
      place()
      if (keyboard) anchor.focus({ preventScroll: true })
      resize.observe(anchor)
      if (body) resize.observe(body)
      if (scroll) resize.observe(scroll)
      timer = window.setTimeout(() => {
        release()
        place()
      }, 650)
    })
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      document.addEventListener(type, release, { capture: true, passive: true, signal: scrolling.signal })
    }
    return true
  }
}
