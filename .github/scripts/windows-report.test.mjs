import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { publish, updateSection } from './windows-report.mjs'

const options = {
  repo: 'owner/dsh-folio',
  branch: 'main',
  tag: 'v1.0.0',
  releaseId: '42',
  run: '120',
  verifyResult: 'success',
}
const backfill = { ...options, run: '201', sourceRun: '120', releaseId: '', verifyResult: 'skipped' }
const start = '<!-- windows-release:start -->'
const end = '<!-- windows-release:end -->'
const url = 'https://github.com/owner/dsh-folio/actions/runs/120'
const digest = 'f'.repeat(64)
const line = digest + '  dsh-folio-1.0.0.tgz'
const checksum = createHash('sha256')
  .update(line + '\n')
  .digest('hex')
const steps = [
  'Verify native Windows and Node.js',
  'Download the published TGZ and verify SHA-256',
  'Install isolated DSH and pnpm',
  'Link the extracted folder offline and check the running DSH host',
  'Select native Edge or Chrome',
  'Check the shipped plugin in the DSH Web plugin manager',
  'Verify all 11 DSH Web chat scenarios from the TGZ',
  'Verify AuraBot isolation with synthetic personas',
]

function job(arch, id, attempt = 1) {
  return {
    name: 'Windows ' + arch + ' · released TGZ',
    id,
    run_id: 120,
    run_attempt: attempt,
    labels: [arch === 'AMD64' ? 'windows-2025' : 'windows-11-arm'],
    status: 'completed',
    conclusion: 'success',
    completed_at: '2026-12-26T03:03:00Z',
    steps: steps.map(name => ({ name, conclusion: 'success', completed_at: '2026-12-26T03:01:00Z' })),
  }
}

function fixture() {
  const s = {
    run: {
      id: 120,
      path: '.github/workflows/windows-release.yml',
      event: 'workflow_dispatch',
      head_branch: 'main',
      status: 'completed',
      conclusion: 'success',
      created_at: '2026-12-26T03:00:00Z',
      display_title: 'Verify Folio v1.0.0 on Windows x64 and ARM64',
    },
    jobs: [job('AMD64', 500), job('ARM64', 501)],
    release: {
      id: 42,
      tag_name: options.tag,
      published_at: '2026-12-25T18:17:24Z',
      body:
        '## 发布说明\r\n\r\n保留[源码回归](https://example.com/source)。\r\n' +
        line +
        '\r\n' +
        checksum +
        '  SHA256SUMS.txt\r\n',
      assets: ['dsh-folio-1.0.0.tgz', 'SHA256SUMS.txt'].map(name => ({
        name,
        state: 'uploaded',
        digest: 'sha256:' + (name.endsWith('.tgz') ? digest : checksum),
        created_at: '2026-12-25T18:16:51Z',
      })),
    },
    latest: { id: 42, tag_name: options.tag },
    readme: '# 画页\n\n' + start + '\n旧结果\n' + end + '\n\n### 更新\n',
    sha: '1'.repeat(40),
    writes: [],
  }
  s.api = async (path, method = 'GET', data) => {
    if (method !== 'GET') s.writes.push(method + ' ' + path)
    switch (method + ' ' + path) {
      case 'GET /actions/runs/120':
        return s.run
      case 'GET /actions/runs/120/jobs?filter=all&per_page=100&page=1':
        return { total_count: s.jobs.length, jobs: s.jobs.slice(0, 100) }
      case 'GET /actions/runs/120/jobs?filter=all&per_page=100&page=2':
        return { total_count: s.jobs.length, jobs: s.jobs.slice(100) }
      case 'GET /releases/tags/v1.0.0':
        return { ...s.release }
      case 'GET /releases/latest':
        return s.latest
      case 'GET /contents/README.md?ref=main':
      case 'GET /contents/README.md?ref=' + 'a'.repeat(40):
        return {
          type: 'file',
          encoding: 'base64',
          path: 'README.md',
          sha: s.sha,
          content: Buffer.from(s.readme).toString('base64'),
        }
      case 'PATCH /releases/42':
        assert.deepEqual(Object.keys(data), ['body'])
        s.release.body = data.body
        return { ...s.release }
      case 'PUT /contents/README.md':
        assert.equal(data.branch, 'main')
        assert.equal(data.sha, s.sha)
        if (s.conflict) {
          s.conflict()
          s.conflict = null
          throw Object.assign(Error('Concurrent edit'), { status: 409 })
        }
        s.readme = Buffer.from(data.content, 'base64').toString('utf8')
        return { commit: { sha: 'a'.repeat(40) } }
      default:
        assert.fail('Unexpected request ' + method + ' ' + path)
    }
  }
  return s
}

