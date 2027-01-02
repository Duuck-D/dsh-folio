import { snapshot as isEdition, template as isTemplate, type Snapshot } from '../client/library.ts'
import type { CardFrame, RenderModule } from '../core/ports.ts'
import { editionTitle, type Template } from '../core/reuse.ts'
import { detachWork, workIndex } from './model.ts'
import { plainFrame } from './snapshot.ts'
import { copyBatchSize, isDamaged, metadata, snapshot, workVersion, type CollectionStore } from './store.ts'
import type { VaultChange, VaultEntry, VaultKey } from '../core/vault.ts'
import type { Work } from './types.ts'

interface Artwork {
  work: Work
  frame: CardFrame
}
interface Records {
  stars: { scope: string; id: string }[]
  templates: Template[]
  editions: { scope: string; record: Snapshot }[]
}
interface Contents extends Records {
  works: Artwork[]
}
const archiveFormat = 'dsh-folio-backup'
interface Archive extends Contents {
  format: typeof archiveFormat
  version: 2
  created: number
}
export interface RestorePlan {
  created: number
  rows: { label: string; state: '新增' | '相同' | '冲突' }[]
  works: Artwork[]
  revision: number
  writes: VaultChange[]
}
const changed = 'DSH 中的记录已变化，请重新核对后再试。'
const limit = 64 * 1024 * 1024
const tooLarge = '单份备份最多 64 MiB、5000 条记录，请缩小备份范围。'
const bad = '文件有误或内容损坏，请重新选择画页备份。'
const validDate = (n: number) => Number.isSafeInteger(n) && n > 0 && n <= 8_640_000_000_000_000
const digest = (s: string) => typeof s === 'string' && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(s)

function validate(record: Snapshot | Template) {
  if (
    !record ||
    typeof record.id !== 'string' ||
    !/^[\w-]{1,80}$/.test(record.id) ||
    !validDate(record.created) ||
    typeof record.source !== 'string' ||
    !record.source.trim()
  )
    throw Error(bad)
}

// No storage keys, runtime handles or unknown fields ever come from a file.
function cleanTemplate(record: Template, engine?: RenderModule): Template {
  validate(record)
  if (!isTemplate(record)) throw Error(bad)
  const { id, name, category, created, source } = record
  return {
    id,
    name,
    category,
    created,
    source: engine ? engine.staticCard(source, false, true).outerHTML : source,
  }
}

function cleanEdition(record: Snapshot, engine?: RenderModule): Snapshot {
  validate(record)
  if (!isEdition(record)) throw Error(bad)
  const {
    id,
    series,
    issue,
    created,
    origin,
    branch,
    template,
    parent,
    parentIssue,
    rootIssue,
    title,
    summary,
    override,
    personal,
    source,
  } = record
  return {
    id,
    series,
    issue,
    created,
    origin: origin && { node: origin.node, stamp: origin.stamp },
    branch,
    template,
    parent,
    parentIssue,
    rootIssue,
    title,
    summary,
    override,
    personal: personal && { label: personal.label, css: personal.css },
    source: engine ? engine.staticCard(source, false).outerHTML : source,
  }
}

function star(scope: string | undefined, id: string) {
  if (!scope || !digest(scope) || !digest(id)) throw Error(bad)
  return { scope, id }
}

function key({ namespace, scope, id }: VaultKey) {
  return JSON.stringify([namespace, scope, id])
}

// Failed requests and concurrent changes are not empty lists. Never mix
// scopes or accept a preview assembled from different library revisions.
async function recordsAtRevision(store: CollectionStore, signal: AbortSignal, selected?: Partial<Records>) {
  const namespaces = (['templates', 'editions', 'stars'] as const).filter(
    name => !selected || selected[name] !== undefined,
  )
  if (!namespaces.length) return store.vaultRead({ op: 'revision' }, signal)
  const groups = await Promise.all(
    namespaces.map(namespace => store.vaultRead({ op: 'list', namespace, values: true }, signal)),
  )
  signal.throwIfAborted()
  const revision = groups[0].revision
  if (groups.some(group => group.revision !== revision)) throw Error(changed)
  return { revision, entries: groups.flatMap(group => group.entries) }
}

