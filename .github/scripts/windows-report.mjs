// The write job reads GitHub's job records only. Never execute release code or
// interpolate text from Windows logs, artifacts or step outputs into the report.
import { createHash } from 'node:crypto'
import { appendFileSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { checkEntry } from './check-source.mjs'

const start = '<!-- windows-release:start -->'
const end = '<!-- windows-release:end -->'
const checksumStep = 'Download the published TGZ and verify SHA-256'
const tgzName = tag => `dsh-folio-${tag.slice(1)}.tgz`
const targets = [
  ['AMD64', 'windows-2025', 'Windows Server 2025'],
  ['ARM64', 'windows-11-arm', 'Windows 11'],
]
const checks = [
  ['原生环境', 'Verify native Windows and Node.js'],
  ['SHA-256', checksumStep],
  [
    '离线安装与加载',
    'Install isolated DSH and pnpm',
    'Link the extracted folder offline and check the running DSH host',
  ],
  ['插件详情', 'Select native Edge or Chrome', 'Check the shipped plugin in the DSH Web plugin manager'],
  ['对话回归（11 项）', 'Verify all 11 DSH Web chat scenarios from the TGZ'],
  ['AuraBot 隔离', 'Verify AuraBot isolation with synthetic personas'],
]

function status(value) {
  switch (value) {
    case 'success':
      return '通过'
    case 'failure':
      return '失败'
    case 'timed_out':
      return '超时'
    case 'skipped':
      return '未运行'
    case 'cancelled':
      return '已取消'
    default:
      return '未确认'
  }
}

// A partial rerun can leave a successful job on an earlier attempt.
function selectJobs(jobs) {
  return targets.map(
    ([arch]) =>
      jobs
        .filter(job => job.name === `Windows ${arch} · released TGZ`)
        .sort((a, b) => b.run_attempt - a.run_attempt || b.id - a.id)[0],
  )
}

function render({ repo, tag }, run, jobs, digest) {
  const url = `https://github.com/${repo}/actions/runs/${run}`
  const rows = targets.map(([arch, runner, os], index) => {
    const job = jobs[index]
    if (!Number.isSafeInteger(job.id) || job.id <= 0 || !job.labels.includes(runner)) {
      throw Error('Unexpected Windows job or runner for ' + arch)
    }
    const cells = checks.map(([, ...names]) => {
      const results = names.map(name => job.steps?.find(step => step.name === name)?.conclusion ?? 'unknown')
      return results.find(result => result !== 'success') ?? 'success'
    })
    const incomplete = job.conclusion === 'success' && cells.some(result => result !== 'success')
    const verdict = incomplete ? '未确认' : status(job.conclusion)
    const link = `[${arch} 日志](${url}/job/${job.id})`
    return { headline: arch + ' ' + verdict, row: [link, os, ...cells.map(status)] }
  })
  const date = new Date(Math.max(...jobs.map(job => Date.parse(job.completed_at)))).toISOString().slice(0, 10)
  const header = ['架构', '系统', ...checks.map(([label]) => label)]
  const table = [header, header.map(() => '---'), ...rows.map(item => item.row)]
  const download = `https://github.com/${repo}/releases/download/${tag}`
  const tgz = tgzName(tag)
  return [
    `**${tag}**　${rows.map(item => item.headline).join('，')}。[GitHub Actions 验收记录](${url})（${date}，UTC）`,
    '',
    ...table.map(row => '| ' + row.join(' | ') + ' |'),
    '',
    `跨平台安装包 [\`${tgz}\`](${download}/${tgz}) 和 [\`SHA256SUMS.txt\`](${download}/SHA256SUMS.txt)。` +
      (digest ? '安装包 SHA-256 为 `' + digest + '`。' : ''),
    '',
    '两个架构分别从含中文和空格的路径离线安装画页，核对 DSH 加载的版本和 Web 插件详情。AuraBot 隔离测试使用模拟预设，不连接 QQ。',
  ].join('\n')
}

export function updateSection(text, report, readme = false) {
  const nl = text.includes('\r\n') ? '\r\n' : '\n'
  const heading = (readme ? '###' : '##') + ' Windows 正式包验收'
  const block = [start, '', heading, '', report, '', end].join('\n').replaceAll('\n', nl)
  const left = text.indexOf(start)
  const right = text.indexOf(end)
  if (!readme && left === -1 && right === -1) {
    const gap = !text || text.endsWith(nl + nl) ? '' : text.endsWith(nl) ? nl : nl + nl
    return text + gap + block + nl
  }
  if (left < 0 || right <= left || left !== text.lastIndexOf(start) || right !== text.lastIndexOf(end)) {
    throw Error('Missing, duplicated or reversed Windows report markers')
  }
  return text.slice(0, left) + block + text.slice(right + end.length)
}

async function completedJobs(api, run, expected, pause) {
  // The API may still be finalizing one of the matrix jobs when this job starts.
  for (let attempt = 0; attempt < 4; attempt++) {
    const jobs = []
    for (let page = 1; ; page++) {
      const data = await api(`/actions/runs/${run}/jobs?filter=all&per_page=100&page=${page}`)
      jobs.push(...data.jobs)
      if (!data.jobs.length || jobs.length >= data.total_count) break
    }
    const selected = selectJobs(jobs)
    const complete = selected.every(job => job?.status === 'completed' && String(job.run_id) === run)
    if (
      complete &&
      (!expected || (expected === 'success') === selected.every(job => job.conclusion === 'success'))
    ) {
      return selected
    }
    if (attempt < 3) await pause(3000)
  }
  throw Error('Incomplete or inconsistent Windows job results')
}

async function checkSourceRun(api, { sourceRun, tag, branch }) {
  const run = await api('/actions/runs/' + sourceRun)
  const trustedRef =
    (run.event === 'workflow_dispatch' && run.head_branch === branch) ||
    (run.event === 'release' && run.head_branch === tag)
  if (
    !trustedRef ||
    String(run.id) !== sourceRun ||
    run.path !== '.github/workflows/windows-release.yml' ||
    run.status !== 'completed' ||
    !['success', 'failure'].includes(run.conclusion) ||
    run.display_title !== `Verify Folio ${tag} on Windows x64 and ARM64`
  ) {
    throw Error('Expected a completed Windows release acceptance run for ' + tag)
  }
  return run
}

// A tag can be reused and an attachment can be replaced. A previous successful
// checksum must never certify a file uploaded after either runner checked it.
function checkAssets(release, jobs) {
  const verified = jobs.flatMap(job =>
    (job.steps ?? []).filter(step => step.name === checksumStep && step.conclusion === 'success'),
  )
  if (!verified.length) return
  const firstCheck = Math.min(...verified.map(step => Date.parse(step.completed_at)))
  const expected = [tgzName(release.tag_name), 'SHA256SUMS.txt']
  if (!Array.isArray(release.assets) || release.assets.length !== expected.length)
    throw Error('Unexpected Release asset set')
  const [digest, checksum] = expected.map(name => {
    const asset = release.assets.find(file => file.name === name)
    if (
      asset?.state !== 'uploaded' ||
      !/^sha256:[0-9a-f]{64}$/.test(asset.digest) ||
      !(Date.parse(asset.created_at) <= firstCheck)
    ) {
      throw Error('Missing or replaced asset since verification: ' + name)
    }
    return asset.digest.slice(7)
  })
  // Bind both public links to the exact single-line file verified on Windows.
  const line = digest + '  ' + expected[0]
  if (
    checksum !==
      createHash('sha256')
        .update(line + '\n')
        .digest('hex') ||
    !release.body?.includes(line) ||
    !release.body.includes(checksum + '  ' + expected[1])
  ) {
    throw Error('Release asset checksums no longer match the published download')
  }
  return digest
}

function readmeText(file) {
  if (
    file.type !== 'file' ||
    file.encoding !== 'base64' ||
    file.path !== 'README.md' ||
    typeof file.content !== 'string' ||
    !/^[a-f0-9]{40}$/.test(file.sha)
  ) {
    throw Error('Invalid README response')
  }
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Buffer.from(file.content, 'base64'))
}

