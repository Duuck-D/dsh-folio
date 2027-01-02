import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { link, lstat, mkdir, mkdtemp, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { openVault } from '../lib/index.js'

const template = (id = 't1', source = '<div>正文</div>') => ({
  op: 'put',
  namespace: 'templates',
  id,
  value: { id, created: 1, name: '模板', category: '', source },
})
const star = (id = 'aa-bb', scope = 'c-d') => ({ op: 'put', namespace: 'stars', scope, id, value: true })
const edition = {
  op: 'put',
  namespace: 'editions',
  scope: 'c-d',
  id: 'e1',
  value: {
    id: 'e1',
    created: 2,
    source: '<div>本期</div>',
    title: '周刊',
    summary: '',
    series: 's',
    issue: 3,
    parent: 'e0',
    parentIssue: 2,
    rootIssue: 1,
    override: '',
    origin: { node: 'a-b' },
  },
}
const revision = { op: 'revision' }
const list = (namespace, values = false) => ({ op: 'list', namespace, values })
const readOne = (namespace, id, scope) => ({ op: 'get', keys: [{ namespace, id, scope }] })
const batch = (revision, ...changes) => ({ revision, changes })

async function fixture(t) {
  const home = await mkdtemp(path.join(tmpdir(), '画页 vault-'))
  const folder = path.join(home, 'storages', 'dsh-folio')
  const file = path.join(folder, 'folio.sqlite3')
  const opened = new Set()
  t.after(async () => {
    for (const db of opened) db.close()
    await rm(home, { force: true, recursive: true, maxRetries: 5, retryDelay: 100 })
  })
  return {
    home,
    folder,
    file,
    open() {
      const vault = openVault(home)
      opened.add(vault)
      return vault
    },
  }
}

test('同一 DSH 数据目录共享资料与版本，重启后库标识不变，不同目录互相独立', async t => {
  const { open, file, folder } = await fixture(t)
  const db = open()
  assert.deepEqual(db.read(revision), {
    revision: 0,
    entries: [],
    domains: { works: 0, templates: 0, editions: 0, stars: 0 },
  })
  assert.deepEqual(db.commit(batch(0, template(), edition, star(), star('aa-bb', 'other-1'))), {
    revision: 1,
    conflict: false,
  })
  const shared = open()
  assert.match(db.libraryId, /^[a-f0-9]{64}$/)
  assert.equal(shared.libraryId, db.libraryId)
  assert.equal(shared.read(list('templates')).revision, 1)
  assert.equal(shared.read(list('stars')).entries.length, 2)
  shared.close()
  const separate = (await fixture(t)).open()
  assert.notEqual(separate.libraryId, db.libraryId)
  assert.deepEqual(separate.read(list('templates', true)), { revision: 0, entries: [] })
  assert.deepEqual(separate.read(readOne('stars', 'aa-bb', 'c-d')).entries, [])
  separate.commit(batch(0, template('t1', '<b>另一实例</b>')))
  db.close()
  db.close()
  assert.throws(() => db.read(revision), { code: 'closed' })
  const next = open()
  assert.equal(next.libraryId, db.libraryId)
  assert.deepEqual(next.read(list('templates')).entries, [{ namespace: 'templates', id: 't1' }])
  assert.equal(next.read(readOne('templates', 't1')).entries[0].value.source, template().value.source)
  assert.equal(separate.read(list('templates', true)).entries[0].value.source, '<b>另一实例</b>')
  assert.deepEqual(next.read(list('editions', true)).entries[0].value, edition.value)
  assert.equal(next.read(list('stars')).entries.length, 2)
  assert.equal(next.read({ ...list('stars'), scope: 'c-d' }).entries.length, 1)
  assert.deepEqual(
    next.read({
      op: 'get',
      keys: [
        { namespace: 'stars', id: 'aa-bb', scope: 'c-d' },
        { namespace: 'templates', id: 'absent' },
      ],
    }).entries,
    [{ namespace: 'stars', id: 'aa-bb', scope: 'c-d', value: true }],
  )
  assert.equal(next.commit(batch(1, { op: 'delete', namespace: 'templates', id: 't1' })).revision, 2)
  assert.deepEqual(next.read(list('templates')).entries, [])
  assert.equal(separate.read(list('templates')).entries.length, 1)
  next.close()
  const stored = new DatabaseSync(file, { readOnly: true })
  try {
    const columns = name =>
      stored
        .prepare('SELECT name FROM pragma_table_info(?) ORDER BY cid')
        .all(name)
        .map(row => row.name)
    assert.deepEqual(columns('metadata'), ['singleton', 'libraryId', 'revision'])
    assert.deepEqual(columns('entries'), ['namespace', 'scope', 'id', 'bytes', 'checksum', 'metadata', 'value'])
    assert.equal(stored.prepare('PRAGMA integrity_check').get().integrity_check, 'ok')
  } finally {
    stored.close()
  }
  if (process.platform !== 'win32') {
    assert.equal((await lstat(folder)).mode & 0o777, 0o700)
    assert.equal((await lstat(file)).mode & 0o777, 0o600)
  }
})

test('首次并发创建只产生一个库标识，同时提交只有一个成功，冲突不会覆盖', async t => {
  const { open, home } = await fixture(t)
  const module = new URL('../lib/index.js', import.meta.url).href
  const program = [
    'const {openVault} = await import(process.argv[1])',
    'const db = openVault(process.argv[2])',
    'const result = db.commit(JSON.parse(process.argv[3]))',
    'db.close()',
    'console.log(JSON.stringify({...result, libraryId:db.libraryId}))',
  ].join('\n')
  const attempt = async id => {
    const args = ['--input-type=module', '-e', program, module, home, JSON.stringify(batch(0, template(id)))]
    const { stdout } = await promisify(execFile)(process.execPath, args, { windowsHide: true })
    return JSON.parse(stdout)
  }
  const results = await Promise.all([attempt('left'), attempt('right')])
  assert.deepEqual(results.map(r => r.conflict).sort(), [false, true])
  assert.deepEqual(
    results.map(r => r.revision),
    [1, 1],
  )
  const a = open()
  const b = open()
  assert.equal(results[0].libraryId, results[1].libraryId)
  assert.equal(a.libraryId, results[0].libraryId)
  const snapshot = a.read(list('templates'))
  assert.equal(snapshot.entries.length, 1)
  assert.deepEqual(b.read(list('templates')), snapshot)
  assert.deepEqual(b.commit(batch(0, star())), { revision: 1, conflict: true })
  assert.deepEqual(a.read(list('stars')).entries, [])
  assert.deepEqual(b.commit(batch(1, star())), { revision: 2, conflict: false })
  assert.equal(a.read(revision).revision, 2)
})

test('拒绝客户端指定库、未知字段、危险路径、错配标识、超长文本与非法快照', async t => {
  const db = (await fixture(t)).open()
  const put = template()
  const bad = [
    { ...put, libraryId: 'other' },
    { ...put, path: '/tmp' },
    { ...put, id: '../x' },
    { ...put, scope: 'a-b' },
    { ...put, id: 'x'.repeat(81) },
    { ...put, namespace: 'accounts' },
    { ...put, op: 'clear' },
    { ...put, value: null },
    { ...put, value: { ...put.value, id: 'other' } },
    { ...put, value: { ...put.value, created: -1 } },
    { ...put, value: { ...put.value, name: 'a'.repeat(49) } },
    { ...put, value: { ...put.value, source: '   ' } },
    { ...put, value: { ...put.value, path: 'x' } },
    { ...put, metadata: {} },
    { ...put, op: 'delete' },
    { ...star(), value: 'true' },
    star('x', 'foo'),
    { ...edition, scope: '../' },
    { ...edition, value: { ...edition.value, parent: 'e1' } },
    { ...edition, value: { ...edition.value, origin: { live: true } } },
    { ...edition, value: { ...edition.value, personal: { css: 'url(https://example.invalid)', label: '' } } },
  ]
  for (const change of bad) assert.throws(() => db.commit(batch(0, change)), { code: 'invalid' })
  for (const request of [
    null,
    {},
    batch(-1, put),
    batch(0),
    batch(0, put, put),
    { ...batch(0, put), libraryId: 'other' },
  ])
    assert.throws(() => db.commit(request), { code: 'invalid' })
  for (const request of [
    null,
    { op: 'revision', libraryId: 'other' },
    { op: 'get', keys: [star()] },
    { ...list('stars'), scope: 'a/b' },
    list('all'),
    list('templates', 'true'),
    readOne('templates', 'd:\\x'),
    readOne('stars', 'a-b'),
  ])
    assert.throws(() => db.read(request), { code: 'invalid' })
  assert.equal(db.read(revision).revision, 0)
})

test('取消或批次后续校验失败时不残留部分写入，也不会推进版本', async t => {
  const db = (await fixture(t)).open()
  db.commit(batch(0, template()))
  const cancelled = AbortSignal.abort()
  assert.throws(() => db.read(revision, cancelled), { code: 'cancelled' })
  assert.throws(() => db.commit(batch(1, star()), cancelled), { code: 'cancelled' })
  const remove = { op: 'delete', namespace: 'templates', id: 't1' }
  const frame = { source: '<div>正文</div>', override: '', page: false, streaming: false }
  const orphan = { op: 'put', namespace: 'frames', id: 'a'.repeat(32), value: frame }
  assert.throws(() => db.commit(batch(1, remove, star(), orphan)), { code: 'invalid' })
  assert.deepEqual(db.read(list('stars')), { revision: 1, entries: [] })
  assert.equal(db.read(list('templates')).entries.length, 1)
  assert.equal(db.read(list('frames')).entries.length, 0)
  assert.equal(db.commit(batch(1, remove)).revision, 2)
})

test('整批恢复支持一万键，超出库配额时回滚', async t => {
  const db = (await fixture(t)).open()
  const rows = scope => Array.from({ length: 10_000 }, (_, i) => star(i.toString(36) + '-0', scope))
  assert.equal(db.commit({ revision: 0, changes: rows('a-b') }).revision, 1)
  assert.equal(db.commit({ revision: 1, changes: rows('c-d') }).revision, 2)
  assert.throws(() => db.commit(batch(2, template())), { code: 'too-large' })
  assert.throws(() => db.commit({ revision: 2, changes: Array(12_001).fill(star()) }), {
    code: 'too-large',
  })
  assert.deepEqual(db.read(list('templates')), { revision: 2, entries: [] })
  const remove = { op: 'delete', namespace: 'stars', scope: 'a-b', id: '0-0' }
  assert.equal(db.commit(batch(2, template(), remove)).revision, 3)
})

test('拒绝目录联接、数据库硬链接和未知版本，不覆盖外部文件', async t => {
  const { home, folder, file, open } = await fixture(t)
  const external = path.join(home, 'outside')
  await mkdir(external)
  await mkdir(path.dirname(folder))
  await symlink(external, folder, process.platform === 'win32' ? 'junction' : 'dir')
  assert.throws(open, error => ['storage', 'forbidden'].includes(error.code))
  await unlink(folder)
  await mkdir(folder)
  const target = path.join(external, 'target')
  await writeFile(target, '保留')
  await link(target, file)
  assert.throws(open, { code: 'storage' })
  assert.equal(await readFile(target, 'utf8'), '保留')
  await unlink(file)
  const future = new DatabaseSync(file)
  future.exec('PRAGMA user_version=99')
  future.close()
  const content = await readFile(file)
  assert.throws(open, { code: 'storage' })
  assert.deepEqual(await readFile(file), content)
})

test('打开库不改变 DSH 共享目录权限和其他插件文件，拒绝共享目录链接', async t => {
  const { home, open } = await fixture(t)
  const shared = path.join(home, 'storages')
  const outside = path.join(home, 'unrelated')
  await mkdir(outside)
  await symlink(outside, shared, process.platform === 'win32' ? 'junction' : 'dir')
  assert.throws(open, error => ['storage', 'forbidden'].includes(error.code))
  await assert.rejects(lstat(path.join(outside, 'dsh-folio')), { code: 'ENOENT' })
  await unlink(shared)
  await mkdir(shared, { mode: 0o755 })
  const mode = (await lstat(shared)).mode
  const sentinel = path.join(shared, 'sibling')
  await writeFile(sentinel, 'unchanged')
  open().commit(batch(0, template()))
  assert.equal((await lstat(shared)).mode, mode)
  assert.equal(await readFile(sentinel, 'utf8'), 'unchanged')
})

// The test producer and the server calculate these checks independently.
// The server must guard the association without returning the complete body on list.
function fingerprint(value) {
  const text = JSON.stringify(value)
  let a = 0x811c9dc5
  let b = 0x9e3779b9
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 16777619)
    b = Math.imul(b ^ text.charCodeAt(i), 2246822519)
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36)
}