export async function inventory(store: CollectionStore, signal: AbortSignal, selected?: Partial<Records>) {
  const { revision, entries } = await recordsAtRevision(store, signal, selected)
  const records: Records = { templates: [], editions: [], stars: [] }
  let damaged = 0
  for (const { namespace, scope, id, value } of entries) {
    try {
      if (namespace === 'stars') {
        if (value !== true) throw Error(bad)
        records.stars.push(star(scope, id))
      } else if (namespace === 'templates') {
        const row = cleanTemplate(value as Template)
        if (scope !== undefined || id !== row.id) throw Error(bad)
        records.templates.push(row)
      } else {
        const record = cleanEdition(value as Snapshot)
        if (!scope || !digest(scope) || id !== record.id) throw Error(bad)
        records.editions.push({ scope, record })
      }
    } catch {
      damaged++
    }
  }
  return { revision, records, damaged }
}

async function checkRevision(store: CollectionStore, revision: number, signal: AbortSignal) {
  const current = await store.vaultRead({ op: 'revision' }, signal)
  if (current.revision !== revision) throw Error(changed)
}

function count(data: Contents) {
  return data.works.length + data.editions.length + data.templates.length + data.stars.length
}

// Avoid a round trip per artwork. A preview must still be able to mark
// a damaged copy as a conflict without discarding its healthy neighbours.
async function scanCopies(
  store: CollectionStore,
  works: Work[],
  signal: AbortSignal,
  visit: (index: number, frame: CardFrame) => void | Promise<void>,
  previewRevision?: number,
) {
  let revision = previewRevision
  async function read(start: number, end: number): Promise<void> {
    signal.throwIfAborted()
    let result
    try {
      result = await store.readBatch(works.slice(start, end), signal)
    } catch (error) {
      if (previewRevision === undefined || !isDamaged(error)) throw error
      if (end - start > 1) {
        const split = Math.floor((start + end) / 2)
        await read(start, split)
        await read(split, end)
      }
      return
    }
    revision ??= result.revision
    if (revision !== result.revision) throw Error(changed)
    for (let i = 0; i < result.frames.length; i++) {
      signal.throwIfAborted()
      await visit(start + i, result.frames[i])
    }
  }
  for (let i = 0; i < works.length; i += copyBatchSize) await read(i, Math.min(works.length, i + copyBatchSize))
}

// Count the UTF-8 payloads, not the unrelated DSH cache or index overhead.
export async function payloadSize(
  store: CollectionStore,
  items: Work[],
  records: Records,
  signal: AbortSignal,
) {
  const bytes = (record: unknown) => new Blob([JSON.stringify(record)]).size
  let total = 0
  for (const row of records.editions) total += bytes(row.record)
  for (const row of records.stars) total += bytes(row)
  for (const row of records.templates) total += bytes(row)
  await scanCopies(store, items, signal, (index, frame) => {
    total += bytes(items[index]) + bytes(frame)
  })
  return total
}

