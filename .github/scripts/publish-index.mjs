// The index has its own root commit. Never base a new branch on the source checkout.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const repo = 'Duuck-D/dsh-folio'
const branch = 'heads/plugin-index'
const ref = 'refs/' + branch
const path = 'index.json'

function oid(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{40}$/.test(value)) throw Error('Invalid Git object ID')
  return value
}

function head(api) {
  const current = api('matching-refs/' + branch).find(entry => entry.ref === ref)
  if (!current) return
  if (current.object.type !== 'commit') throw Error('Expected an index branch commit')
  return oid(current.object.sha)
}

function readIndex(api, commit) {
  const { truncated, tree } = api('trees/' + commit)
  const [file] = tree
  if (truncated || tree.length !== 1 || file.path !== path || file.mode !== '100644' || file.type !== 'blob')
    throw Error('Expected an index-only tree')
  const blob = api('blobs/' + oid(file.sha))
  if (blob.encoding !== 'base64' || blob.sha !== file.sha) throw Error('Invalid index blob')
  return Buffer.from(blob.content, 'base64').toString('utf8')
}

function commits(text) {
  const { format, plugins } = JSON.parse(text)
  const [plugin] = plugins
  if (format !== 1 || plugins.length !== 1 || plugin.name !== 'dsh-folio' || !plugin.versions?.length)
    throw Error('Expected a nonempty Folio index')
  const pins = new Map()
  for (const { version, source } of plugin.versions) {
    if (source.type !== 'git' || source.url !== 'https://github.com/' + repo || source.path !== undefined)
      throw Error('Unexpected plugin source')
    if (!/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(version) || pins.has(version))
      throw Error('Expected unique stable versions')
    pins.set(version, oid(source.commit))
  }
  return pins
}

export function publish(api, text, digest) {
  if (createHash('sha256').update(text).digest('hex') !== digest) throw Error('Index changed between jobs')
  const next = commits(text)
  const parent = head(api)
  if (parent) {
    const previous = readIndex(api, parent)
    if (previous === text) return 'Index already current at ' + parent
    for (const [version, commit] of commits(previous))
      if (next.get(version) !== commit) throw Error('Missing or moved release ' + version)
  }
  const tree = api('trees', 'POST', { tree: [{ path, mode: '100644', type: 'blob', content: text }] })
  const commit = api('commits', 'POST', {
    tree: oid(tree.sha),
    parents: parent ? [parent] : [],
    message: 'Update the Folio plugin index',
  })
  const sha = oid(commit.sha)
  // Verify the proposed snapshot before the only operation that makes it visible.
  if (readIndex(api, sha) !== text) throw Error('Index readback failed')
  if (parent) api('refs/' + branch, 'PATCH', { sha, force: false })
  else api('refs', 'POST', { ref, sha })
  if (head(api) !== sha) throw Error('Index branch verification failed')
  return 'Published ' + next.size + ' versions at ' + sha
}

function github(endpoint, method = 'GET', data) {
  const args = ['api', '--hostname', 'github.com', 'repos/' + repo + '/git/' + endpoint, '--method', method]
  if (data) args.push('--input', '-')
  return JSON.parse(execFileSync('gh', args, { input: JSON.stringify(data), encoding: 'utf8' }))
}

if (import.meta.main) {
  const { GITHUB_REPOSITORY, GITHUB_ACTIONS, GH_TOKEN, INDEX_SHA256 } = process.env
  if (GITHUB_REPOSITORY !== repo || GITHUB_ACTIONS !== 'true' || !GH_TOKEN)
    throw Error('Only the Folio index workflow may publish')
  console.log(publish(github, readFileSync(process.argv[2], 'utf8'), INDEX_SHA256))
}
