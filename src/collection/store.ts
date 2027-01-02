import { fingerprint } from '../client/registry.ts'
import { vaultCommit, VaultConflict, vaultRead, watchVault } from '../client/vault.ts'
import type { Call } from '../core/model.ts'
import type { Access } from '../core/reuse.ts'
import type { VaultChange, VaultEntry, VaultRead } from '../core/vault.ts'
import { detachWork, workIndex } from './model.ts'
import type { CardFrame } from '../core/ports.ts'
import type { Work } from './types.ts'

export const copyBatchSize = 24
const duplicate = '已在作品库中，可直接编辑。'
const changed = '实例或会话已切换，请重新打开作品库。'
const conflict = '作品已被修改或删除，请刷新作品库后重试。'
const damaged = '作品副本缺失或损坏，可从原卡重新保存。'
const invalid = '请核对作品名称、标签和来源。'

class Notice extends Error {}

export function isDamaged(error: unknown) {
  return error instanceof Notice && error.message === damaged
}

const integer = (value: number) => Number.isSafeInteger(value) && value > 0
const token = (value: string) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,120}$/.test(value)
const optional = (value?: string) => value === undefined || token(value)
const text = (value: string, max: number, empty = false) =>
  typeof value === 'string' && value.length <= max && (!!value.trim() || (empty && !value))
const labels = (values: string[], count: number, limit: number) =>
  Array.isArray(values) && values.length <= count && [...values].every(value => text(value, limit))

// Copy only the declared fields, also freezing the caller's intent before
// asynchronous authorization. No DSH identifiers, live handles or DOM state.
function originFields(value?: Work['origin']) {
  if (value === undefined) return
  if (
    !value ||
    !token(value.scope) ||
    !optional(value.node) ||
    !optional(value.stamp) ||
    !optional(value.edition)
  )
    throw new Notice(invalid)
  const { scope, node, stamp, edition } = value
  return { scope, node, stamp, edition }
}
export function metadata(value: Work): Work {
  if (!value) throw new Notice(invalid)
  const {
    id,
    key,
    revision,
    created,
    updated,
    title,
    category,
    tags,
    summary,
    metrics,
    sourceName,
    origin,
    series,
    issue,
    branch,
    parent,
    designFrom,
    designParent,
    designOrigin,
  } = value
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{32}$/.test(id) ||
    !token(key) ||
    !integer(revision) ||
    !integer(created) ||
    !integer(updated) ||
    updated < created ||
    updated > 8_640_000_000_000_000 ||
    !text(title, 80) ||
    !text(category, 24, true) ||
    !labels(tags, 12, 24) ||
    !text(summary, 320, true) ||
    !labels(metrics, 32, 120) ||
    !text(sourceName, 60, true) ||
    !optional(designFrom) ||
    !optional(designParent) ||
    (issue !== undefined && !integer(issue)) ||
    (series !== undefined && (!origin || !issue || !token(series))) ||
    (branch !== undefined && (!series || !integer(branch))) ||
    (parent !== undefined && (!series || !token(parent)))
  )
    throw new Notice(invalid)
  return {
    id,
    key,
    revision,
    created,
    updated,
    title,
    category,
    tags: [...tags],
    summary,
    metrics: [...metrics],
    sourceName,
    origin: originFields(origin),
    series,
    issue,
    branch,
    parent,
    designFrom,
    designParent,
    designOrigin: originFields(designOrigin),
  }
}

export function snapshot(value: CardFrame): CardFrame {
  if (
    !value ||
    value.page !== false ||
    value.streaming !== false ||
    typeof value.source !== 'string' ||
    !value.source.trim() ||
    typeof value.override !== 'string' ||
    value.override.length > 512
  )
    throw new Notice(damaged)
  const { source, override, personal } = value
  if (
    personal !== undefined &&
    (typeof personal?.label !== 'string' ||
      personal.label.length > 512 ||
      typeof personal.css !== 'string' ||
      personal.css.length > 1024 * 1024 ||
      /@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(personal.css))
  )
    throw new Notice(damaged)
  return {
    source,
    override,
    personal: personal && { label: personal.label, css: personal.css },
    page: false,
    streaming: false,
  }
}