export async function createBackup(
  store: CollectionStore,
  items: Work[],
  records: Records,
  linked: boolean,
  signal: AbortSignal,
) {
  const created = Date.now()
  const empty = (): Archive => ({
    format: archiveFormat,
    version: 2,
    created,
    works: [],
    templates: [],
    editions: [],
    stars: [],
  })
  const parts: { blob: Blob; count: number }[] = []
  let archive = empty()
  const overhead = new Blob([JSON.stringify(archive)]).size
  let bytes = overhead
  function flush() {
    if (!count(archive)) return
    const blob = new Blob([JSON.stringify(archive)], { type: 'application/json;charset=utf-8' })
    if (blob.size > limit) throw Error(tooLarge)
    parts.push({ blob, count: count(archive) })
    archive = empty()
    bytes = overhead
  }
  // Split between records only. Every part is independently restorable and
  // includes the same timestamp. Count commas and escaped UTF-8 bytes too.
  function append<K extends keyof Contents>(group: K, record: Contents[K][number]) {
    signal.throwIfAborted()
    const size = new Blob([JSON.stringify(record)]).size
    if (size + overhead > limit) throw Error('单条记录超过 64 MiB，无法完整备份。')
    if (count(archive) >= 5000 || bytes + size + (archive[group].length ? 1 : 0) > limit) flush()
    bytes += size + (archive[group].length ? 1 : 0)
    const rows: Contents[K][number][] = archive[group]
    rows.push(record)
  }
  await scanCopies(store, items, signal, (index, frame) => {
    const work = items[index]
    append('works', { work: linked ? work : detachWork(work), frame })
  })
  for (const record of records.templates) append('templates', record)
  for (const record of records.editions) append('editions', record)
  for (const record of records.stars) append('stars', record)
  flush()
  if (!parts.length) throw Error('请先选择要备份的内容。')
  return { created, parts }
}

function parse(raw: string): Archive {
  let file: Archive
  try {
    file = JSON.parse(raw)
  } catch {
    throw Error(bad)
  }
  if (file?.format !== archiveFormat || file.version !== 2)
    throw Error('不支持这种文件，请使用画页导出的 JSON 备份。')
  const fields = ['format', 'version', 'created', 'works', 'templates', 'editions', 'stars']
  if (Object.keys(file).some(field => !fields.includes(field))) throw Error(bad)
  if (
    !Array.isArray(file.stars) ||
    !validDate(file.created) ||
    !Array.isArray(file.works) ||
    !Array.isArray(file.editions) ||
    !Array.isArray(file.templates) ||
    !count(file)
  )
    throw Error(bad)
  if (count(file) > 5000) throw Error(tooLarge)
  return file
}

const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// The host does not promise a stable enumeration order.
export function sameRecords<T>(before: T[], after: T[]) {
  if (before.length !== after.length) return false
  const records = new Set(before.map(item => JSON.stringify(item)))
  return after.every(item => records.delete(JSON.stringify(item)))
}

export async function checkSelection(
  store: CollectionStore,
  works: Work[],
  damaged: number | undefined,
  selected: Partial<Records>,
  recordsRevision: number,
  signal: AbortSignal,
) {
  const current = await store.listWithStatus(false)
  const byId = new Map(current.works.map(work => [work.id, work]))
  if (
    (damaged !== undefined && (current.damaged !== damaged || current.works.length !== works.length)) ||
    works.some(work => workVersion(work) !== workVersion(byId.get(work.id)))
  )
    throw Error('作品库已变化，请核对作品后重新导出。')
  // A matching revision covers the complete inventory, including empty
  // groups. On an unrelated edit, only refetch the selected groups.
  if (current.revision !== recordsRevision && (selected.templates || selected.editions || selected.stars)) {
    const { revision, records } = await inventory(store, signal, selected)
    if (
      revision !== current.revision ||
      (selected.templates && !sameRecords(selected.templates, records.templates)) ||
      (selected.editions && !sameRecords(selected.editions, records.editions)) ||
      (selected.stars && !sameRecords(selected.stars, records.stars))
    )
      throw Error(changed)
  }
  await checkRevision(store, current.revision, signal)
}

