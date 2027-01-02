import type { Call } from '../core/model.ts'
import type { VaultChange, VaultEntry, VaultReadResult } from '../core/vault.ts'
import { vaultCommit, VaultConflict, vaultRead, watchVault } from './vault.ts'
import type { CardFrame } from '../core/ports.ts'
import { sameTemplate, type Access, type Template } from '../core/reuse.ts'
import {
  fingerprint,
  originOf,
  sameOrigin,
  type Candidate,
  type Edition,
  type Origin,
  type Scope,
} from './registry.ts'

export function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('')
}

type Draft = {
  id: string
  base?: Candidate
  source: string
  title: string
  issue: number
  summary: string
  template?: string
  layout?: Pick<CardFrame, 'override' | 'personal'>
}
export type Snapshot = Edition &
  Pick<CardFrame, 'source' | 'override' | 'personal'> & { created: number; title: string }
type Book = {
  libraryId: string
  revision: number
  cards: Candidate[]
  templates: Template[]
  stars: Set<string>
  damaged: Set<string>
}
type Session = { ticket: number; access?: Access; life: AbortController; watch?: AbortController }
const changed = '资料库或会话已切换，请重新打开。'
const blocked = '当前会话不支持卡片复用。'
const unavailable = 'DSH 存储不可用，请重试或导出 HTML、PNG。'
const noLibrary = '暂时无法连接 DSH 资料库，可预览并导出。'
const idPattern = /^[\w-]{1,80}$/
const validId = (id: unknown): id is string => typeof id === 'string' && idPattern.test(id)
const digest = (v: unknown) => typeof v === 'string' && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(v)
const optionalDigest = (v: unknown) => v === undefined || digest(v)
const integer = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v > 0
export function snapshot(row: Snapshot) {
  return (
    integer(row.issue) &&
    row.issue <= 999_999_999 &&
    validId(row.series) &&
    typeof row.summary === 'string' &&
    row.summary.length <= 320 &&
    typeof row.title === 'string' &&
    row.title.length <= 160 &&
    typeof row.override === 'string' &&
    row.override.length <= 512 &&
    (row.personal === undefined ||
      (typeof row.personal?.label === 'string' &&
        row.personal.label.length <= 512 &&
        typeof row.personal.css === 'string' &&
        row.personal.css.length <= 1024 * 1024 &&
        !/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(row.personal.css))) &&
    (row.origin === undefined ||
      (row.origin &&
        typeof row.origin === 'object' &&
        !Array.isArray(row.origin) &&
        row.origin.live === undefined &&
        optionalDigest(row.origin.node) &&
        optionalDigest(row.origin.stamp))) &&
    (row.template === undefined || (typeof row.template === 'string' && row.template.length <= 48)) &&
    (row.parent === undefined || (validId(row.parent) && row.parent !== row.id)) &&
    (row.branch === undefined || integer(row.branch)) &&
    (row.parentIssue === undefined || (integer(row.parentIssue) && row.parentIssue + 1 === row.issue)) &&
    (row.rootIssue === undefined || integer(row.rootIssue))
  )
}
export function template(row: Template) {
  return (
    typeof row.name === 'string' &&
    !!row.name.trim() &&
    row.name.length <= 48 &&
    typeof row.category === 'string' &&
    row.category.length <= 24
  )
}

// Keep malformed rows out of the UI, but reserve their IDs. A save must
// never overwrite an unreadable record as though the key were free.
function read<T extends Template | Snapshot>(
  entries: VaultEntry[],
  damaged: Set<string>,
  accept: (value: T) => boolean,
) {
  const rows: T[] = []
  for (const { namespace, id, value } of entries) {
    const row = value as T
    if (
      row &&
      validId(id) &&
      id === row.id &&
      integer(row.created) &&
      typeof row.source === 'string' &&
      row.source.trim() &&
      accept(row)
    )
      rows.push(row)
    else damaged.add(namespace + '/' + id)
  }
  return rows.sort((a, b) => a.created - b.created || a.id.localeCompare(b.id))
}