// Checksums detect damaged rows and mismatched frames. They are not an
// authenticity boundary. The renderer must sanitize the HTML again on use.
function entry(work: Work, digest: string) {
  return { work, digest, check: fingerprint(JSON.stringify([work, digest])) }
}
type Entry = ReturnType<typeof entry>

// Two backups may contain different copies of the same revision. Carry the
// existing index check (including the frame digest) with the displayed copy.
// Object spread keeps this symbol through edits and inferred series labels,
// while metadata() and JSON keep their original formats.
const observed = Symbol('work check')
type Observed = Work & { [observed]?: string }

function fromEntry(row: Entry): Observed {
  return { ...row.work, [observed]: row.check }
}

function expected(value: Observed): Observed {
  return { ...metadata(value), [observed]: value[observed] }
}

export function workVersion(work?: Observed) {
  return work && (work[observed] ?? [work.id, work.created, work.updated, work.revision].join('.'))
}

function decode(item: VaultEntry): Entry {
  const row = item.metadata as Entry
  if (item.scope !== undefined || !token(row?.digest) || row.work?.id !== item.id) throw new Notice(damaged)
  let value: Entry
  try {
    value = entry(metadata(row.work), row.digest)
  } catch {
    throw new Notice(damaged)
  }
  if (value.check !== row.check || (item.value !== undefined && item.value !== value.work.key))
    throw new Notice(damaged)
  return value
}

function current(item: VaultEntry | undefined, work: Observed) {
  if (!item) throw new Notice(conflict)
  const row = decode(item)
  if (
    row.work.revision !== work.revision ||
    row.work.created !== work.created ||
    row.work.updated !== work.updated ||
    (work[observed] !== undefined && work[observed] !== row.check)
  )
    throw new Notice(conflict)
  return row
}

function readFrame(item: VaultEntry | undefined, row: Entry) {
  const frame = snapshot(item?.value as CardFrame)
  if (fingerprint(JSON.stringify(frame)) !== row.digest) throw new Notice(damaged)
  return frame
}

function put(row: Entry): VaultChange {
  return { op: 'put', namespace: 'works', id: row.work.id, metadata: row, value: row.work.key }
}

function indexOf(entries: VaultEntry[]) {
  const works: Work[] = []
  const byId = new Map<string, VaultEntry>()
  const byKey = new Map<string, VaultEntry>()
  for (const item of entries) {
    byId.set(item.id, item)
    const key = (item.metadata as Entry | undefined)?.work?.key
    if (typeof key === 'string') byKey.set(key, item)
    try {
      works.push(fromEntry(decode(item)))
    } catch {
      // Keep damaged rows' keys reserved, without displaying their contents.
    }
  }
  works.sort((a, b) => b.updated - a.updated || a.id.localeCompare(b.id))
  return { works, damaged: entries.length - works.length, byId, byKey }
}

type Copy = { work: Work; frame: CardFrame }
type Restore = { revision: number; changes: VaultChange[] }

// A retry may skip an edition the user already collected and renamed, but
// only when both its source and the actual stored snapshot still match.
function checkEdition(saved: Work, body: CardFrame, { work, frame }: Copy) {
  if (
    JSON.stringify(saved.origin) !== JSON.stringify(work.origin) ||
    saved.series !== work.series ||
    saved.issue !== work.issue ||
    saved.branch !== work.branch ||
    saved.parent !== work.parent ||
    saved.designFrom ||
    saved.designParent ||
    saved.designOrigin ||
    JSON.stringify(body) !== JSON.stringify(frame)
  )
    throw new Notice('第 ' + work.issue + ' 期与库内副本的来源或内容不一致，请核对后重试。')
}

// The host assigns a single revision to the entire instance library. Never
// mix responses from different snapshots. A conflict can only be retried by
// reading the new data and rechecking every original precondition.
function sameRevision(revision: number, actual: number) {
  if (revision !== actual) throw new VaultConflict(actual)
}

async function recheck<T>(operation: () => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation()
    } catch (error) {
      if (!(error instanceof VaultConflict) || attempt >= 2) throw error
    }
  }
}