export async function planRestore(
  store: CollectionStore,
  file: File,
  engine: RenderModule,
  signal: AbortSignal,
): Promise<RestorePlan> {
  if (file.size > limit) throw Error(tooLarge)
  const input = parse(await file.text())
  signal.throwIfAborted()
  const { works: saved, occupied, revision } = await store.restoreIndex(signal)
  const existing = await recordsAtRevision(store, signal, {
    templates: input.templates.length ? input.templates : undefined,
    editions: input.editions.length ? input.editions : undefined,
    stars: input.stars.length ? input.stars : undefined,
  })
  if (revision !== existing.revision) throw Error(changed)
  const savedEntries = new Map<string, VaultEntry>(existing.entries.map(entry => [key(entry), entry]))
  // Large restores parse detached card trees. Yield between small groups
  // so closing the view or switching to a bot can cancel the preview.
  let last = performance.now()
  async function checkpoint() {
    if (performance.now() - last > 40) {
      await new Promise(resolve => setTimeout(resolve, 0))
      last = performance.now()
    }
    signal.throwIfAborted()
  }
  const ids = new Set<string>()
  const result: RestorePlan = { created: input.created, rows: [], works: [], writes: [], revision }
  function claim(key: string) {
    if (ids.has(key)) throw Error('文件中有重复标识，请重新导出。')
    ids.add(key)
  }
  function stage<T>(
    label: string,
    destination: VaultKey,
    row: T,
    clean: (value: T, engine: RenderModule) => T,
  ) {
    const target = key(destination)
    claim(target)
    const prior = savedEntries.get(target)
    if (!prior) {
      result.writes.push({ ...destination, op: 'put', value: row })
      result.rows.push({ label, state: '新增' })
      return
    }
    let same = false
    try {
      same = equal(row, clean(prior.value as T, engine))
    } catch {
      // Never restore over a damaged record, even when the key looks valid.
    }
    result.rows.push({ label, state: same ? '相同' : '冲突' })
  }
  function cleanFrame(value: CardFrame) {
    return plainFrame(engine, snapshot(value)).frame
  }
  const compare: (Artwork & { row: RestorePlan['rows'][number] })[] = []
  const byId = new Map(saved.map(work => [work.id, work]))
  const sources = workIndex(saved)
  for (const item of input.works) {
    await checkpoint()
    if (!item) throw Error(bad)
    const work = metadata(item.work)
    claim(work.id)
    const frame = cleanFrame(item.frame)
    const label = '作品 · ' + work.title
    const conflict = byId.get(work.id)
    if (conflict || occupied(work) || sources.has(work)) {
      const row: RestorePlan['rows'][number] = { label, state: '冲突' }
      result.rows.push(row)
      if (conflict && equal(conflict, work)) compare.push({ work: conflict, frame, row })
    } else {
      sources.add(work)
      result.works.push({ work, frame })
      result.rows.push({ label, state: '新增' })
    }
  }
  await scanCopies(
    store,
    compare.map(item => item.work),
    signal,
    async (i, body) => {
      await checkpoint()
      try {
        if (equal(cleanFrame(body), compare[i].frame)) compare[i].row.state = '相同'
      } catch {
        // An unreadable stored copy remains a conflict. Never replace it.
      }
    },
    revision,
  )
  for (const value of input.templates) {
    await checkpoint()
    const t = cleanTemplate(value, engine)
    stage('模板 · ' + t.name, { namespace: 'templates', id: t.id }, t, cleanTemplate)
  }
  for (const value of input.editions) {
    await checkpoint()
    if (!value || !digest(value.scope)) throw Error(bad)
    const row = cleanEdition(value.record, engine)
    const title = '期次 · ' + editionTitle(row.title, row.issue, row.branch)
    stage(title, { namespace: 'editions', scope: value.scope, id: row.id }, row, cleanEdition)
  }
  for (const item of input.stars) {
    await checkpoint()
    if (!item) throw Error(bad)
    const value = star(item.scope, item.id)
    stage('星标 · ' + value.id, { namespace: 'stars', ...value }, true, flag => flag)
  }
  await checkRevision(store, revision, signal)
  return result
}

// All work indexes, frames and other records share one conditional commit.
// A stale preview must be reviewed again, never replayed on a new revision.
export async function restore(store: CollectionStore, plan: RestorePlan, signal: AbortSignal) {
  signal.throwIfAborted()
  if (!plan.works.length && !plan.writes.length) return
  await checkRevision(store, plan.revision, signal)
  await store.addMany(plan.works, signal, { revision: plan.revision, changes: plan.writes })
}
