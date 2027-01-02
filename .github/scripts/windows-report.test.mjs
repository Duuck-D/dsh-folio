import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const workflow = read('../workflows/windows-release.yml')
const download = read('./windows-release.ps1')
const [header, ...steps] = workflow.split(/^      - /m)
const step = id => {
  const matches = steps.filter(body => body.includes('        id: ' + id + '\n'))
  assert.equal(matches.length, 1, 'Expected exactly one ' + id + ' step')
  return matches[0]
}

test('published releases and manual tag runs always use the native Windows matrix', () => {
  assert.match(
    header,
    /^on:\n  release:\n    types: \[published\]\n  workflow_dispatch:\n    inputs:\n      tag:/m,
  )
  assert.match(header, /      tag:\n        description: .*\n        required: true\n        type: string/)
  assert.doesNotMatch(workflow, /\b(?:sync|source_run)\b/i)
  assert.match(header, /RELEASE_TAG: \$\{\{ github\.event\.release\.tag_name \|\| inputs\.tag \}\}/)
  assert.match(
    header,
    /\(github\.event_name == 'release' && !github\.event\.release\.prerelease\) \|\|\s+github\.event_name == 'workflow_dispatch' \}\}/,
  )
  assert.match(header, /runs-on: \$\{\{ matrix\.runner \}\}/)
  assert.match(header, /fail-fast: false/)
  assert.match(header, /- runner: windows-2025\s+cpu: AMD64\s+arch: x64/)
  assert.match(header, /- runner: windows-11-arm\s+cpu: ARM64\s+arch: arm64/)
  assert.equal(steps.filter(s => s.includes('architecture: ${{ matrix.arch }}')).length, 2)
  assert.match(workflow, /\$env:RUNNER_ARCH -ne \$env:EXPECT_ARCH/)
  assert.match(workflow, /\$os -ne \$env:EXPECT_ARCH -or \$node -cne "win32-\$env:EXPECT_ARCH"/)
})

test('the only job has read-only repository access and exposes the token only to the downloader', () => {
  const jobs = workflow.split('\njobs:\n')[1]
  assert.deepEqual(jobs.match(/^  \S[^\n]*/gm), ['  verify:'])
  assert.deepEqual(workflow.match(/^ *permissions:.*$/gm), ['permissions:'])
  assert.match(workflow, /^permissions:\n  contents: read\n\n/m)
  assert.doesNotMatch(workflow, /:\s*write\b|\bsecrets\.|continue-on-error:/i)
  assert.match(workflow, /ref: refs\/tags\/\$\{\{ env\.RELEASE_TAG \}\}\s+persist-credentials: false/)
  assert.equal(workflow.match(/github\.token/gi)?.length, 1)
  assert.match(step('package'), /GH_TOKEN: \$\{\{ github\.token \}\}/)
  assert.match(step('package'), /RELEASE_ID: \$\{\{ github\.event\.release\.id \}\}/)
  assert.match(step('package'), /run: \.\/\.github\/scripts\/windows-release\.ps1\s*$/)
  assert.match(
    download,
    /release-tools\.py download [\s\S]*Remove-Item Env:GH_TOKEN[\s\S]*python .*extract-assets\.py/,
  )
  assert.match(download, /Get-FileHash .* -Algorithm SHA256/)
  assert.doesNotMatch(workflow + download, /gh (?:api|release)|\bPATCH\b|Invoke-RestMethod/i)
})

test('both runners verify the released TGZ in DSH and keep all outcomes in Actions', () => {
  assert.match(workflow, /if \(\$env:RELEASE_TAG -cnotmatch/)
  assert.match(step('tools'), /npm\.cmd install .*@deepseek-ai\/dsh.*pnpm@/)
  assert.match(step('host'), /plugin --profile web add .* --offline[\s\S]*windows-release\.mjs/)
  assert.match(step('browser'), /run: node \.github\/scripts\/windows-browser\.mjs/)
  for (const id of ['host', 'web', 'chat', 'aurabot'])
    assert.match(step(id), /Set-Location -LiteralPath \$env:FOLIO_ROOT/)
  assert.match(step('web'), /node tests\/integration\/dsh\.mjs --link --metadata --no-reader/)
  assert.match(step('chat'), /node tests\/integration\/chat-regression\.mjs/)
  assert.match(step('chat'), /\$LASTEXITCODE -or @\(\$chat\)\[-1\] -cne 'FOLIO_CHAT_PASS=11'/)
  assert.match(
    step('chat'),
    /'FOLIO_SHARED_LIBRARY_PASS=\*' .*Count -ne 1 -or\s+\$chat -cnotcontains 'FOLIO_SHARED_LIBRARY_PASS=4'/,
  )
  assert.match(step('aurabot'), /node tests\/integration\/aurabot\.mjs/)
  const summary = steps.at(-1)
  assert.match(summary, /\$env:FOLIO_TGZ .* SHA-256 \$env:FOLIO_SHA256" >> \$env:GITHUB_STEP_SUMMARY/)
  for (const id of ['tools', 'host', 'browser', 'web', 'chat', 'aurabot'])
    assert.ok(summary.includes('steps.' + id + '.outcome }}" >> $env:GITHUB_STEP_SUMMARY'), id)
})