function artwork(i, source = '<div>独立内容</div>', key = 'card-' + i) {
  const id = i.toString(16).padStart(32, '0')
  const work = {
    id,
    key,
    revision: 1,
    created: 1,
    updated: 1,
    title: '画页',
    category: '',
    tags: [],
    summary: '',
    metrics: [],
    sourceName: '',
  }
  const frame = { source, override: '', page: false, streaming: false }
  const digest = fingerprint(frame)
  return [
    {
      op: 'put',
      namespace: 'works',
      id,
      value: key,
      metadata: { work, digest, check: fingerprint([work, digest]) },
    },
    { op: 'put', namespace: 'frames', id, value: frame },
  ]
}

test('作品索引、去重键与正文一致，允许单独更名，拒绝错误正文和重复来源', async t => {
  const db = (await fixture(t)).open()
  const [index, body] = artwork(1)
  assert.equal(db.commit(batch(0, index, body)).revision, 1)
  const row = db.read(list('works')).entries[0]
  assert.deepEqual(row.metadata, index.metadata)
  assert.equal(row.value, undefined)
  assert.deepEqual(db.read(list('frames')).entries, [{ namespace: 'frames', id: index.id }])
  const { work, digest } = row.metadata
  work.title = '已更名'
  work.revision++
  row.metadata.check = fingerprint([work, digest])
  assert.equal(db.commit(batch(1, { ...index, metadata: row.metadata })).revision, 2)
  assert.throws(() => db.commit(batch(2, ...artwork(2, '冲突', work.key))), { code: 'duplicate' })
  const [, wrong] = artwork(1, '错配')
  assert.throws(() => db.commit(batch(2, wrong)), { code: 'invalid' })
  assert.equal(db.read(readOne('frames', index.id)).entries[0].value.source, body.value.source)
  assert.deepEqual(db.read(list('works')).entries, [row])
  const remove = [index, body].map(({ namespace, id }) => ({ op: 'delete', namespace, id }))
  assert.equal(db.commit(batch(2, ...remove)).revision, 3)
  assert.deepEqual(db.read(list('works')).entries, [])
  assert.deepEqual(db.read(list('frames')).entries, [])
})