// The built-in workflow token does not start push CI. Validate the complete
// proposed README here, then read the exact commit back after the write.
function checkedReadme(text, report) {
  const next = updateSection(text, report, true)
  for (const marker of [start, end]) {
    if (!text.split(/\r?\n/).includes(marker)) throw Error('Windows report markers must be on separate lines')
  }
  if (
    !next.startsWith(text.slice(0, text.indexOf(start))) ||
    !next.endsWith(text.slice(text.indexOf(end))) ||
    updateSection(next, report, true) !== next
  )
    throw Error('Unexpected README edit')
  checkEntry('README.md', Buffer.from(next))
  return next
}

async function updateReadme(api, branch, release, report) {
  const path = '/contents/README.md'
  for (let attempt = 1; attempt <= 3; attempt++) {
    const file = await api(path + '?ref=' + encodeURIComponent(branch))
    // Recheck Latest after each file read, including retries after concurrent edits.
    const latest = await api('/releases/latest')
    if (latest.id !== release.id || latest.tag_name !== release.tag_name || latest.draft || latest.prerelease) {
      return 'Kept README unchanged (not the latest stable release).'
    }
    const text = readmeText(file)
    const next = checkedReadme(text, report)
    if (text === next) return 'README already up to date.'
    let saved
    try {
      saved = await api(path, 'PUT', {
        branch,
        sha: file.sha,
        message: `更新 ${release.tag_name} 的 Windows 正式包验收结果`,
        content: Buffer.from(next).toString('base64'),
      })
    } catch (error) {
      if (error.status !== 409 || attempt === 3) throw error
      continue
    }
    const sha = saved.commit?.sha
    if (!/^[a-f0-9]{40}$/.test(sha) || readmeText(await api(path + '?ref=' + sha)) !== next)
      throw Error('Could not verify the committed README')
    return 'Updated and verified README on ' + branch + ' at ' + sha + '.'
  }
}

