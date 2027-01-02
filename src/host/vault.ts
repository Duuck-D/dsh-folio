import { createHash, randomBytes } from 'node:crypto'
import { chmodSync, closeSync, lstatSync, openSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync, type SQLOutputValue, type StatementSync } from 'node:sqlite'
import {
  vaultNamespaces,
  type VaultCommitResult,
  type VaultEntry,
  type VaultKey,
  type VaultNamespace,
  type VaultReadResult,
} from '../core/vault.ts'
import { fingerprint } from '../core/fingerprint.ts'
import { codeOf, fail, Problem, storageDirectory } from './files.ts'

// A restore may contain 5,000 artwork / frame pairs and 64 MiB of JSON.
// Library limits apply to the final state, so replacing a full row still works.
const MiB = 1024 * 1024
const maxBatch = 12_000
const maxBatchBytes = 80 * MiB
const maxRows = 20_000
const maxBytes = 256 * MiB
const keyFields = ['namespace', 'scope', 'id']
type Fields = Record<string, unknown>
type Row = Record<string, SQLOutputValue>

function check(ok: unknown): asserts ok {
  if (!ok) fail('invalid', '画页存储请求格式不正确，请刷新后重试。')
}

function available(ok: unknown): asserts ok {
  if (!ok) fail('storage', '无法安全访问画页数据，请检查 DSH 主机的存储目录和权限。')
}

function limit(ok: boolean) {
  if (!ok)
    fail('too-large', '画页存储已超限。每个作品库最多 256 MiB、20,000 条存储记录。请减少内容或缩小恢复范围。')
}

function active(signal?: AbortSignal) {
  if (signal?.aborted) fail('cancelled', '已取消此次操作。')
}

function object(value: unknown, allowed: string[]) {
  check(value !== null && typeof value === 'object' && !Array.isArray(value))
  const proto = Object.getPrototypeOf(value)
  check(proto === Object.prototype || proto === null)
  for (const field of Object.keys(value)) {
    check(allowed.includes(field) && 'value' in Object.getOwnPropertyDescriptor(value, field)!)
  }
  return value as Fields
}

function token(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,120}$/.test(value)
}

function digest(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(value)
}

function validScope(space: VaultNamespace, scope: unknown, list = false) {
  if (scope === undefined && list) return
  check(space === 'editions' || space === 'stars' ? digest(scope) : scope === undefined)
}

function namespace(value: unknown) {
  check(vaultNamespaces.includes(value as VaultNamespace))
  return value as VaultNamespace
}

function key(input: Fields, seen: Set<string>): VaultKey {
  const space = namespace(input.namespace)
  const { scope, id } = input
  validScope(space, scope)
  check(token(id) && (scope === undefined || typeof scope === 'string'))
  if (space === 'works' || space === 'frames') check(/^[0-9a-f]{32}$/.test(id))
  else if (space === 'stars') check(digest(id))
  else check(id.length <= 80)
  const label = [space, scope, id].join(':')
  check(!seen.has(label))
  seen.add(label)
  return scope === undefined ? { namespace: space, id } : { namespace: space, scope, id }
}

function boundedList(input: unknown): unknown[] {
  check(Array.isArray(input))
  limit(input.length <= maxBatch)
  return input
}

const positive = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0
const timestamp = (v: unknown): v is number => positive(v) && v <= 8_640_000_000_000_000
const text = (v: unknown, max: number, required = false) =>
  typeof v === 'string' && v.length <= max && (!required || !!v.trim())

function labels(items: unknown, count: number, size: number) {
  check(Array.isArray(items) && items.length <= count && [...items].every(s => text(s, size, true)))
}