test('单次恢复 64 MiB 的 5000 份作品和正文，重开后清单与抽样正文完整', async t => {
  const { open } = await fixture(t)
  const max = 64 * 1024 * 1024
  const count = 5000
  const changes = []
  // Size the compact backup without allocating a second 64 MiB string.
  const envelope = {
    format: 'dsh-folio-backup',
    version: 2,
    created: 1,
    works: [],
    templates: [],
    editions: [],
    stars: [],
  }
  let bytes = Buffer.byteLength(JSON.stringify(envelope)) + count - 1
  for (let i = 0; i < count; i++) {
    const size = i === count - 1 ? 0 : 13000
    const [index, body] = artwork(i, 'x'.repeat(size))
    bytes += Buffer.byteLength(JSON.stringify({ work: index.metadata.work, frame: body.value }))
    if (i === count - 1) changes.push(...artwork(i, 'y'.repeat(max - bytes)))
    else changes.push(index, body)
  }
  const db = open()
  assert.ok(bytes < max)
  assert.equal(bytes + Buffer.byteLength(changes.at(-1).value.source), max)
  assert.deepEqual(db.commit({ revision: 0, changes }), { revision: 1, conflict: false })
  db.close()
  const next = open()
  const rows = next.read(list('works'))
  assert.equal(rows.entries.length, count)
  assert.equal(rows.revision, 1)
  const all = next.read(list('frames'))
  assert.equal(all.entries.length, count)
  assert(all.entries.every(entry => !('value' in entry)))
  for (const i of [0, 2500, count - 1]) {
    const { id, value } = changes[2 * i + 1]
    assert.equal(next.read(readOne('frames', id)).entries[0].value.source, value.source)
  }
})

