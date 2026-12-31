import { Desk } from './desk.ts'
import { Library } from './library.ts'
import { editionTitle, type ReuseRequest } from '../core/reuse.ts'
import type { Call } from '../core/model.ts'
import { comparing, exporting, rendering, themes } from './assets.ts'

import { CardRegistry, type Candidate, type Scope } from './registry.ts'
import { Navigation, floatingPrompt } from './navigation.ts'
export type { Candidate } from './registry.ts'

function hint(cancel: () => void, open: () => void) {
  const prompt = floatingPrompt('')
  const dismiss = prompt.action('取消对比', cancel)
  dismiss.className = 'vcp-quiet'
  const find = prompt.action('找可比卡', open)
  find.className = 'vcp-find'
  const key = (e: KeyboardEvent) => {
    if (
      e.key === 'Escape' &&
      !e.defaultPrevented &&
      !document.querySelector('dialog.vcp-directory-sheet[open]')
    )
      cancel()
  }
  document.addEventListener('keydown', key)
  return {
    label: prompt.text,
    find,
    remove() {
      document.removeEventListener('keydown', key)
      prompt.remove()
    },
  }
}

// A conversation can outlive many Paper instances. Register lightweight source
// references above InView. The two snapshots never own a surface or a DOM node.
export class Selection {
  readonly registry = new CardRegistry(scope => this.library.saved(scope))
  readonly navigation = new Navigation(this.registry)
  private readonly listeners = new Set<() => void>()
  private pending?: Candidate
  private life?: AbortController
  private prompt?: ReturnType<typeof hint>
  private opening = false
  private active?: Scope

  readonly library: Library
  readonly desk = new Desk()

  constructor(
    private call: Call,
    onLibraryChange?: () => void,
  ) {
    this.library = new Library(
      call,
      () => this.registry.notify(),
      () => {
        this.closeViews()
        onLibraryChange?.()
      },
      card => this.registry.unambiguous(card),
    )
  }

  private available(card: Candidate) {
    return card.edition
      ? !!card.scope && this.library.saved(card.scope).some(item => item.id === card.id)
      : !!this.registry.find(card)
  }

  isBot(scope: Scope) {
    return this.library.isBot(scope)
  }

  setBot(scope: Scope, bot: boolean) {
    if (!bot) return
    const release = this.library.markBot(scope)
    if (this.desk.get()?.scope === scope) this.desk.close()
    if (this.pending?.scope === scope) this.clear()
    this.navigation.reset(scope)
    return release
  }

  openReuse(request: ReuseRequest) {
    const { scope, card } = request
    if (this.isBot(scope)) return
    if (!this.navigation.isCurrent(scope) || (card && (card.scope !== scope || !this.available(card)))) return
    if (this.pending) this.clear()
    this.navigation.finish()
    // CardRow keeps the message identity while its recyclable surface updates
    // the frame. Hold the exact theme used by this preview until the user saves.
    this.desk.open(card ? { ...request, card: { ...card, frame: { ...card.frame } } } : request)
  }

  private closeViews() {
    this.desk.close()
    this.clear()
    this.navigation.reset()
  }

  resetAccess() {
    this.closeViews()
    this.library.reset()
  }

  rootIssue(card: Candidate) {
    return this.library.rootIssue(card)
  }

  private title(card: Candidate, name = card.title) {
    return editionTitle(name, this.rootIssue(card), card.edition?.branch)
  }

  previous(card: Candidate) {
    if (!card.scope || !card.edition || !this.available(card)) return
    const { parent } = card.edition
    return parent
      ? this.library.saved(card.scope).find(c => c.edition?.id === parent)
      : this.registry.source(card)
  }

  trace(card: Candidate, pause?: () => () => void) {
    if (!this.available(card)) return false
    const source = card.edition ? this.registry.source(card) : card
    return !!source && this.navigation.read(source, pause, pause ? this.clear : undefined)
  }

  pair(first: Candidate, second: Candidate) {
    if (
      first.id === second.id ||
      first.scope !== second.scope ||
      !this.available(first) ||
      !this.available(second)
    )
      return
    this.clear()
    void this.choose(first)
    void this.choose(second)
  }

