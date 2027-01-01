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
    writes: [],
  }
  s.api = async (path, method = 'GET', data) => {
    assert.doesNotMatch(path, /^\/(?:contents|commits|git)\//)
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
      case 'PATCH /releases/42':
        assert.deepEqual(Object.keys(data), ['body'])
        s.release.body = data.body
        return { ...s.release }
      default:
        assert.fail('Unexpected request ' + method + ' ' + path)
    }
  }
  return s
}

test('backfill and automatic reporting update only the matching Release notes, preserving all other text', async () => {
  const s = fixture()
  const before = s.release.body
  const summary = await publish(s.api, backfill)
  assert.equal(await publish(s.api, options), summary)
  assert.doesNotMatch(summary, /README/)
  assert.deepEqual(s.writes, ['PATCH /releases/42'])
  assert.ok(s.release.body.startsWith(before))
  assert.doesNotMatch(s.release.body, /(?<!\r)\n/)
  assert.ok(s.release.body.includes(start + '\r\n\r\n## Windows 正式包验收'))
  const text = s.release.body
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
})

test('failure, skipped steps and partial reruns use the latest attempt of each architecture', async () => {
  const s = fixture()
  const arm = s.jobs[1]
  arm.conclusion = 'failure'
  arm.steps[3].conclusion = 'failure'
  arm.steps[5].conclusion = 'skipped'
  arm.steps[6].conclusion = 'skipped'
  await publish(s.api, { ...options, verifyResult: 'failure' })
  assert.match(s.release.body, /AMD64 通过，ARM64 失败/)
  assert.match(s.release.body, /Windows 11 \| 通过 \| 通过 \| 失败 \| 未运行 \| 未运行 \| 通过/)
  s.jobs.unshift(...Array(98).fill({ name: 'Report' }))
  s.jobs.push(job('ARM64', 502, 2))
  await publish(s.api, options)
  const text = s.release.body
  assert.match(text, /AMD64 通过，ARM64 通过/)
  assert.match(text, /job\/500/)
  assert.match(text, /job\/502/)
  assert.doesNotMatch(text, /job\/501|失败/)
})

test('missing steps never imply success, and arbitrary step data is not published', async () => {
  const s = fixture()
  s.jobs[1].steps.pop()
  s.jobs[1].steps[0].conclusion = 'unknown\n## injected'
  await publish(s.api, options)
  assert.match(s.release.body, /AMD64 通过，ARM64 未确认/)
  assert.doesNotMatch(s.release.body, /injected/)
})

test('wait for delayed API results and reject an incomplete or inconsistent matrix', async () => {
  const s = fixture()
  const arm = s.jobs.pop()
  await publish(s.api, options, async () => s.jobs.push(arm))
  assert.match(s.release.body, /ARM64 通过/)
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
  const section = updateSection('', 'data')
  for (const text of [section + section, start, end, end + start]) {
    assert.throws(() => updateSection(text, 'data'), /markers/)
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
  assert.ok(s.release.body.includes('(' + url + ')'))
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
  assert.match(s.release.body, /AMD64 失败，ARM64 失败/)
  assert.doesNotMatch(s.release.body, /安装包 SHA-256 为/)
})

test('only a verified Release patch is accepted', async () => {
  const s = fixture()
  const changed = async (path, method, data) => {
    const result = await s.api(path, method, data)
    return method === 'PATCH' ? { ...result, body: 'different' } : result
  }
  await assert.rejects(publish(changed, options), /updated Release notes/)
  assert.deepEqual(s.writes, ['PATCH /releases/42'])
})