function workIndex(target: VaultKey, value: unknown, metadata: unknown) {
  const index = object(metadata, ['work', 'digest', 'check'])
  const work = object(index.work, [
    'id',
    'key',
    'revision',
    'created',
    'updated',
    'title',
    'category',
    'tags',
    'summary',
    'metrics',
    'sourceName',
    'origin',
    'series',
    'issue',
    'branch',
    'parent',
    'designFrom',
    'designParent',
    'designOrigin',
  ])
  check(work.id === target.id && token(value) && work.key === value && positive(work.revision))
  check(timestamp(work.created) && timestamp(work.updated) && work.updated >= work.created)
  check(
    text(work.title, 80, true) &&
      text(work.category, 24) &&
      text(work.summary, 320) &&
      text(work.sourceName, 60),
  )
  labels(work.tags, 12, 24)
  labels(work.metrics, 32, 120)
  for (const origin of [work.origin, work.designOrigin]) {
    if (origin === undefined) continue
    const ref = object(origin, ['scope', 'node', 'stamp', 'edition'])
    check(token(ref.scope) && Object.values(ref).every(v => v === undefined || token(v)))
  }
  for (const v of [work.designParent, work.designFrom]) check(v === undefined || token(v))
  check(work.issue === undefined || positive(work.issue))
  check(work.series === undefined || (work.origin && work.issue && token(work.series)))
  check(work.branch === undefined || (work.series && positive(work.branch)))
  check(work.parent === undefined || (work.series && token(work.parent)))
  check(digest(index.digest) && index.check === fingerprint(JSON.stringify([work, index.digest])))
  return index.digest
}

function layout(value: Fields) {
  check(text(value.override, 512))
  if (value.personal === undefined) return
  const { label, css } = object(value.personal, ['label', 'css'])
  check(text(label, 512) && typeof css === 'string' && css.length <= MiB)
  check(!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(css))
}

// Accept only the data shapes rendered by the plugin. Card HTML stays an
// opaque string here. The renderer must still sanitize it before display.
function validateValue(target: VaultKey, value: unknown, metadata: unknown) {
  if (target.namespace === 'works') return workIndex(target, value, metadata)
  check(metadata === undefined)
  if (target.namespace === 'stars') {
    check(value === true)
    return null
  }
  if (target.namespace === 'frames') {
    const frame = object(value, ['source', 'page', 'streaming', 'override', 'personal'])
    check(frame.page === false && frame.streaming === false && text(frame.source, 64 * MiB, true))
    layout(frame)
    return fingerprint(JSON.stringify(frame))
  }
  if (target.namespace === 'templates') {
    const t = object(value, ['id', 'created', 'name', 'category', 'source'])
    check(t.id === target.id && timestamp(t.created) && text(t.name, 48, true) && text(t.category, 24))
    check(text(t.source, 64 * MiB, true))
    return null
  }
  const e = object(value, [
    'id',
    'created',
    'source',
    'title',
    'summary',
    'override',
    'personal',
    'series',
    'issue',
    'origin',
    'template',
    'parent',
    'parentIssue',
    'rootIssue',
    'branch',
  ])
  check(e.id === target.id && timestamp(e.created) && text(e.source, 64 * MiB, true))
  check(text(e.title, 160) && text(e.summary, 320) && token(e.series) && e.series.length <= 80)
  check(positive(e.issue) && e.issue <= 999_999_999 && (e.template === undefined || text(e.template, 48)))
  check(e.parent === undefined || (token(e.parent) && e.parent.length <= 80 && e.parent !== e.id))
  check(e.parentIssue === undefined || (positive(e.parentIssue) && e.parentIssue + 1 === e.issue))
  check((e.rootIssue === undefined || positive(e.rootIssue)) && (e.branch === undefined || positive(e.branch)))
  if (e.origin !== undefined) {
    const origin = object(e.origin, ['node', 'stamp'])
    check(Object.values(origin).every(v => v === undefined || digest(v)))
  }
  layout(e)
  return null
}

function encode(value: unknown, max: number) {
  const json = JSON.stringify(value)
  limit(Buffer.byteLength(json) <= max)
  return json
}

function changes(input: unknown, signal?: AbortSignal) {
  let bytes = 0
  const seen = new Set<string>()
  const ops = []
  for (const raw of boundedList(input)) {
    active(signal)
    const item = object(raw, [...keyFields, 'op', 'value', 'metadata'])
    const target = key(item, seen)
    if (item.op === 'delete') {
      check(!('value' in item) && !('metadata' in item))
      ops.push({ ...target, op: 'delete' as const })
    } else {
      check(item.op === 'put' && item.value !== undefined)
      const checksum = validateValue(target, item.value, item.metadata)
      const value = encode(item.value, 64 * MiB)
      const metadata = item.metadata === undefined ? null : encode(item.metadata, 64 * 1024)
      const size = Buffer.byteLength(value) + Buffer.byteLength(metadata ?? '')
      bytes += size
      limit(bytes <= maxBatchBytes)
      ops.push({ ...target, op: 'put' as const, value, metadata, size, checksum })
    }
  }
  check(ops.length > 0)
  return ops
}