function candidate(scope: Scope, row: Snapshot): Candidate {
  const { source, override, personal, title, created, ...edition } = row
  return {
    id: Symbol(),
    scope,
    edition,
    title,
    time: created,
    part: edition.id,
    frame: { source, override, personal, page: false, streaming: false },
  }
}

// A restore may reuse the same ID and markup with a different parent,
// branch or presentation. Compare persisted fields only. Live symbols and
// property order are local to the window that loaded the record.
function sameEdition(a: Candidate, b: Candidate) {
  if (a === b) return true
  const x = a.edition,
    y = b.edition
  return (
    !!x &&
    !!y &&
    x.id === y.id &&
    x.series === y.series &&
    x.issue === y.issue &&
    x.summary === y.summary &&
    x.template === y.template &&
    x.branch === y.branch &&
    x.parent === y.parent &&
    x.parentIssue === y.parentIssue &&
    x.rootIssue === y.rootIssue &&
    x.origin?.node === y.origin?.node &&
    x.origin?.stamp === y.origin?.stamp &&
    a.time === b.time &&
    a.title === b.title &&
    a.frame.source === b.frame.source &&
    a.frame.override === b.frame.override &&
    a.frame.personal?.label === b.frame.personal?.label &&
    a.frame.personal?.css === b.frame.personal?.css
  )
}

// Block-only Reader cards can have only a timestamp. If that timestamp maps to
// two known messages, do not choose one of their series by insertion order.
function sibling(cards: Candidate[], origin?: Origin) {
  if (!origin) return
  let found: Edition | undefined
  let ambiguous = false
  for (const { edition } of cards) {
    if (!edition || !sameOrigin(origin, edition.origin)) continue
    if (
      (origin.live && origin.live === edition.origin?.live) ||
      (origin.node && origin.node === edition.origin?.node)
    )
      return edition
    if (found && found.series !== edition.series) ambiguous = true
    found = edition
  }
  return ambiguous ? undefined : found
}

export class Library {
  private books = new Map<Scope, Book>()
  private opening = new WeakMap<AbortSignal, Promise<void>>()
  private latest = new Map<Scope, Session>()
  private bots = new Map<Scope, number>()
  private denied = new Set<Scope>()
  private probes = new Map<Scope, { check: Promise<boolean>; users: Set<AbortSignal> }>()
  private requests = 0
  private resolved = 0
  private libraryId?: string
  version = 0

  constructor(
    private call: Call,
    private notify: () => void,
    private closeViews?: () => void,
    private stable?: (card: Candidate) => boolean,
  ) {}

  reset() {
    this.version++
    this.probes.clear()
    this.libraryId = undefined
    for (const { life, watch } of this.latest.values()) {
      life.abort()
      watch?.abort()
    }
    this.latest.clear()
    this.books.clear()
    this.notify()
  }
  private revoke() {
    this.reset()
    this.closeViews?.()
  }
  saved(scope: Scope) {
    return this.books.get(scope)?.cards ?? []
  }
  // A settings menu, directory and editor can all refresh the same book.
  // Display the outcome of the accepted read, never a stale caller's result.
  status(scope: Scope): Access | undefined {
    if (this.isBot(scope) || this.denied.has(scope)) return { scope, blocked: true }
    if (typeof scope !== 'string') return { scope, blocked: false }
    return this.latest.get(scope)?.access
  }
  isBot(scope: Scope) {
    return this.bots.has(scope)
  }
  scriptVersion(scope?: Scope) {
    if (typeof scope === 'string' && !this.isBot(scope) && !this.denied.has(scope)) return this.version
  }