test('latest release and README use the same original Actions links, preserve other text and are idempotent', async () => {
  const s = fixture()
  const before = s.release.body
  await publish(s.api, backfill)
  await publish(s.api, options)
  assert.deepEqual(s.writes, ['PATCH /releases/42', 'PUT /contents/README.md'])
  assert.ok(s.release.body.startsWith(before))
  assert.doesNotMatch(s.release.body, /(?<!\r)\n/)
  assert.ok(s.readme.startsWith('# 画页\n\n' + start + '\n\n### Windows 正式包验收'))
  assert.ok(s.readme.endsWith(end + '\n\n### 更新\n'))
  for (const text of [s.readme, s.release.body]) {
    assert.equal(text.split(start).length, 2)
    assert.equal(text.split(end).length, 2)
    assert.match(text, /v1\.0\.0.*AMD64 通过，ARM64 通过/)
    assert.match(text, /2026-12-26，UTC/)
    assert.ok(text.includes('(' + url + ')'))
    assert.ok(text.includes('[AMD64 日志](' + url + '/job/500)'))
    assert.ok(text.includes('[ARM64 日志](' + url + '/job/501)'))
    assert.match(text, /SHA-256.*离线安装.*插件详情.*对话回归（11 项）.*AuraBot/)
    assert.ok(text.includes('`' + 'f'.repeat(64) + '`'))
    assert.ok(text.includes('/releases/download/v1.0.0/dsh-folio-1.0.0.tgz)'))
    assert.ok(text.includes('/releases/download/v1.0.0/SHA256SUMS.txt)'))
    assert.doesNotMatch(text, /旧结果|runs\/201/)
  }
})

test('failure, skipped steps and partial reruns use the latest attempt of each architecture', async () => {
  const s = fixture()
  const arm = s.jobs[1]
  arm.conclusion = 'failure'
  arm.steps[3].conclusion = 'failure'
  arm.steps[5].conclusion = 'skipped'
  arm.steps[6].conclusion = 'skipped'
  await publish(s.api, { ...options, verifyResult: 'failure' })
  assert.match(s.readme, /AMD64 通过，ARM64 失败/)
  assert.match(s.readme, /Windows 11 \| 通过 \| 通过 \| 失败 \| 未运行 \| 未运行 \| 通过/)
  s.jobs.unshift(...Array(98).fill({ name: 'Report' }))
  s.jobs.push(job('ARM64', 502, 2))
  await publish(s.api, options)
  for (const text of [s.readme, s.release.body]) {
    assert.match(text, /AMD64 通过，ARM64 通过/)
    assert.match(text, /job\/500/)
    assert.match(text, /job\/502/)
    assert.doesNotMatch(text, /job\/501|失败/)
  }
})

test('missing steps never imply success, and arbitrary step data is not published', async () => {
  const s = fixture()
  s.jobs[1].steps.pop()
  s.jobs[1].steps[0].conclusion = 'unknown\n## injected'
  await publish(s.api, options)
  assert.match(s.readme, /AMD64 通过，ARM64 未确认/)
  assert.doesNotMatch(s.readme, /injected/)
})

test('wait for delayed API results and reject an incomplete or inconsistent matrix', async () => {
  const s = fixture()
  const arm = s.jobs.pop()
  await publish(s.api, options, async () => s.jobs.push(arm))
  assert.match(s.readme, /ARM64 通过/)
  for (const change of [
    { name: 'Windows AMD64 · released ZIP' },
    { status: 'queued' },
    { run_id: 300 },
    { conclusion: 'failure' },
  ]) {
    const incomplete = fixture()
    Object.assign(incomplete.jobs[0], change)
    await assert.rejects(
      publish(incomplete.api, options, async () => {}),
      /inconsistent/,
    )
    assert.deepEqual(incomplete.writes, [])
  }
})

test('only GitHub Latest may update README, even after a concurrent edit', async () => {
  for (const changes of [{ id: 43 }, { tag_name: 'v1.0.1' }, { prerelease: true }, { draft: true }]) {
    const s = fixture()
    Object.assign(s.latest, changes)
    await publish(s.api, options)
    assert.deepEqual(s.writes, ['PATCH /releases/42'])
    assert.match(s.readme, /旧结果/)
  }
  for (const latest of [42, 43]) {
    const s = fixture()
    s.conflict = () => {
      s.readme = '并发编辑\n' + s.readme
      s.sha = '2'.repeat(40)
      s.latest.id = latest
    }
    await publish(s.api, options)
    assert.match(s.readme, /^并发编辑/)
    assert.equal(s.readme.includes('旧结果'), latest !== 42)
  }
})