function inspectUsage(file) {
  const sql = new DatabaseSync(file, { readOnly: true })
  try {
    const expected = sql.prepare(
      'SELECT count(*) AS records, coalesce(sum(bytes),0) AS bytes FROM entries WHERE namespace=?',
    )
    const usage = sql.prepare('SELECT namespace, records, bytes FROM entry_usage').all()
    assert.equal(usage.length, 5)
    for (const { namespace, ...row } of usage) assert.deepEqual(row, { ...expected.get(namespace) })
    assert.equal(sql.prepare('PRAGMA user_version').get().user_version, 1)
    assert.equal(sql.prepare('PRAGMA integrity_check').get().integrity_check, 'ok')
  } finally {
    sql.close()
  }
}

test('升级已有库时保留资料、托管标记、库标识和修订号，旧版写入仍参与配额和分类修订', async t => {
  const { open, file } = await fixture(t)
  const prior = open()
  prior.commit(batch(0, template(), ...artwork(1), edition))
  prior.managed('bot-session', true)
  const before = prior.read(list('works', true))
  const libraryId = prior.libraryId
  prior.close()
  // Restore the exact v1 layout used before the usage table was introduced.
  const legacy = new DatabaseSync(file)
  try {
    legacy.exec(`
      DROP TRIGGER usage_INSERT; DROP TRIGGER usage_UPDATE; DROP TRIGGER usage_DELETE;
      DROP TABLE entry_usage; DROP INDEX work_keys; DROP INDEX entry_keys;
    `)
    const current = open()
    assert.equal(current.libraryId, libraryId)
    assert.deepEqual(current.read(list('works', true)), before)
    assert.equal(current.managed('bot-session'), true)
    assert.deepEqual(current.read(revision).domains, { works: 1, templates: 1, editions: 1, stars: 1 })
    inspectUsage(file)
    // An older writer only knows the original tables, puts rows first and
    // advances the revision last. Leave the new client connected throughout.
    legacy.exec(`
      BEGIN IMMEDIATE;
      INSERT INTO entries VALUES('stars','c-d','aa-bb',4,NULL,NULL,'true');
      DELETE FROM entries WHERE namespace='templates';
      UPDATE metadata SET revision=revision+1 WHERE singleton=1;
      COMMIT;
    `)
    assert.deepEqual(current.read(revision), {
      revision: 2,
      entries: [],
      domains: { works: 1, templates: 2, editions: 1, stars: 2 },
    })
    assert.deepEqual(current.commit(batch(1, template())), { revision: 2, conflict: true })
    current.commit(batch(2, { ...edition, value: { ...edition.value, source: '更新后的中文正文' } }))
    current.commit(batch(3, { op: 'delete', namespace: 'stars', scope: 'c-d', id: 'aa-bb' }))
    assert.deepEqual(current.read(revision).domains, { works: 1, templates: 2, editions: 3, stars: 4 })
    current.close()
    inspectUsage(file)
    assert.deepEqual(open().read(revision).domains, { works: 1, templates: 2, editions: 3, stars: 4 })
  } finally {
    legacy.close()
  }
})

test('仅检查本批影响的作品，支持交换来源键、先写正文、冲突回滚后重开', async t => {
  const { open, file } = await fixture(t)
  const db = open()
  const [one, body] = artwork(1)
  const [two, other] = artwork(2)
  db.commit(batch(0, body, two, other, one))
  const [first] = artwork(1, body.value.source, two.value)
  const [second] = artwork(2, other.value.source, one.value)
  db.commit(batch(1, first, second))
  const expected = db.read(list('works', true))
  assert.deepEqual(
    expected.entries.map(row => row.value),
    [two.value, one.value],
  )
  const snapshot = db.read(revision)
  assert.deepEqual(snapshot.domains, { works: 2, templates: 0, editions: 0, stars: 0 })
  assert.throws(() => db.commit(batch(2, template(), star(), one)), { code: 'duplicate' })
  assert.throws(() => db.commit(batch(2, edition, { op: 'delete', namespace: 'frames', id: body.id })), {
    code: 'invalid',
  })
  db.close()
  const next = open()
  assert.deepEqual(next.read(revision), snapshot)
  assert.deepEqual(next.read(list('works', true)), expected)
  assert.deepEqual(next.read(list('stars')).entries, [])
  inspectUsage(file)
})