export class CollectionStore {
  private life = new AbortController()
  private queue: Promise<void> = Promise.resolve()
  private listeners = new Set<() => void>()
  private unwatch?: () => void
  private listed?: number
  private previews: {
    work: Observed
    resolve: (frame: CardFrame) => void
    reject: (error: unknown) => void
  }[] = []

  constructor(
    readonly call: Call,
    readonly access: Access,
    private authorize: () => Promise<void>,
    private signal: AbortSignal,
    private watchVisibility = true,
  ) {
    this.access = { ...access }
    if (signal.aborted || !access.libraryId?.trim()) this.close()
    else signal.addEventListener('abort', this.close, { once: true })
  }

  subscribe(callback: () => void) {
    this.check()
    this.listeners.add(callback)
    this.watch()
    return () => {
      this.listeners.delete(callback)
      if (!this.listeners.size) {
        this.unwatch?.()
        this.unwatch = undefined
      }
    }
  }

  close = () => {
    this.signal.removeEventListener('abort', this.close)
    this.life.abort()
    this.listeners.clear()
    this.unwatch = undefined
  }

  private check(intent?: AbortSignal) {
    if (this.life.signal.aborted) throw new Notice(changed)
    if (intent?.aborted) throw new Notice('已取消此次操作。')
  }

  private lifetime(intent?: AbortSignal) {
    this.check(intent)
    return intent ? AbortSignal.any([this.life.signal, intent]) : this.life.signal
  }

  async vaultRead(request: VaultRead, intent?: AbortSignal) {
    try {
      return await vaultRead(this.call, this.access, request, this.lifetime(intent))
    } finally {
      this.check(intent)
    }
  }

  private async commit(revision: number, changes: VaultChange[], intent?: AbortSignal) {
    this.check(intent)
    await this.authorize()
    this.check(intent)
    if (!changes.length) return
    try {
      // The saving view applies the result and refreshes explicitly. Never
      // acknowledge an intervening remote change it has not yet displayed.
      const next = await vaultCommit(
        this.call,
        this.access,
        revision,
        changes,
        this.lifetime(intent),
        this.life.signal,
      )
      if (this.listed === revision) this.listed = next
    } finally {
      this.check(intent)
    }
  }

  // A burst from one window is serialized locally. Other windows and devices
  // are coordinated by the host's compare-and-set, never by a browser lock.
  private write<T>(operation: () => Promise<T>, restore?: Restore) {
    const task = this.queue.then(() => (restore ? operation() : recheck(operation)))
    this.queue = task.then(
      () => {},
      () => {},
    )
    return task
  }

  async list(): Promise<Work[]> {
    return (await this.listWithStatus()).works
  }

  private watch() {
    if (this.listed === undefined || !this.listeners.size || this.unwatch) return
    const invalidate = () => {
      for (const callback of this.listeners) callback()
    }
    this.unwatch = watchVault(
      this.call,
      this.access,
      this.listed,
      (revision, domains) => {
        if (domains && this.listed !== undefined && domains.works <= this.listed && revision > this.listed)
          this.listed = revision
        else {
          if (this.listed !== undefined && revision < this.listed) this.listed = undefined
          invalidate()
        }
      },
      this.life.signal,
      () => {
        this.listed = undefined
        invalidate()
      },
      () => this.listed,
      this.watchVisibility,
    )
  }

  async listWithStatus(display = true) {
    const before = this.listed
    const { revision, entries } = await this.vaultRead({ op: 'list', namespace: 'works' })
    if (display && (before === this.listed || this.listed === undefined || revision >= this.listed)) {
      this.listed = revision
      this.watch()
    }
    const { works, damaged } = indexOf(entries)
    return { works, damaged, revision }
  }

  // Preserve orphaned body IDs even when the index is damaged. Neither list
  // request transfers HTML, including for large libraries and backup previews.
  private async index(intent?: AbortSignal) {
    const [rows, frames] = await Promise.all([
      this.vaultRead({ op: 'list', namespace: 'works' }, intent),
      this.vaultRead({ op: 'list', namespace: 'frames' }, intent),
    ])
    sameRevision(rows.revision, frames.revision)
    const ids = new Set(frames.entries.map(item => item.id))
    const { byKey, byId, works, damaged } = indexOf(rows.entries)
    const occupied = (work: Work) => ids.has(work.id) || byId.has(work.id) || byKey.has(work.key)
    return { revision: rows.revision, byId, byKey, works, damaged, occupied }
  }