  // Only simultaneous cards in the same conversation share a check. No
  // permission is cached for later cards, and no saved content is requested.
  checkScripts(scope: string, signal: AbortSignal): Promise<boolean> {
    if (signal.aborted || this.scriptVersion(scope) === undefined) return Promise.resolve(false)
    const pending = this.probes.get(scope)
    if (pending && [...pending.users].some(user => !user.aborted)) {
      pending.users.add(signal)
      return pending.check
    }
    const users = new Set([signal])
    const check: Promise<boolean> = this.call('reuse-access', { sessionId: scope })
      .then(result => {
        if (
          this.probes.get(scope)?.check !== check ||
          this.scriptVersion(scope) === undefined ||
          [...users].every(user => user.aborted)
        )
          return false
        if (result.blocked === true) {
          this.denied.add(scope)
          this.forget(scope)
          this.notify()
          return false
        }
        if (result.blocked !== false || !result.libraryId || typeof result.libraryId !== 'string') return false
        if (this.libraryId && this.libraryId !== result.libraryId) {
          this.revoke()
          return false
        }
        this.libraryId = result.libraryId
        return true
      })
      .catch(() => false)
      .finally(() => {
        if (this.probes.get(scope)?.check === check) this.probes.delete(scope)
      })
    this.probes.set(scope, { check, users })
    return check
  }
  private origin(card: Candidate) {
    const origin = originOf(card)
    // Ambiguous Reader block positions can still be traced by the live card.
    // Never persist a time-based fallback which could select its twin later.
    return origin.stamp && this.stable && !this.stable(card) ? { live: origin.live, node: origin.node } : origin
  }
  // More than one toolbar can be mounted for the same session. Each owns
  // just its own restriction, which survives library and connection resets.
  markBot(scope: Scope) {
    const count = this.bots.get(scope) ?? 0
    this.bots.set(scope, count + 1)
    if (!count) {
      this.probes.delete(scope)
      const batch = this.latest.get(scope)
      batch?.life.abort()
      batch?.watch?.abort()
      this.latest.delete(scope)
      this.books.delete(scope)
      this.notify()
    }
    let released = false
    return () => {
      if (released) return
      released = true
      const remain = this.bots.get(scope)! - 1
      if (remain) this.bots.set(scope, remain)
      else {
        this.bots.delete(scope)
        this.notify()
      }
    }
  }
  rootIssue(card: Candidate) {
    if (card.edition) return card.edition.issue
    const cards = card.scope && this.saved(card.scope)
    if (cards && cards.length) return sibling(cards, this.origin(card))?.rootIssue
  }
  private forget(scope: Scope, keepWatch = false) {
    const batch = this.latest.get(scope)
    if (batch) {
      batch.life.abort()
      batch.life = new AbortController()
      if (!keepWatch) {
        batch.watch?.abort()
        batch.watch = undefined
      }
    }
    if (this.books.delete(scope)) this.notify()
  }

  private publish(scope: Scope, book: Book) {
    const prior = this.books.get(scope)
    if (prior && prior.revision > book.revision) return
    this.books.set(scope, book)
    // Templates are shared across sessions. Keep other open views in sync without
    // advancing the revision of their independently scoped editions or stars.
    for (const other of this.books.values())
      if (other !== book && other.revision <= book.revision) other.templates = book.templates
    if (
      !prior ||
      prior.cards.length !== book.cards.length ||
      book.cards.some((card, i) => card !== prior.cards[i]) ||
      prior.templates.length !== book.templates.length ||
      book.templates.some((item, i) => !sameTemplate(item, prior.templates[i])) ||
      prior.stars.size !== book.stars.size ||
      [...book.stars].some(id => !prior.stars.has(id))
    )
      this.notify()
  }

