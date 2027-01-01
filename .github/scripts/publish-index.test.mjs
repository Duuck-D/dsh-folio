import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { publish } from './publish-index.mjs'

const ref = 'refs/heads/plugin-index'
const old = 'a'.repeat(40)
const next = 'b'.repeat(40)
const tree = 'c'.repeat(40)
const digest = text => createHash('sha256').update(text).digest('hex')
const version = (version, commit) => ({
  version,
  source: { type: 'git', url: 'https://github.com/Duuck-D/dsh-folio', commit },
})
const first = version('1.0.0', '1'.repeat(40))
const second = version('1.0.1', '2'.repeat(40))
const index = (...versions) => JSON.stringify({ format: 1, plugins: [{ name: 'dsh-folio', versions }] }) + '\n'
const text = index(second, first)

function fixture(previous) {
  const state = { head: previous ? old : undefined, writes: [] }
  const api = (endpoint, method = 'GET', data) => {
    const call = method + ' ' + endpoint
    if (method !== 'GET') state.writes.push(call)
    switch (call) {
      case 'GET matching-refs/heads/plugin-index':
        return [
          { ref: ref + '-other', object: { type: 'commit', sha: tree } },
          ...(state.head ? [{ ref, object: { type: 'commit', sha: state.head } }] : []),
        ]
      case 'GET trees/' + old:
      case 'GET trees/' + next: {
        const file = { path: 'index.json', mode: '100644', type: 'blob', sha: endpoint.slice(6) }
        return { truncated: false, tree: state.extra ? [file, state.extra] : [file] }
      }
      case 'GET blobs/' + old:
      case 'GET blobs/' + next: {
        const sha = endpoint.slice(6)
        const body = sha === old ? previous : state.badReadback ? '' : state.proposed
        return { sha, encoding: 'base64', content: Buffer.from(body).toString('base64') }
      }
      case 'POST trees':
        assert.deepEqual(data, { tree: [{ path: 'index.json', mode: '100644', type: 'blob', content: text }] })
        state.proposed = data.tree[0].content
        return { sha: tree }
      case 'POST commits':
        assert.equal(data.tree, tree)
        assert.deepEqual(data.parents, previous ? [old] : [])
        return { sha: next }
      case 'POST refs':
        assert.equal(state.head, undefined)
        assert.deepEqual(data, { ref, sha: next })
        state.head = next
        return
      case 'PATCH refs/heads/plugin-index':
        assert.equal(state.head, old)
        assert.deepEqual(data, { sha: next, force: false })
        if (state.conflict) throw Error('Not a fast-forward')
        if (!state.stale) state.head = next
        return
      default:
        assert.fail('Unexpected API call: ' + call)
    }
  }
  state.run = (body = text, hash = digest(body)) => publish(api, body, hash)
  return state
}

test('create an orphan branch with one file, then leave identical bytes untouched', () => {
  const s = fixture()
  assert.match(s.run(), /Published/)
  assert.match(s.run(), /already current/)
  assert.deepEqual(s.writes, ['POST trees', 'POST commits', 'POST refs'])
})

test('advance only plugin-index with the current tip as the sole parent', () => {
  const s = fixture(index(first))
  s.run()
  assert.equal(s.head, next)
  assert.deepEqual(s.writes, ['POST trees', 'POST commits', 'PATCH refs/heads/plugin-index'])
})

test('reject a changed digest, empty or unrelated index, and missing or moved releases before writing', () => {
  const s = fixture(index(first))
  assert.throws(() => s.run(text, digest(index(first))), /changed between jobs/)
  for (const body of [
    index(),
    index(second),
    index(second, second),
    index(version('1.0.0', next)),
    text.replace('Duuck-D', 'other'),
    text.replace('dsh-folio', 'another-package'),
    text.replace('1.0.1', '1.0.1-beta'),
    text.replace(second.source.commit, 'main'),
  ]) assert.throws(() => s.run(body))
  s.extra = { path: 'README.md' }
  assert.throws(() => s.run(), /index-only/)
  assert.deepEqual(s.writes, [])
})

test('do not expose a malformed snapshot, force a conflicting update or ignore a stale reference', () => {
  const s = fixture(index(first))
  s.badReadback = true
  assert.throws(() => s.run(), /readback/)
  assert.deepEqual(s.writes, ['POST trees', 'POST commits'])
  s.badReadback = false
  s.conflict = true
  assert.throws(() => s.run(), /fast-forward/)
  s.conflict = false
  s.stale = true
  assert.throws(() => s.run(), /branch verification/)
  assert.equal(s.head, old)
})