  async restoreIndex(intent?: AbortSignal) {
    const { revision, works, damaged, occupied } = await recheck(() => this.index(intent))
    return { revision, works, damaged, occupied }
  }

  // Pair records by ID, since the host omits missing keys. A caller may
  // request the same work twice or arrange the output in a custom order.
  private async fetchCopies(works: Observed[], intent?: AbortSignal, baseline?: number, inferred = false) {
    const ids = new Set(works.map(work => work.id))
    const keys = [...ids].flatMap(id => [
      { namespace: 'works' as const, id },
      { namespace: 'frames' as const, id },
    ])
    const { entries, revision } = await this.vaultRead(
      keys.length ? { op: 'get', keys } : { op: 'revision' },
      intent,
    )
    if (baseline !== undefined) sameRevision(baseline, revision)
    const rows = new Map<string, VaultEntry>()
    const bodies = new Map<string, VaultEntry>()
    for (const item of entries) {
      const group = item.namespace === 'works' ? rows : bodies
      group.set(item.id, item)
    }
    const frameFor = (work: Observed) => {
      const row = current(rows.get(work.id), work)
      if (!inferred && row.work.key !== work.key) throw new Notice(conflict)
      return readFrame(bodies.get(work.id), row)
    }
    return { revision, frameFor }
  }

  private async copies(works: Observed[], intent?: AbortSignal, baseline?: number, inferred = false) {
    const { revision, frameFor } = await this.fetchCopies(works, intent, baseline, inferred)
    this.check(intent)
    return { revision, frames: works.map(frameFor) }
  }

  // IntersectionObserver can deliver several callbacks in one browser task.
  // Gather them before the next task, bounded like export reads. Validate
  // each requested version separately so a damaged neighbor stays isolated.
  async readPreview(value: Work): Promise<CardFrame> {
    this.check()
    const work = expected(value)
    return new Promise((resolve, reject) => {
      if (!this.previews.length) setTimeout(() => this.flushPreviews(), 0)
      this.previews.push({ work, resolve, reject })
    })
  }

  private async flushPreviews() {
    const jobs = this.previews
    this.previews = []
    for (let start = 0; start < jobs.length; start += copyBatchSize) {
      const group = jobs.slice(start, start + copyBatchSize)
      try {
        const { frameFor } = await this.fetchCopies(group.map(job => job.work))
        this.check()
        for (const job of group) {
          try {
            job.resolve(frameFor(job.work))
          } catch (error) {
            job.reject(error)
          }
        }
      } catch (error) {
        for (const job of group) job.reject(error)
      }
    }
  }

  async readBatch(values: Work[], intent?: AbortSignal) {
    this.check(intent)
    return this.copies(values.map(expected), intent)
  }

  async read(value: Work, intent?: AbortSignal): Promise<CardFrame> {
    const { frames } = await this.readBatch([value], intent)
    return frames[0]
  }

  // Recheck bounded groups of exported copies against one revision. A view
  // may have reconciled an original's source key with its children's links.
  async verifyCopies(values: Work[], intent: AbortSignal) {
    this.check(intent)
    const works = values.map(expected)
    let baseline: number | undefined
    for (let start = 0; start < works.length; start += copyBatchSize) {
      const batch = works.slice(start, start + copyBatchSize)
      const result = await this.copies(batch, intent, baseline, true)
      baseline ??= result.revision
    }
  }

  async add(value: Work, input: CardFrame, intent?: AbortSignal, base?: Work): Promise<Work> {
    const work = metadata(value)
    const parent = base && expected(base)
    if (work.revision !== 1) throw new Notice(invalid)
    const frame = snapshot(input)
    const [saved] = await this.insert([{ work, frame }], intent, parent)
    return saved
  }