  private async load(access: Access, signal: AbortSignal) {
    const { scope, libraryId } = access
    // Even a cache hit requires a successful host check. A short revision
    // probe avoids transferring every template on each unrelated action.
    const cached = this.books.get(scope)
    const baseline = [...this.books.values()].reduce((latest, book) => Math.max(latest, book.revision), 0)
    const checkRevision = (revision: number) => {
      signal.throwIfAborted()
      // A host restored to an older snapshot can reuse a library ID.
      // Invalidate outstanding writes and every scope sharing its templates.
      if (revision < baseline) {
        this.revoke()
        throw Error(changed)
      }
    }
    let probe: VaultReadResult | undefined
    if (cached && cached.libraryId === libraryId) {
      probe = await vaultRead(this.call, access, { op: 'revision' }, signal)
      checkRevision(probe.revision)
      if (cached.revision === probe.revision) return
    }
    const session = fingerprint(String(scope))
    // Partial refresh is safe only when every returned list matches the
    // probe. A concurrent commit or an older host requires a full snapshot.
    for (let attempt = 0; attempt < 6; attempt++) {
      const domains =
        !attempt && cached && probe && probe.revision > cached.revision ? probe.domains : undefined
      const list = (namespace: 'editions' | 'templates' | 'stars') => {
        if (domains && domains[namespace] <= cached!.revision) return
        return vaultRead(
          this.call,
          access,
          {
            op: 'list',
            namespace,
            ...(namespace === 'templates' ? {} : { scope: session }),
            values: true,
          },
          signal,
        )
      }
      const [issues, designs, marks] = await Promise.all([list('editions'), list('templates'), list('stars')])
      const revision = domains ? probe!.revision : issues!.revision
      checkRevision(revision)
      if ([issues, designs, marks].some(result => result && result.revision !== revision)) continue
      if ([...this.books.values()].some(book => book.revision > revision)) continue
      if (!issues && !designs && !marks) {
        // Only unrelated works changed. Keep all card and template identities.
        if (this.books.get(scope) === cached) cached!.revision = revision
        return
      }
      const damaged = new Set<string>()
      if (domains) {
        for (const key of cached!.damaged)
          if (
            (!issues && key.startsWith('editions/')) ||
            (!designs && key.startsWith('templates/')) ||
            (!marks && key.startsWith('stars/'))
          )
            damaged.add(key)
      }
      let cards = cached?.cards ?? []
      if (issues) {
        const old = new Map(this.books.get(scope)?.cards.map(c => [c.edition!.id, c]))
        cards = read(issues.entries, damaged, snapshot).map(row => {
          const known = old.get(row.id)
          const current = candidate(scope, row)
          return known && sameEdition(known, current) ? known : current
        })
      }
      const templates = designs ? read(designs.entries, damaged, template).reverse() : cached!.templates
      const stars = marks ? new Set<string>() : cached!.stars
      for (const { id, value } of marks?.entries ?? []) {
        if (digest(id) && value === true) stars.add(id)
        else damaged.add('stars/' + id)
      }
      this.publish(scope, { libraryId: libraryId!, revision, cards, templates, stars, damaged })
      return
    }
    throw Error(unavailable)
  }

  private watch(access: Access, batch: Session) {
    const { scope } = access
    const book = this.books.get(scope)
    if (!book || batch.watch) return
    batch.watch = new AbortController()
    const { signal } = batch.watch
    watchVault(
      this.call,
      access,
      book.revision,
      async revision => {
        if (signal.aborted || this.books.get(scope)?.revision === revision) return
        await this.access(scope)
      },
      signal,
      () => {
        if (signal.aborted) return
        // Discard the failed snapshot immediately. Keep the revision probe
        // alive so reconnecting to this same instance can repopulate it.
        batch.access = { scope, blocked: false, problem: noLibrary }
        this.forget(scope, true)
        void this.access(scope)
      },
      () => this.books.get(scope)?.revision,
    )
  }

