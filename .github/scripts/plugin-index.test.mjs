import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { buildIndex } from './plugin-index.mjs'

const url = 'https://github.com/Duuck-D/dsh-folio'
const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)))
const icon = readFileSync(new URL('../../icon.svg', import.meta.url), 'utf8')

function fixture(version = manifest.version, commit = 'a'.repeat(40)) {
  const release = {
    tag_name: 'v' + version,
    html_url: url + '/releases/tag/v' + version,
    target_commitish: commit,
    published_at: '2026-12-31T19:11:19Z',
    draft: false,
    prerelease: false,
  }
  return { release, commit, pkg: { ...structuredClone(manifest), version }, icon }
}

// No network, real tags or package installation needed. Only allow read-only object lookups.
function objects(...fixtures) {
  return (command, ...args) => {
    if (command === 'rev-parse') {
      const record = fixtures.find(f => args[1] === 'refs/tags/' + f.release.tag_name + '^{commit}')
      assert.ok(record, 'Unexpected tag')
      return record.commit
    }
    if (command === 'merge-base') {
      assert.equal(args[0], '--is-ancestor')
      assert.equal(args[2], 'HEAD')
      return ''
    }
    const item = fixtures.find(f => args[1].split(':')[0] === f.commit)
    assert.ok(item)
    if (command === 'ls-tree') {
      const tree = args
        .slice(3)
        .map(path => '100644 blob ' + 'c'.repeat(40) + '   123\t' + path)
        .join('\n')
      return item.editTree ? item.editTree(tree) : tree
    }
    assert.equal(command, 'cat-file')
    assert.equal(args[0], 'blob')
    if (args[1] === item.commit + ':package.json') return JSON.stringify(item.pkg)
    assert.equal(args[1], item.commit + ':icon.svg')
    return item.icon
  }
}

function generate(item, options = {}) {
  return buildIndex([item.release], options, objects(item))
}

test('current Folio manifest and inline icon produce a commit-pinned DSH format-1 entry', () => {
  const item = fixture()
  const index = generate(item)
  assert.equal(index.format, 1)
  assert.equal(index.plugins.length, 1)
  const [plugin] = index.plugins
  assert.equal(plugin.name, 'dsh-folio')
  assert.equal(plugin.title, manifest.meta.title)
  assert.equal(plugin.description, manifest.meta.description)
  assert.equal(plugin.icon, 'data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64'))
  assert.deepEqual(plugin.repository, { url })
  assert.deepEqual(plugin.versions, [
    {
      version: manifest.version,
      publishTimestamp: 1798744279,
      engines: { dsh: manifest.engines.dsh },
      source: { type: 'git', url, commit: item.commit },
    },
  ])
})

test('sort semantically, preserve each DSH range and use metadata from the highest version', () => {
  const a = fixture('1.0.9')
  const b = fixture('1.0.10', 'b'.repeat(40))
  a.pkg.engines.dsh = '^0.4.0'
  b.pkg.engines.dsh = '>=0.4.0 <0.5.0'
  a.pkg.meta.title = 'Old title'
  a.icon = '<svg/>'
  b.release.published_at = '2026-01-01T00:00:00Z'
  const git = objects(a, b)
  const index = buildIndex([a.release, b.release], { expectedTag: 'v1.0.9', expectedSha: a.commit }, git)
  assert.equal(JSON.stringify(buildIndex([b.release, a.release], {}, git)), JSON.stringify(index))
  const [plugin] = index.plugins
  assert.equal(plugin.title, b.pkg.meta.title)
  assert.equal(plugin.icon, 'data:image/svg+xml;base64,' + Buffer.from(b.icon).toString('base64'))
  assert.deepEqual(
    plugin.versions.map(v => [v.version, v.engines.dsh, v.source.commit]),
    [
      ['1.0.10', b.pkg.engines.dsh, b.commit],
      ['1.0.9', a.pkg.engines.dsh, a.commit],
    ],
  )
})

test('ignore drafts, prereleases and non-stable tags before accessing Git, reject an empty result', () => {
  const item = fixture('1.0.0')
  const ignored = [
    { draft: true, tag_name: 'v1.0.1' },
    { prerelease: true, tag_name: 'v1.0.2' },
    ...['latest', 'v1.0.3-rc.1', 'v1.0.03', 'v1.0.3+build', 'v1.0.4^{}', '1.0.3'].map(tag_name => ({
      tag_name,
    })),
  ]
  assert.deepEqual(buildIndex([...ignored, item.release], {}, objects(item)), generate(item))
  assert.throws(() => buildIndex(ignored), /No published/)
  assert.throws(() => buildIndex([item.release, item.release], {}, objects(item)), /Ambiguous/)
})

test('fail closed on a stale release event, a moved tag, invalid publication time or foreign release', () => {
  const item = fixture()
  assert.throws(() => generate(item, { expectedTag: 'v9.9.9', expectedSha: item.commit }), /triggering release/)
  assert.throws(
    () => generate(item, { expectedTag: item.release.tag_name, expectedSha: 'b'.repeat(40) }),
    /triggering release/,
  )
  for (const changes of [
    { target_commitish: 'b'.repeat(40) },
    { html_url: 'https://example.org' },
    { published_at: null },
    { published_at: '2026-02-30T00:00:00Z' },
    { draft: undefined },
  ]) {
    assert.throws(
      () => generate({ ...item, release: { ...item.release, ...changes } }),
      /commit|source|time|Ambiguous/,
    )
  }
  assert.throws(() => generate(fixture('1.0.0', 'abcd')), /commit/)
})

test('reject a mismatched package, source, bundle, compatibility range or image', () => {
  for (const change of [
    { name: 'other' },
    { version: '1.0.2' },
    { repository: { url: 'https://example.org' } },
    { dsh: {} },
    { engines: {} },
    { engines: { dsh: 'workspace:*' } },
    { engines: { dsh: '0.4.0 || ' } },
    { meta: {} },
  ]) {
    const item = fixture('1.0.1')
    Object.assign(item.pkg, change)
    assert.throws(() => generate(item), /manifest|compatibility|metadata/)
  }
  assert.throws(() => generate({ ...fixture(), icon: 'a'.repeat(32769) }), /icon size/)
})

test('reject missing, empty or symlinked prebuilt files', () => {
  for (const editTree of [
    tree => tree.replace('lib/client.js', 'missing'),
    tree => tree.replace('123\tlib/index.js', '0\tlib/index.js'),
    tree => tree.replace(/^100644(.*\tcordis\.patch\.yml)$/m, '120000$1'),
  ])
    assert.throws(() => generate({ ...fixture(), editTree }), /Missing or invalid/)
})
