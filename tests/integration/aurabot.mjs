// Real DSH system-prompt assembly, synthetic presets. No Chrome, QQ connection, account or API key.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { resolveDsh } from '../../scripts/dsh.mjs'
import { fixtureEnv, initProfile, linkDirectory, removeFixture, startWeb } from './runtime.mjs'

const pkg = fileURLToPath(new URL('../..', import.meta.url))
const dsh = await resolveDsh()
const personas = [
  'aurabot-private',
  'aurabot-private-long',
  'aurabot-group-owner',
  'aurabot-social',
  'aurabot-autotelic',
]
const delegates = ['aurabot', 'aurabot-subagent', 'aurabot-custom']
// Only declare test roles. Do not load the actual bot or any of its state.
const patch = ['- insert:', '    - id: dsh-folio-probe', '      name: dsh-folio-probe']
for (const id of [...personas, ...delegates]) {
  const plugins = [{ id: 'time-context', name: '@deepseek-ai/dsh-time-context' }]
  if (personas.includes(id)) {
    plugins.push({
      id: 'persona',
      name: '@deepseek-ai/dsh-persona',
      config: { prefix: 'Test persona ' + id, complete: true },
    })
  }
  patch.push(
    '    - id: preset-' + id,
    "      name: '@deepseek-ai/dsh-agent-preset'",
    '      config: ' + JSON.stringify({ id, name: id, plugins }),
  )
}

async function measure(cwd, enabled) {
  const home = path.join(cwd, enabled ? 'with-folio' : 'plain')
  const result = path.join(home, 'result.json')
  const env = {
    ...fixtureEnv(home, 'en_US.UTF-8'),
    FOLIO_RESULT: result,
    FOLIO_ACCESS_CHECK: enabled ? '1' : '',
    FOLIO_PRESETS: JSON.stringify(['standard', ...personas, ...delegates, 'standard']),
  }
  await initProfile(dsh, cwd, env)
  const profile = path.join(env.DSH_HOME, 'profiles/web')
  const modules = path.join(profile, 'node_modules')
  const probe = path.join(modules, 'dsh-folio-probe')
  await mkdir(probe, { recursive: true })
  const json = (file, data) => writeFile(file, JSON.stringify(data, null, 2))
  await json(path.join(probe, 'package.json'), {
    name: 'dsh-folio-probe',
    version: '1.0.0',
    type: 'module',
    main: 'index.js',
  })
  await copyFile(new URL('./audience-probe.mjs', import.meta.url), path.join(probe, 'index.js'))
  await writeFile(path.join(profile, 'cordis.patch.yml'), patch.join('\n') + '\n')
  if (enabled) {
    const manifest = path.join(profile, 'package.json')
    const p = JSON.parse(await readFile(manifest, 'utf8'))
    p.dependencies ??= {}
    p.dependencies['dsh-folio'] = 'link:' + pkg
    p.dsh.profile.bundles.push('dsh-folio')
    await linkDirectory(pkg, path.join(modules, 'dsh-folio'))
    await json(manifest, p)
    const root = path.join(env.DSH_HOME, 'storages/dsh-folio')
    await mkdir(root, { recursive: true, mode: 0o700 })
    await json(path.join(root, 'settings.json'), { render: true, aesthetic: true, style: '', personalFonts: false })
  }
  const host = await startWeb(dsh, cwd, env)
  try {
    await writeFile(result + '.ready', '')
    for (let i = 0; i < 450 && host.running(); i++) {
      if (existsSync(result)) {
        const rows = JSON.parse(await readFile(result, 'utf8'))
        if (rows.error) throw Error(rows.error)
        return rows
      }
      await wait(100)
    }
    throw Error('DSH 测试实例未返回提示对照结果。请检查 DSH 版本及预设支持。')
  } finally {
    await host.stop()
  }
}

const root = await mkdtemp(path.join(tmpdir(), '画页 audience-'))
try {
  const baseline = await measure(root, false)
  const current = await measure(root, true)
  for (const id of [...personas, ...delegates, 'managed', 'standard', 'restored', 'fresh']) {
    const row = current[id]
    const normal = ['standard', 'restored', 'fresh'].includes(id)
    assert.equal(row.preset, normal || id === 'managed' ? 'standard' : id, id)
    assert.equal(row.managed, id === 'managed', id)
    assert.equal(row.persona, personas.includes(id), id)
    assert.equal(baseline[id].section, false, id)
    for (const key of ['section', 'protocol', 'guide', 'report']) assert.equal(row[key], normal, id + ' ' + key)
    assert.equal(row.allowReuse, normal, id + ' 复用权限')
    if (!normal) assert.equal(row.revisionBlocked, true, id + ' 宿主应在选择模型前拒绝局部建议')
    delete row.revisionBlocked
    delete row.allowReuse
    if (normal) assert.notEqual(row.digest, baseline[id].digest, id)
    else assert.deepEqual(row, baseline[id], id)
  }
  assert.deepEqual(current.standard, current.restored)
  assert.deepEqual(current.standard, current.fresh)
  console.log(
    '✓ AuraBot 隔离通过。基础预设、5 种人格、委派、新预设和托管上下文与空白安装一致，9 个受保护场景均拒绝局部建议。Web 自由设计和复用权限正常。',
  )
} finally {
  await removeFixture(root)
}