  async access(scope: Scope): Promise<Access> {
    const denied = { scope, blocked: true, problem: blocked }
    if (this.isBot(scope)) return denied
    const version = this.version
    const ticket = ++this.requests
    if (typeof scope !== 'string') return { scope, blocked: false, problem: '会话标识不可用，可预览并导出。' }
    const batch: Session = this.latest.get(scope) ?? { ticket: 0, life: new AbortController() }
    this.latest.set(scope, batch)
    let response
    const started = batch.life.signal
    try {
      response = await this.call('reuse-access', { sessionId: scope }, started)
    } catch {
      // Offline hosts may still use the static editor and local export.
    }
    // A slow read from the previous library must not replace a newer result.
    if (this.isBot(scope)) return denied
    if (
      started.aborted ||
      version !== this.version ||
      batch !== this.latest.get(scope) ||
      (ticket < this.resolved && response?.libraryId && this.libraryId !== response.libraryId) ||
      // A concurrent cold read can have verified the same library while
      // still awaiting its lists. A denial always aborts the prior signal.
      (ticket < batch.ticket && (!response?.libraryId || response.blocked !== false))
    )
      return { scope, blocked: true, problem: changed }
    batch.ticket = Math.max(ticket, batch.ticket)
    const finish = (value: Access) => {
      const prior = batch.access
      if (
        prior?.blocked !== value.blocked ||
        prior.libraryId !== value.libraryId ||
        prior.problem !== value.problem
      ) {
        batch.access = value
        this.notify()
      }
      return value
    }
    // An unavailable RPC cannot override a previous explicit host denial.
    if (response?.blocked === true) {
      this.probes.delete(scope)
      this.denied.add(scope)
    }
    if (response?.blocked === false && this.denied.delete(scope)) this.notify()
    if (response?.blocked !== false || typeof response.libraryId !== 'string' || !response.libraryId) {
      const restricted = this.denied.has(scope)
      const close = restricted && batch.watch
      this.forget(scope, !restricted)
      if (close) this.closeViews?.()
      return finish(restricted ? denied : { scope, blocked: false, problem: noLibrary })
    }
    if (this.libraryId && this.libraryId !== response.libraryId) {
      this.revoke()
      batch.life = new AbortController()
      batch.watch = undefined
      batch.access = undefined
    }
    this.latest.set(scope, batch)
    this.resolved = Math.max(ticket, this.resolved)
    this.libraryId = response.libraryId
    const access: Access = { scope, libraryId: response.libraryId, blocked: false }
    const { signal } = batch.life
    try {
      // Share the cold lists only after each caller has been authorized.
      // Session invalidation rotates the signal and isolates any late results.
      if (this.books.has(scope)) await this.load(access, signal)
      else {
        let opening = this.opening.get(signal)
        if (!opening) {
          opening = this.load(access, signal).finally(() => this.opening.delete(signal))
          this.opening.set(signal, opening)
        }
        await opening
      }
      if (signal.aborted) return { scope, blocked: true, problem: changed }
      this.watch(access, batch)
      return finish(access)
    } catch {
      if (signal.aborted || ticket < batch.ticket) return { scope, blocked: true, problem: changed }
      this.forget(scope)
      return finish({ ...access, problem: unavailable })
    }
  }
  private async verify(access: Access, signal?: AbortSignal) {
    if (this.isBot(access.scope)) throw Error(blocked)
    if (!access.libraryId || access.blocked) throw Error(access.problem || noLibrary)
    if (signal?.aborted || this.libraryId !== access.libraryId) throw Error(changed)
    const version = this.version
    const active = await this.access(access.scope)
    if (signal?.aborted || version !== this.version || active.problem === changed) throw Error(changed)
    if (active.blocked || (active.libraryId && active.libraryId !== access.libraryId))
      throw Error(active.problem || changed)
    if (active.problem) throw Error(active.problem)
    const book = this.books.get(access.scope)
    if (!book || book.libraryId !== access.libraryId) throw Error(changed)
    return book
  }
  private async edit<T>(
    access: Access,
    signal: AbortSignal | undefined,
    operation: (book: Book, changes: VaultChange[]) => T,
  ) {
    const { scope } = access
    if (this.isBot(scope)) throw Error(blocked)
    if (!access.libraryId || access.blocked) throw Error(access.problem || noLibrary)
    const batch = this.latest.get(scope)
    if (!batch) throw Error(changed)
    const life = batch.life.signal
    const active = signal ? AbortSignal.any([life, signal]) : life
    for (let attempt = 0; ; attempt++) {
      const book = await this.verify(access, signal)
      const current = this.status(scope)
      if (active.aborted || !current || current.libraryId !== book.libraryId) throw Error(changed)
      const next = {
        ...book,
        cards: [...book.cards],
        templates: [...book.templates],
        stars: new Set(book.stars),
      }
      const changes: VaultChange[] = []
      const result = operation(next, changes)
      if (!changes.length) return result
      if (changes.some(c => book.damaged.has(c.namespace + '/' + c.id)))
        throw Error('已有同一标识的记录，请重新打开。')
      try {
        next.revision = await vaultCommit(
          this.call,
          current,
          book.revision,
          changes,
          active,
          batch.watch?.signal,
        )
      } catch (error) {
        if (active.aborted) throw Error(changed)
        // Re-read and recompute every branch or precondition. A replacement
        // by a different client must fail a pending deletion on the retry.
        if (error instanceof VaultConflict && attempt < 5) continue
        throw error
      }
      if (active.aborted) throw Error(changed)
      this.publish(scope, next)
      return result
    }
  }
  private prepareIssue(access: Access, draft: Draft, cards: Candidate[], plans: Snapshot[]) {
    const { id, base, source, title, issue, summary } = draft
    if (!validId(id) || !integer(issue) || !source) throw Error('请核对期号和卡片内容。')
    if (base && base.scope !== access.scope) throw Error(changed)
    const existing = cards.find(c => c.edition?.id === id)
    if (existing) {
      if (
        existing.frame.source === source &&
        existing.edition?.issue === issue &&
        existing.edition.summary === summary.slice(0, 320) &&
        existing.title === title.slice(0, 160)
      )
        return existing
      throw Error('此草稿已经保存，请从已存卡片继续。')
    }
    const parent = base?.edition
    if (parent && !cards.some(c => sameEdition(c, base))) throw Error('上期记录已删除或更改，可先导出此草稿。')
    const origin = parent?.origin ?? (base && !parent ? this.origin(base) : undefined)
    const known = parent ?? sibling(cards, origin)
    const previous = parent?.issue ?? known?.rootIssue
    if (base && (issue < 2 || (previous && issue !== previous + 1)))
      throw Error('上期期号与已存系列不一致，请核对期号。')
    const series = known?.series ?? id
    const family = cards.map(c => c.edition!).filter(e => e.series === series)
    let branch = parent?.branch
    if (
      family.some(
        e => !parent || e.parent === parent.id || (e.branch === parent.branch && e.issue > parent.issue),
      )
    ) {
      branch = 1
      for (const e of family) branch = Math.max(branch, (e.branch ?? 0) + 1)
    }
    const layout = draft.layout || base?.frame
    const row: Snapshot = {
      id,
      source,
      series,
      issue,
      origin,
      branch,
      created: Date.now(),
      template: parent?.template ?? draft.template,
      parent: parent?.id,
      parentIssue: parent?.issue ?? (base && issue > 1 ? issue - 1 : undefined),
      rootIssue: parent ? parent.rootIssue : base && issue > 1 ? issue - 1 : undefined,
      title: title.slice(0, 160),
      summary: summary.slice(0, 320),
      override: layout?.override || '',
      personal: layout?.personal && { label: layout.personal.label, css: layout.personal.css },
    }
    plans.push(row)
    const saved = candidate(access.scope, row)
    cards.push(saved)
    return saved
  }
  async save(access: Access, draft: Draft, signal?: AbortSignal) {
    return (await this.saveBatch(access, [draft], signal))[0]
  }