function secureFiles(file: string) {
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    const entry = file + suffix
    const stat = lstatSync(entry, { throwIfNoEntry: false })
    if (!stat && suffix) continue
    available(stat && stat.isFile() && stat.nlink === 1)
    if (process.platform !== 'win32') {
      available(stat.uid === process.getuid?.())
      if (stat.mode & 0o077) chmodSync(entry, 0o600)
    }
  }
}

// Extend a v1 library inside the opening write transaction. The original
// tables stay readable and writable by older hosts. Their statements also
// run these triggers before advancing the global revision at commit time.
function installUsage(db: DatabaseSync) {
  db.exec(`
    CREATE INDEX IF NOT EXISTS work_keys ON entries(value) WHERE namespace='works';
    CREATE INDEX IF NOT EXISTS entry_keys ON entries(namespace, scope, id) WHERE namespace<>'works';
    CREATE TABLE IF NOT EXISTS entry_usage (
      namespace TEXT PRIMARY KEY, records INTEGER NOT NULL CHECK(records>=0),
      bytes INTEGER NOT NULL CHECK(bytes>=0), changed INTEGER NOT NULL CHECK(changed>=0)
    ) STRICT, WITHOUT ROWID;
  `)
  const complete =
    db
      .prepare(
        `
    SELECT count(*) AS n FROM sqlite_schema WHERE type='trigger' AND tbl_name='entries'
      AND name IN ('usage_INSERT','usage_UPDATE','usage_DELETE')
  `,
      )
      .get()?.n === 3
  if (complete && db.prepare('SELECT count(*) AS n FROM entry_usage').get()?.n === vaultNamespaces.length)
    return
  // Keep a row even for an empty namespace. Deleting its last entry must
  // invalidate cached data just like inserting its first.
  const seed = db.prepare(`
    INSERT INTO entry_usage SELECT ?, count(*), coalesce(sum(bytes), 0),
      (SELECT revision FROM metadata WHERE singleton=1) FROM entries WHERE namespace=?
  `)
  db.exec('DELETE FROM entry_usage')
  for (const name of vaultNamespaces) seed.run(name, name)
  for (const [event, row, records, bytes] of [
    ['INSERT', 'NEW', '+1', '+NEW.bytes'],
    ['DELETE', 'OLD', '-1', '-OLD.bytes'],
    ['UPDATE', 'NEW', '+0', '+NEW.bytes-OLD.bytes'],
  ]) {
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS usage_${event} AFTER ${event} ON entries BEGIN
        UPDATE entry_usage SET records=records${records}, bytes=bytes${bytes},
          changed=(SELECT revision+1 FROM metadata WHERE singleton=1)
          WHERE namespace=${row}.namespace;
      END;
    `)
  }
}

function database(home: string) {
  available(typeof home === 'string' && path.isAbsolute(home))
  const folder = storageDirectory(home)
  const file = path.join(folder, 'folio.sqlite3')
  try {
    closeSync(openSync(file, 'wx', 0o600))
  } catch (error) {
    if (codeOf(error) !== 'EEXIST') throw error
  }
  secureFiles(file)
  const original = lstatSync(file, { bigint: true })
  function verifyLocation() {
    available(storageDirectory(home) === folder)
    const current = lstatSync(file, { bigint: true })
    available(current.dev === original.dev && current.ino === original.ino)
    secureFiles(file)
  }
  const db = new DatabaseSync(file, { timeout: 2000, defensive: true })
  try {
    db.exec(
      'PRAGMA trusted_schema=OFF; PRAGMA synchronous=FULL; PRAGMA temp_store=MEMORY; PRAGMA secure_delete=ON',
    )
    db.exec('BEGIN IMMEDIATE')
    const schema = db.prepare('PRAGMA user_version').get()?.user_version
    available(schema === 0 || schema === 1)
    if (schema === 0) {
      db.exec(
        'CREATE TABLE metadata (singleton INTEGER PRIMARY KEY CHECK (singleton = 1), libraryId TEXT NOT NULL,' +
          ' revision INTEGER NOT NULL CHECK (revision >= 0)) STRICT;' +
          'CREATE TABLE entries (namespace TEXT NOT NULL, scope TEXT NOT NULL, id TEXT NOT NULL,' +
          ' bytes INTEGER NOT NULL, checksum TEXT, metadata TEXT, value TEXT NOT NULL,' +
          ' PRIMARY KEY (namespace, scope, id)) STRICT, WITHOUT ROWID;' +
          'PRAGMA user_version=1',
      )
      // An opaque, persistent instance marker catches stale tabs. It grants
      // no access and contains no information about the host or its users.
      db.prepare('INSERT INTO metadata VALUES (1, ?, 0)').run(randomBytes(32).toString('hex'))
    }
    // Independent of the user-editable library, its revision and exported backups.
    // Existing v1 databases and older clients keep using the same entries schema.
    db.exec('CREATE TABLE IF NOT EXISTS managed_sessions (digest TEXT PRIMARY KEY) STRICT, WITHOUT ROWID')
    const libraryId = db.prepare('SELECT libraryId FROM metadata WHERE singleton=1').get()?.libraryId
    available(typeof libraryId === 'string' && /^[a-f0-9]{64}$/.test(libraryId))
    installUsage(db)
    db.exec('COMMIT')
    return { db, libraryId, verifyLocation }
  } catch (error) {
    db.close()
    throw error
  }
}

function safe<T>(task: () => T): T {
  try {
    return task()
  } catch (error) {
    if (error instanceof Problem) throw error
    // Native SQLite and fs errors can contain the path to the DSH home.
    return fail('storage', '无法访问画页数据，请检查 DSH 主机的可用空间和目录权限后重试。')
  }
}

export function openVault(dshHome: string) {
  const { db, libraryId, verifyLocation } = safe(() => database(dshHome))
  const match = ' WHERE namespace=? AND scope=? AND id=?'
  const columns = 'SELECT namespace, scope, id, metadata'
  // Fixed SQL shapes only. Neither keys nor namespace names become SQL.
  const statements = new Map<string, StatementSync>()
  function statement(sql: string) {
    let prepared = statements.get(sql)
    if (!prepared) {
      prepared = db.prepare(sql)
      statements.set(sql, prepared)
    }
    return prepared
  }
  function revision() {
    const current = statement('SELECT revision FROM metadata WHERE libraryId=? AND singleton=1').get(
      libraryId,
    )?.revision
    available(typeof current === 'number' && Number.isSafeInteger(current) && current >= 0)
    return current
  }

  // A read returns its data and revision from the same SQLite snapshot. Writers
  // acquire the database lock before comparing the library revision. Never
  // await inside this section or publish success before the commit completes.
  function transaction<T>(write: boolean, signal: AbortSignal | undefined, task: () => T) {
    return safe(() => {
      active(signal)
      if (!db.isOpen) fail('closed', '画页已停止。')
      verifyLocation()
      db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
      try {
        const result = task()
        active(signal)
        db.exec('COMMIT')
        return result
      } catch (error) {
        if (db.isTransaction) db.exec('ROLLBACK')
        throw error
      }
    })
  }

  function read(request: unknown, signal?: AbortSignal): VaultReadResult {
    const input = object(request, ['op', 'keys', 'namespace', 'scope', 'values'])
    return transaction(false, signal, () => {
      const entries: VaultEntry[] = []
      function add(row: Row) {
        active(signal)
        const entry: VaultEntry = { namespace: namespace(row.namespace), id: String(row.id) }
        if (row.scope) entry.scope = String(row.scope)
        if (typeof row.metadata === 'string') entry.metadata = JSON.parse(row.metadata)
        if (typeof row.value === 'string') entry.value = JSON.parse(row.value)
        entries.push(entry)
      }
      const version = revision()
      if (input.op === 'revision') {
        object(input, ['op'])
        const domains = { works: 0, templates: 0, editions: 0, stars: 0 }
        const usage = statement('SELECT namespace, changed FROM entry_usage').all()
        available(usage.length === vaultNamespaces.length)
        for (const row of usage) {
          const name = namespace(row.namespace)
          const group = name === 'frames' ? 'works' : name
          available(typeof row.changed === 'number' && row.changed >= 0 && row.changed <= version)
          domains[group] = Math.max(domains[group], row.changed)
        }
        return { revision: version, entries, domains }
      } else if (input.op === 'list') {
        object(input, ['op', 'namespace', 'scope', 'values'])
        const { scope, values } = input
        const space = namespace(input.namespace)
        validScope(space, scope, true)
        check(scope === undefined || typeof scope === 'string')
        check(values === undefined || typeof values === 'boolean')
        // Only works carry metadata. A covering index keeps the frame
        // inventory independent of the size of the artwork bodies.
        const sql =
          !values && space !== 'works'
            ? "SELECT namespace, scope, id FROM entries WHERE namespace=? AND namespace<>'works'"
            : columns + (values ? ', value' : '') + ' FROM entries WHERE namespace=?'
        const rows =
          scope === undefined
            ? statement(sql + ' ORDER BY scope, id').iterate(space)
            : statement(sql + ' AND scope=? ORDER BY id').iterate(space, scope)
        for (const row of rows) add(row)
      } else {
        check(input.op === 'get')
        object(input, ['op', 'keys'])
        const get = statement(columns + ', value FROM entries' + match)
        const seen = new Set<string>()
        for (const item of boundedList(input.keys)) {
          const { namespace, scope, id } = key(object(item, keyFields), seen)
          const row = get.get(namespace, scope ?? '', id)
          if (row) add(row)
        }
      }
      return { revision: version, entries }
    })
  }

  function commit(request: unknown, signal?: AbortSignal): VaultCommitResult {
    active(signal)
    const input = object(request, ['revision', 'changes'])
    const expected = input.revision
    check(typeof expected === 'number' && Number.isSafeInteger(expected) && expected >= 0)
    const ops = changes(input.changes, signal)
    return transaction(true, signal, () => {
      const version = revision()
      if (version !== expected) return { revision: version, conflict: true }
      limit(Number.isSafeInteger(version + 1))
      const remove = statement('DELETE FROM entries' + match)
      const put = statement(
        'INSERT INTO entries (namespace, scope, id, bytes, checksum, metadata, value) VALUES (?, ?, ?, ?, ?, ?, ?)' +
          ' ON CONFLICT(namespace, scope, id) DO UPDATE SET bytes=excluded.bytes, checksum=excluded.checksum, metadata=excluded.metadata, value=excluded.value',
      )
      const touched = new Set<string>()
      for (const op of ops) {
        active(signal)
        const args = [op.namespace, op.scope ?? '', op.id]
        if (op.op === 'delete') remove.run(...args)
        else put.run(...args, op.size, op.checksum, op.metadata, op.value)
        if (op.namespace === 'works' || op.namespace === 'frames') touched.add(op.id)
      }
      // Validate the final state. Either half can arrive first, and two
      // works may swap keys in a single batch. An immediate unique index
      // would reject that valid intermediate state.
      if (touched.size) {
        const pair = statement(
          "SELECT checksum FROM entries WHERE namespace IN ('works','frames') AND scope='' AND id=?",
        )
        for (const id of touched) {
          active(signal)
          const rows = pair.all(id)
          check(
            !rows.length ||
              (rows.length === 2 && rows[0].checksum !== null && rows[0].checksum === rows[1].checksum),
          )
        }
        const duplicate = statement(
          "SELECT 1 FROM entries WHERE namespace='works' AND value=? AND id<>? LIMIT 1",
        )
        for (const op of ops) {
          if (op.namespace === 'works' && op.op === 'put' && duplicate.get(op.value, op.id))
            fail('duplicate', '已在作品库中，可直接编辑。')
        }
      }
      const used = statement(
        'SELECT count(*) AS groups, sum(records) AS count, sum(bytes) AS total FROM entry_usage',
      ).get()!
      available(used.groups === vaultNamespaces.length)
      limit(Number(used.count) <= maxRows && Number(used.total) <= maxBytes)
      const update = statement(
        'UPDATE metadata SET revision=? WHERE singleton=1 AND libraryId=? AND revision=?',
      )
      available(update.run(version + 1, libraryId, version).changes === 1)
      return { revision: version + 1, conflict: false }
    })
  }

  function managed(id: string, next?: boolean) {
    // Store no account, preset, message, or raw session identifier. Different
    // instances use independent random library IDs even for the same session.
    const digest = createHash('sha256').update(libraryId).update(id).digest('hex')
    return transaction(next !== undefined, undefined, () => {
      if (next === true) statement('INSERT OR IGNORE INTO managed_sessions VALUES (?)').run(digest)
      if (next === false) statement('DELETE FROM managed_sessions WHERE digest=?').run(digest)
      return next ?? !!statement('SELECT 1 FROM managed_sessions WHERE digest=?').get(digest)
    })
  }
  return {
    libraryId,
    managed,
    read,
    commit,
    close() {
      statements.clear()
      if (db.isOpen) db.close()
    },
  }
}