  register(card: Candidate, sessionId: string | undefined, el: HTMLElement) {
    const release = this.registry.register(card, sessionId, el)
    return () => {
      this.navigation.detach(card)
      if (!release()) return
      const scope = card.scope!
      // Saved editions remain available even when no message is mounted.
      if (!this.library.saved(scope).length) {
        this.navigation.reset(scope)
        if (this.pending?.scope === scope) this.clear()
      }
    }
  }

  switchSession(scope?: Scope) {
    if (scope && scope === this.active) return
    this.active = scope
    if (this.desk.get()?.scope !== scope) this.desk.close()
    this.library.reset()
    if (this.pending && this.pending.scope !== scope) this.clear()
    this.navigation.reset()
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  get = () => this.pending

  clear = () => {
    if (this.opening) this.navigation.finish(false)
    this.life?.abort()
    this.prompt?.remove()
    this.prompt = this.life = this.pending = undefined
    this.opening = false
    for (const notify of this.listeners) notify()
  }

  private hint(text: string) {
    this.prompt ??= hint(this.clear, () => {
      if (this.pending?.scope) this.navigation.open(this.pending.scope)
    })
    this.prompt.find.hidden = this.opening
    this.prompt.label.textContent = text
  }

  // Directory exports are fresh, read-only snapshots. This also works for an
  // unmounted card or a trusted interactive document without starting it.
  async save(card: Candidate, kind: 'html' | 'png', title: string, signal: AbortSignal) {
    const [api, engine, catalog] = await Promise.all([
      exporting(),
      rendering(),
      themes().catch(() => undefined),
    ])
    if (signal.aborted || !this.available(card)) return
    const host = document.createElement('div')
    host.style.cssText =
      'position:fixed;left:-16000px;top:0;width:760px;pointer-events:none;contain:layout paint'
    host.inert = true
    const surface = engine.mount(host, { call: this.call, reply: () => false }, () => {}, {
      readOnly: true,
      collect: () => {},
    })
    const remove = () => {
      surface.destroy()
      host.remove()
    }
    document.body.append(host)
    signal.addEventListener('abort', remove, { once: true })
    try {
      surface.update({ ...card.frame, streaming: false, catalog: card.frame.catalog || catalog })
      await surface.settle()
      if (signal.aborted || !this.available(card)) return
      return await api.save(host, kind, this.title(card, title), signal)
    } finally {
      signal.removeEventListener('abort', remove)
      if (!signal.aborted) remove()
    }
  }

  async choose(card: Candidate, name = card.title) {
    const scope = card.scope
    if (
      !scope ||
      !this.available(card) ||
      (this.opening && !this.navigation.paused) ||
      !this.navigation.isCurrent(scope)
    )
      return
    this.navigation.finish()
    name = this.title(card, name)
    if (this.pending?.id === card.id) return this.clear()
    if (this.pending && this.pending.scope !== card.scope) this.clear()
    if (!this.pending) {
      this.life = new AbortController()
      this.pending = { ...card, title: name }
      const title = name.length > 24 ? name.slice(0, 24) + '…' : name
      this.hint('基准 · ' + (title || '已选卡片'))
      for (const notify of this.listeners) notify()
      return
    }
    const { signal } = this.life!
    this.navigation.hideSheet()
    const first = this.pending
    const second = { ...card, title: name }
    this.opening = true
    this.hint('正在准备卡片对比…')
    try {
      const [api, engine, catalog] = await Promise.all([
        comparing(),
        rendering(),
        themes().catch(() => undefined),
      ])
      if (signal.aborted) return
      const choices = [
        ...this.registry.entries(scope).map(({ card }) => ({ ...card, title: this.title(card) })),
        ...this.library.saved(scope).map(card => ({ ...card, title: this.title(card) })),
      ]
      this.prompt?.remove()
      this.prompt = undefined
      api.open({
        first,
        second,
        choices,
        engine,
        catalog,
        exporting,
        signal,
        close: this.clear,
        trace: (card, pause) => this.trace(card, pause),
        runtime: { call: this.call, reply: () => false },
      })
    } catch {
      if (signal.aborted) return
      this.opening = false
      this.hint('对比加载失败，再点一次「对比」重试')
    }
  }
}
