// Build a DSH format-1 index from published releases, never from the working tree.
// Use a full checkout of main. Only inspect tagged Git objects, never run their code.
import { execFileSync } from 'node:child_process'

const repository = 'Duuck-D/dsh-folio'
const url = 'https://github.com/' + repository
const name = 'dsh-folio'
const stableTag = /^v(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/
const required = [
  'package.json',
  'icon.svg',
  'cordis.patch.yml',
  'lib/index.js',
  'lib/client.js',
  'lib/core.js',
  'lib/style-guide.js',
]

function readGit(...args) {
  return execFileSync('git', ['--no-replace-objects', ...args], { encoding: 'utf8' })
}

function readVersion(release, git) {
  const { tag_name: tag, published_at: published } = release
  const version = tag.slice(1)
  if (
    release.html_url !== url + '/releases/tag/' + tag ||
    !version.split('.').every(n => Number.isSafeInteger(+n))
  )
    throw Error('Unexpected release source or version: ' + tag)
  const publishTimestamp = Date.parse(published) / 1000
  if (
    !Number.isInteger(publishTimestamp) ||
    publishTimestamp < 0 ||
    publishTimestamp >= 1e11 ||
    new Date(publishTimestamp * 1000).toISOString().replace('.000Z', 'Z') !== published
  )
    throw Error('Invalid publication time: ' + tag)

  // Our release workflow targets the exact verified commit. A moved tag must fail the build.
  const commit = git('rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}').trim()
  if (!/^[0-9a-f]{40}$/.test(commit) || release.target_commitish !== commit)
    throw Error('Tag does not match the release commit: ' + tag)
  git('merge-base', '--is-ancestor', commit, 'HEAD')

  const listing = git('ls-tree', '-l', commit, '--', ...required)
  const files = new Set()
  for (const line of listing.split('\n')) {
    const file = /^100(?:644|755) blob [0-9a-f]{40} +[1-9]\d*\t(.+)$/.exec(line)
    if (file) files.add(file[1])
  }
  for (const path of required) {
    if (!files.has(path)) throw Error('Missing or invalid ' + path + ' in ' + tag)
  }
  const pkg = JSON.parse(git('cat-file', 'blob', commit + ':package.json'))
  if (
    pkg.name !== name ||
    pkg.version !== version ||
    pkg.repository?.url !== 'git+' + url + '.git' ||
    pkg.dsh?.bundle?.patch !== './cordis.patch.yml' ||
    pkg.dsh?.client?.platform !== 'web'
  )
    throw Error('Wrong Folio manifest: ' + tag)
  const dsh = pkg.engines?.dsh
  // Preserve each release's range verbatim. DSH interprets SemVer, including prereleases.
  if (
    typeof dsh !== 'string' ||
    !dsh.split('||').every(part => /^[a-zA-Z0-9.*~^=<>+ \t-]+$/.test(part) && /[0-9*xX]/.test(part))
  )
    throw Error('Invalid DSH compatibility range: ' + tag)
  return {
    pkg,
    entry: { version, publishTimestamp, engines: { dsh }, source: { type: 'git', url, commit } },
  }
}

function newestFirst(a, b) {
  const left = a.entry.version.split('.').map(Number)
  const right = b.entry.version.split('.').map(Number)
  return right[0] - left[0] || right[1] - left[1] || right[2] - left[2]
}

export function buildIndex(releases, { expectedTag, expectedSha } = {}, git = readGit) {
  const tags = new Set()
  const builds = []
  for (const release of releases) {
    const tag = release.tag_name
    if (release.draft || release.prerelease || typeof tag !== 'string' || !stableTag.test(tag)) continue
    if (release.draft !== false || release.prerelease !== false || tags.has(tag))
      throw Error('Ambiguous release: ' + tag)
    tags.add(tag)
    builds.push(readVersion(release, git))
  }
  if (!builds.length) throw Error('No published stable Folio releases')
  const versions = builds.sort(newestFirst).map(build => build.entry)
  if (
    (expectedTag || expectedSha) &&
    !versions.some(item => 'v' + item.version === expectedTag && item.source.commit === expectedSha)
  )
    throw Error('The triggering release is missing or has changed')

  const { title, description } = builds[0].pkg.meta ?? {}
  if (![title, description].every(text => typeof text === 'string' && text.trim()))
    throw Error('Missing plugin metadata')
  const svg = Buffer.from(git('cat-file', 'blob', versions[0].source.commit + ':icon.svg'))
  if (!svg.length || svg.length > 32 * 1024) throw Error('Invalid inline icon size')
  const plugin = {
    name,
    title,
    description,
    author: 'Duuck-D',
    icon: 'data:image/svg+xml;base64,' + svg.toString('base64'),
    homepage: url + '#readme',
    repository: { url },
    versions,
  }
  return { format: 1, title, plugins: [plugin] }
}

if (import.meta.main) {
  const { GITHUB_REPOSITORY, EXPECTED_TAG: expectedTag, EXPECTED_SHA: expectedSha } = process.env
  if (GITHUB_REPOSITORY && GITHUB_REPOSITORY !== repository) throw Error('Unexpected repository')
  const pages = execFileSync(
    'gh',
    [
      'api',
      '--hostname',
      'github.com',
      '--paginate',
      '--slurp',
      'repos/' + repository + '/releases?per_page=100',
    ],
    {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    },
  )
  const index = buildIndex(JSON.parse(pages).flat(), { expectedTag, expectedSha })
  process.stdout.write(JSON.stringify(index, null, 2) + '\n')
}