export async function publish(api, options, pause = wait) {
  const { tag, releaseId, branch, sourceRun, verifyResult } = options
  const run = sourceRun || options.run
  if (!/^v(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(tag) || !/^[1-9]\d*$/.test(run))
    throw Error('Invalid tag or run ID')
  const source = sourceRun && (await checkSourceRun(api, options))
  const jobs = await completedJobs(api, run, source ? undefined : verifyResult, pause)
  const release = await api('/releases/tags/' + tag)
  if (
    release.draft ||
    release.prerelease ||
    !release.published_at ||
    release.tag_name !== tag ||
    (releaseId && String(release.id) !== releaseId) ||
    (source && !(Date.parse(source.created_at) >= Date.parse(release.published_at)))
  ) {
    throw Error('Expected the original published stable Release for ' + tag)
  }
  const report = render(options, run, jobs, checkAssets(release, jobs))
  const body = updateSection(release.body ?? '', report)
  if (body !== release.body) {
    const saved = await api('/releases/' + release.id, 'PATCH', { body })
    if (saved.body !== body) throw Error('Could not verify the updated Release notes')
  }
  const result = await updateReadme(api, branch, release, report)
  return report + '\n\n' + result + '\n'
}

async function github(path, method = 'GET', data) {
  const response = await fetch('https://api.github.com/repos/' + process.env.GITHUB_REPOSITORY + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + process.env.GH_TOKEN,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw Object.assign(Error(`${method} ${path} returned ${response.status}`), { status: response.status })
  }
  return response.json()
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const env = process.env
  if (env.GITHUB_REPOSITORY !== 'Duuck-D/dsh-folio') throw Error('Unexpected report repository')
  const summary = await publish(github, {
    repo: env.GITHUB_REPOSITORY,
    tag: env.RELEASE_TAG,
    run: env.GITHUB_RUN_ID,
    branch: env.DEFAULT_BRANCH,
    releaseId: env.RELEASE_ID,
    sourceRun: env.SOURCE_RUN,
    verifyResult: env.VERIFY_RESULT,
  })
  console.log(summary)
  appendFileSync(env.GITHUB_STEP_SUMMARY, summary)
}