  // One compare-and-swap commits the complete chain or none of it.
  async saveBatch(access: Access, drafts: Draft[], signal?: AbortSignal) {
    if (!drafts.length || drafts.length > 24 || new Set(drafts.map(d => d.id)).size !== drafts.length)
      throw Error('每批可连续保存 1 至 24 期，各期标识不能重复。')
    return this.edit(access, signal, ({ cards }, changes) => {
      const plans: Snapshot[] = []
      const saved: Candidate[] = []
      for (const draft of drafts) {
        const parent = saved.at(-1)
        if (parent && (draft.base || draft.issue !== parent.edition!.issue + 1))
          throw Error('批量导入的期号需连续。')
        const item = this.prepareIssue(access, parent ? { ...draft, base: parent } : draft, cards, plans)
        if (parent && item.edition!.parent !== parent.edition!.id) throw Error('已存期次与此批次不一致。')
        saved.push(item)
      }
      for (const plan of plans) {
        const { origin } = plan
        // A live symbol ties an ambiguous Reader block to this page only.
        const value = { ...plan, origin: origin && { node: origin.node, stamp: origin.stamp } }
        if (!snapshot(value)) throw Error('请核对期号和卡片内容。')
        changes.push({
          op: 'put',
          namespace: 'editions',
          scope: fingerprint(String(access.scope)),
          id: plan.id,
          value,
        })
      }
      cards.sort((a, b) => a.time! - b.time! || a.edition!.id.localeCompare(b.edition!.id))
      return saved
    })
  }
  async remove(access: Access, card: Candidate, signal?: AbortSignal) {
    return this.edit(access, signal, ({ cards }, changes) => {
      const index = cards.findIndex(c => c.id === card.id)
      if (!card.edition || index < 0 || !sameEdition(cards[index], card))
        throw Error('期次已删除或更新，请重新核对。')
      changes.push({
        op: 'delete',
        namespace: 'editions',
        scope: fingerprint(String(access.scope)),
        id: card.edition.id,
      })
      cards.splice(index, 1)
    })
  }