test('reject drafts, prereleases, changed releases, invalid tags and damaged sections', async () => {
  for (const changes of [
    { draft: true },
    { prerelease: true },
    { published_at: null },
    { id: 100 },
    { tag_name: 'v1.1.0' },
    { body: start },
    { body: end },
    { body: end + start },
  ]) {
    const s = fixture()
    Object.assign(s.release, changes)
    await assert.rejects(publish(s.api, options), /Release|markers/)
    assert.deepEqual(s.writes, [])
  }
  for (const tag of ['v1.0.01', '../unsafe', 'v1.0.0-rc.1', 'v1x0x0', 'v1.0.0\n## injected']) {
    await assert.rejects(publish(fixture().api, { ...options, tag }), /Invalid tag/)
  }
  const { readme } = fixture()
  for (const text of ['', readme + readme, start, end, end + start]) {
    assert.throws(() => updateSection(text, 'data', true), /markers/)
  }
})

test('backfill is restricted to completed acceptance runs for this tag on a trusted ref', async () => {
  for (const changes of [
    { id: 999 },
    { head_branch: 'other' },
    { event: 'pull_request' },
    { status: 'in_progress' },
    { conclusion: 'cancelled' },
    { display_title: 'Verify Folio v1.1.0 on Windows x64 and ARM64' },
    { path: '.github/workflows/windows.yml' },
    { created_at: '2025-01-10T00:00:00Z' },
  ]) {
    const s = fixture()
    Object.assign(s.run, changes)
    await assert.rejects(publish(s.api, backfill), /acceptance run|Release/)
    assert.deepEqual(s.writes, [])
  }
  await assert.rejects(publish(fixture().api, { ...backfill, sourceRun: '120/jobs' }), /Invalid tag or run/)
  const s = fixture()
  Object.assign(s.run, { event: 'release', head_branch: options.tag })
  await publish(s.api, backfill)
  assert.ok(s.readme.includes('(' + url + ')'))
})

test('a replaced TGZ or checksum file cannot inherit a successful result', async () => {
  for (const index of [0, 1]) {
    const s = fixture()
    s.release.assets[index].created_at = '2026-12-26T04:00:00Z'
    await assert.rejects(publish(s.api, backfill), /replaced asset/)
    assert.deepEqual(s.writes, [])
  }
})

test('a Windows report requires both expected files and their GitHub digests', async () => {
  for (const change of [
    files => files.pop(),
    files => {
      files[1] = { ...files[0] }
    },
    files => files.push({ ...files[0], name: 'unexpected.tgz' }),
    files => files.push({ ...files[0], name: 'dsh-folio-Windows-1.0.0.zip' }),
    files => {
      files[1].digest =
        'sha256:' +
        createHash('sha256')
          .update(line + '\r\n')
          .digest('hex')
    },
    files => {
      files[0].digest = 'sha256:' + 'a'.repeat(64)
    },
    files => {
      files[0].name = 'dsh-folio-1.0.1.tgz'
    },
    files => {
      files[0].digest = 'sha256:' + '0'.repeat(63)
    },
    files => {
      files[1].digest = undefined
    },
    files => {
      files[1].state = 'new'
    },
  ]) {
    const s = fixture()
    change(s.release.assets)
    await assert.rejects(publish(s.api, options), /asset/)
    assert.deepEqual(s.writes, [])
  }
})

test('a changed release digest blocks a backfill even when the names still match', async () => {
  const s = fixture()
  s.release.body = s.release.body.replace(checksum, 'c'.repeat(64))
  await assert.rejects(publish(s.api, backfill), /asset checksums/)
  assert.deepEqual(s.writes, [])
})

test('failed downloads never present a checksum as verified', async () => {
  const s = fixture()
  for (const job of s.jobs) {
    job.conclusion = 'failure'
    job.steps[1].conclusion = 'failure'
    for (const step of job.steps.slice(2)) step.conclusion = 'skipped'
  }
  await publish(s.api, { ...options, verifyResult: 'failure' })
  assert.match(s.readme, /AMD64 失败，ARM64 失败/)
  assert.doesNotMatch(s.readme, /安装包 SHA-256 为/)
})

test('README writes require separate markers, safe content and a verified commit', async () => {
  for (const value of [
    'prefix' + start + '\n' + end,
    start + '\n' + end + 'suffix',
    start + '\n' + end + '\n' + ['ghp', 'B'.repeat(36)].join('_'),
  ]) {
    const s = fixture()
    s.readme = value
    await assert.rejects(publish(s.api, options), /markers|credential/)
    assert.ok(!s.writes.includes('PUT /contents/README.md'))
  }
  const s = fixture()
  const differentCommit = async (path, ...args) => {
    const response = await s.api(path, ...args)
    if (path.endsWith('a'.repeat(40))) response.content = Buffer.from('changed').toString('base64')
    return response
  }
  await assert.rejects(publish(differentCommit, options), /committed README/)
})