  async addMany(values: Copy[], intent?: AbortSignal, restore?: Restore): Promise<void> {
    const rows = values.map(({ work, frame }) => ({ work: metadata(work), frame: snapshot(frame) }))
    if (!restore && rows.some(({ work }) => work.revision !== 1)) throw new Notice(invalid)
    if (
      restore?.changes.some(
        item => item.op !== 'put' || item.namespace === 'works' || item.namespace === 'frames',
      )
    )
      throw new Notice(invalid)
    await this.insert(rows, intent, undefined, true, restore && structuredClone(restore))
  }

  private insert(rows: Copy[], intent?: AbortSignal, base?: Observed, batch = false, restore?: Restore) {
    return this.write(async () => {
      const { revision, works, byId, byKey, occupied } = await this.index(intent)
      if (restore) sameRevision(restore.revision, revision)
      if (base && current(byId.get(base.id), base).work.key !== base.key) throw new Notice(conflict)
      const changes: VaultChange[] = []
      const added: Work[] = []
      const pending = new Map<string, Copy>()
      const sources = rows.some(({ work }) => work.origin?.stamp && !work.origin.edition)
        ? workIndex(works)
        : undefined
      const duplicates: { saved: Work; copy: Copy }[] = []
      for (const copy of rows) {
        const { work, frame } = copy
        const existing = byKey.get(work.key)
        const earlier = pending.get(work.key)
        if (batch && !restore && work.issue && work.origin?.edition) {
          if (earlier) {
            checkEdition(earlier.work, earlier.frame, copy)
            continue
          }
          if (existing) {
            duplicates.push({ saved: fromEntry(decode(existing)), copy })
            continue
          }
        }
        if (occupied(work) || earlier || sources?.has(work)) throw new Notice(duplicate)
        const row = entry(work, fingerprint(JSON.stringify(frame)))
        const change = put(row)
        changes.push(change, { op: 'put', namespace: 'frames', id: work.id, value: frame })
        byId.set(work.id, change)
        sources?.add(work)
        pending.set(work.key, copy)
        added.push(fromEntry(row))
      }
      for (let start = 0; start < duplicates.length; start += copyBatchSize) {
        const group = duplicates.slice(start, start + copyBatchSize)
        const { frames } = await this.copies(
          group.map(item => item.saved),
          intent,
          revision,
        )
        group.forEach(({ saved, copy }, index) => checkEdition(saved, frames[index], copy))
      }
      if (restore) changes.push(...restore.changes)
      await this.commit(revision, changes, intent)
      return added
    }, restore)
  }

  private async lookup(work: Observed, intent?: AbortSignal) {
    const { entries, revision } = await this.vaultRead(
      { op: 'get', keys: [{ namespace: 'works', id: work.id }] },
      intent,
    )
    return { revision, row: current(entries[0], work) }
  }

  async update(value: Work, intent?: AbortSignal): Promise<Work> {
    const work = expected(value)
    return this.write(async () => {
      const {
        revision,
        row: { work: saved, digest },
      } = await this.lookup(work, intent)
      const { title, category, tags, sourceName } = work
      const edit = { ...saved, title, category, tags, sourceName }
      const unlink =
        (saved.origin || saved.designFrom || saved.designParent || saved.designOrigin) &&
        !work.origin &&
        !work.designFrom &&
        !work.designParent &&
        !work.designOrigin
      const next = unlink ? detachWork(edit) : edit
      if (JSON.stringify(next) !== JSON.stringify(work)) throw new Notice(invalid)
      next.revision++
      next.updated = Math.max(Date.now(), saved.updated + 1)
      const row = entry(metadata(next), digest)
      await this.commit(revision, [put(row)], intent)
      return fromEntry(row)
    })
  }

  async remove(value: Work, intent?: AbortSignal): Promise<void> {
    const work = expected(value)
    return this.write(async () => {
      const { revision, row } = await this.lookup(work, intent)
      if (row.work.key !== work.key) throw new Notice(conflict)
      await this.commit(
        revision,
        [
          { op: 'delete', namespace: 'works', id: work.id },
          { op: 'delete', namespace: 'frames', id: work.id },
        ],
        intent,
      )
    })
  }
}
