import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { checkEntry, checkSource } from './check-source.mjs'

const files = [
  'AGENTS.md',
  'docs/maintenance.md',
  'docs/actions.md',
  'docs/release.md',
  'docs/migration.md',
  '.env.local',
  '.npmrc',
  '.ssh/config',
  '.codex/notes.md',
  'internal/notes.md',
  'settings.json',
  'storage/cache.txt',
  'storages/dsh-folio/settings.json',
  'backup.json',
  'Folio-2026-12-31T15-00-00.json',
  'Folio-2026-12-31T15-00-00-1-of-3.json',
  'exports/Folio-2026-12-31T15-00-00-3-of-3.json',
  'config.toml',
  'settings.yaml',
  'dsh-folio/folio.sqlite3',
  'folio.sqlite3-shm',
  'folio.sqlite3-wal',
  'work.db-journal',
  'credentials.yml',
  'id_ed25519',
  'local.key',
  'styles/_inbox/project.md',
  'notes.bak',
  'assets/fonts/local.woff2',
  'temp.tgz',
  'export.zip',
  'backup/README.md',
]

function temporary(t) {
  const root = mkdtempSync(join(tmpdir(), 'source-check-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'licenses'))
  writeFileSync(join(root, 'licenses/fonts.sha256'), '')
  cpSync(new URL('../../.gitignore', import.meta.url), join(root, '.gitignore'))
  return root
}

test('public source, settings UI, backup instructions and inbox guide remain allowed', () => {
  for (const name of [
    '.github/workflows/ci.yml',
    'docs/backup.md',
    'styles/_inbox/README.md',
    'tests/browser/backup.js',
    'src/client/settings.tsx',
    'src/host/vault.ts',
    'tsconfig.json',
    'tsconfig.core.json',
    'src/host/tsconfig.json',
    'package.json',
  ]) {
    checkEntry(name, Buffer.from('public text'))
  }
})

test('only the checked TypeScript projects may add configuration files', () => {
  for (const name of ['tsconfig.dev.json', 'src/host/tsconfig.dev.json', 'src/other/tsconfig.json'])
    assert.throws(() => checkEntry(name, Buffer.from('{}')), /configuration/)
})

test('private files are ignored by Git and rejected even when explicitly added', t => {
  const root = temporary(t)
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  git('init', '--quiet')
  for (const name of files) {
    assert.equal(git('check-ignore', '--', name).trim(), name)
    assert.throws(() => checkEntry(name, Buffer.from('private')), undefined, name)
  }
  writeFileSync(join(root, 'AGENTS.md'), 'local instructions')
  checkSource(root)
  git('add', '--force', '--', 'AGENTS.md')
  assert.throws(() => checkSource(root), /AGENTS\.md/)
})

test('the index is checked even after a sensitive edit is undone on disk', t => {
  const root = temporary(t)
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  git('init', '--quiet')
  const path = join(root, 'README.md')
  const example = ['ghp', 'A'.repeat(36)].join('_')
  writeFileSync(path, example)
  git('add', '--', 'README.md')
  writeFileSync(path, 'safe')
  assert.throws(
    () => checkSource(root),
    error => /credential/.test(error.message) && !error.message.includes(example),
  )
  git('add', '--', 'README.md')
  checkSource(root)
})

test('an exported tree is checked without a Git installation', t => {
  const root = temporary(t)
  checkSource(root)
  writeFileSync(join(root, 'session.db'), 'sensitive')
  assert.throws(() => checkSource(root), /session\.db/)
})

test('reject binary data, credentials and absolute personal paths in ordinary source files', () => {
  for (const example of [
    'SQLite format 3\0',
    ['-----BEGIN', 'PRIVATE KEY-----'].join(' '),
    ['https:', '', 'name:secret@example.invalid'].join('/'),
    ['', 'Users', 'example', 'config'].join('/'),
    ['C:', 'Users', 'example', 'config'].join('\\'),
  ]) {
    assert.throws(() => checkEntry('README.md', Buffer.from(example)), /credential/)
  }
})