  templates(access: Access): Template[] {
    const book = this.books.get(access.scope)
    if (access.blocked || !access.libraryId || book?.libraryId !== access.libraryId) return []
    return book.templates
  }
  async saveTemplate(access: Access, row: Template, signal?: AbortSignal) {
    if (!validId(row.id) || !template(row) || !row.source?.trim() || !integer(row.created))
      throw Error('请核对模板名称和内容。')
    const { id, name, category, source, created } = row
    const value = { id, name, category, source, created }
    return this.edit(access, signal, ({ templates }, changes) => {
      const known = templates.find(t => t.id === id)
      if (known) {
        if (known.source === source && known.name === name && known.category === category) return
        throw Error('此模板已保存，请重新打开。')
      }
      changes.push({ op: 'put', namespace: 'templates', id, value })
      templates.push(value)
      templates.sort((a, b) => b.created - a.created || b.id.localeCompare(a.id))
    })
  }
  async removeTemplate(access: Access, template: Template | string, signal?: AbortSignal) {
    const expected =
      typeof template === 'string' ? this.templates(access).find(item => item.id === template) : { ...template }
    return this.edit(access, signal, ({ templates }, changes) => {
      const index = expected ? templates.findIndex(item => sameTemplate(item, expected)) : -1
      if (index < 0) throw Error('模板已删除或更改，请重新选择。')
      changes.push({ op: 'delete', namespace: 'templates', id: templates[index].id })
      templates.splice(index, 1)
    })
  }

  stars(scope: Scope): ReadonlySet<string> {
    return this.books.get(scope)?.stars ?? new Set()
  }
  async setStar(access: Access, id: string, desired: boolean, signal?: AbortSignal) {
    if (!digest(id)) throw Error('无法确认卡片标识。')
    return this.edit(access, signal, ({ stars }, changes) => {
      if (stars.has(id) === desired) return
      const key = { namespace: 'stars' as const, scope: fingerprint(String(access.scope)), id }
      if (desired) {
        stars.add(id)
        changes.push({ ...key, op: 'put', value: true })
      } else {
        stars.delete(id)
        changes.push({ ...key, op: 'delete' })
      }
    })
  }
}
