import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { scenarios } from './native-web.mjs'
import { resolveDsh } from '../../scripts/dsh.mjs'
import { fixtureEnv, initProfile, linkDirectory, llmDirectory, removeFixture, startWeb } from './runtime.mjs'

test('画页安装包只声明支持 DSH 0.4 的 rc.1 和 rc.2', async () => {
  const manifest = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.engines.dsh, '0.4.0-rc.1 || 0.4.0-rc.2')
})

test('原生 Web 矩阵保留本地安装、对话、两种混排顺序和快捷回复，侧栏独立运行', async () => {
  const { scripts } = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'))
  assert.equal(scripts['test:matrix'], 'node tests/integration/native-web.mjs')
  assert.deepEqual(scenarios, [
    ['--link', '--no-reader'],
    ['--no-reader'],
    ['--mixed', '--no-reader'],
    ['--mixed', '--no-reader', '--reverse'],
    ['--actions', '--no-reader'],
  ])
  for (const [name, command] of Object.entries(scripts)) {
    if (!command.includes('tests/integration/dsh.mjs')) continue
    for (const step of command.split(' && ')) {
      assert.ok(step.split(' ').includes('--no-reader'), name)
      assert.equal(step.split(' ').includes('--sidebar'), name === 'test:sidebar', name)
      assert.doesNotMatch(step, /--blocks/)
    }
  }
})

test('暂停的专项选项和无效顺序在启动宿主前失败，不能计入通过数', async t => {
  const root = await workspace(t)
  const env = { ...fixtureEnv(root, 'zh_CN.UTF-8'), DSH_BIN: path.join(root, 'missing.js') }
  for (const [module, args, reason] of [
    ['dsh', ['--blocks'], /--blocks 专项测试已暂停/],
    ['dsh', ['--mixed', '--blocks', '--no-reader'], /--blocks 专项测试已暂停/],
    ['dsh', ['--reverse'], /--reverse 需要搭配/],
    ['native-web', ['--blocks'], /原生 Web 矩阵不接受额外选项/],
  ]) {
    const entry = fileURLToPath(new URL('./' + module + '.mjs', import.meta.url))
    const result = spawnSync(process.execPath, [entry, ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true })
    assert.equal(result.status, 1)
    assert.match(result.stderr, reason)
    assert.doesNotMatch(result.stdout, /FOLIO_.*_PASS=/)
  }
})

async function workspace(t) {
  const root = await mkdtemp(path.join(tmpdir(), '画页 & 测试-'))
  t.after(() => removeFixture(root))
  return root
}

test('临时 DSH 仅使用隔离目录，保留中文、空格和特殊字符，关闭自己的 Web 子进程', async t => {
  const root = await workspace(t)
  const home = path.join(root, '用户 目录')
  const env = fixtureEnv(home, 'zh_CN.UTF-8')
  const entry = path.join(root, '模拟 dsh.mjs')
  await writeFile(
    entry,
    `
    import { homedir, tmpdir } from 'node:os'
    import { writeFileSync } from 'node:fs'
    const args = process.argv.slice(2)
    if (args.includes('--help')) {
      const { DSH_HOME, DSH_AGENTS_HOME, APPDATA, LOCALAPPDATA } = process.env
      writeFileSync('init.json', JSON.stringify({
        args, home: homedir(), temp: tmpdir(), DSH_HOME, DSH_AGENTS_HOME, APPDATA, LOCALAPPDATA,
      }))
    } else {
      writeFileSync('args.json', JSON.stringify(args))
      console.log('dsh web: http://127.0.0.1:4567/test')
      setInterval(() => {}, 1000)
    }
  `,
  )
  const dsh = await resolveDsh(entry)
  await initProfile(dsh, root, env)
  const init = JSON.parse(await readFile(path.join(root, 'init.json'), 'utf8'))
  assert.deepEqual(init.args, ['web', '--help'])
  assert.equal(init.home, home)
  assert.equal(init.temp, path.join(home, 'tmp'))
  assert.equal(init.DSH_HOME, path.join(home, '.dsh'))
  assert.equal(init.DSH_AGENTS_HOME, path.join(home, '.agents'))
  if (process.platform === 'win32') {
    assert.equal(init.APPDATA, path.join(home, 'AppData', 'Roaming'))
    assert.equal(init.LOCALAPPDATA, path.join(home, 'AppData', 'Local'))
  }
  const host = await startWeb(dsh, root, env)
  try {
    assert.equal(host.url, 'http://127.0.0.1:4567/test')
    assert(host.running())
    assert.deepEqual(JSON.parse(await readFile(path.join(root, 'args.json'), 'utf8')), [
      'web',
      '--no-open',
      '--host',
      '127.0.0.1',
      '--port',
      '0',
    ])
  } finally {
    await host.stop()
  }
  assert(!host.running())
})

test('启动失败能退出并隐藏 DSH 的一次性登录地址', async t => {
  const root = await workspace(t)
  const env = fixtureEnv(root, 'zh_CN.UTF-8')
  const command = path.join(root, 'missing.exe')
  await assert.rejects(startWeb({ command, args: [] }, root, env), { code: 'ENOENT' })
  const args = ['-e', "console.error('http://127.0.0.1:12345/?token=private');process.exitCode=1", '--']
  await assert.rejects(startWeb({ command: process.execPath, args }, root, env), err => {
    assert.match(err.message, /\[URL\]/)
    assert.doesNotMatch(err.message, /private/)
    return true
  })
})

test('解析 npm 提升的 DSH 依赖，清理测试目录时保留链接源', async t => {
  const root = await workspace(t)
  const scope = path.join(root, 'node_modules', '@deepseek-ai')
  const entry = path.join(scope, 'dsh', 'lib', 'bin.js')
  const llm = path.join(scope, 'dsh-llm')
  const profile = path.join(root, '临时 profile')
  await mkdir(path.dirname(entry), { recursive: true })
  await mkdir(llm)
  await writeFile(path.join(llm, 'package.json'), '{}')
  const source = await llmDirectory({ entry }, '')
  assert.equal(source, await realpath(llm))
  await mkdir(profile)
  const target = path.join(profile, 'dsh-llm')
  await linkDirectory(source, target)
  assert.equal(await realpath(target), source)
  await removeFixture(profile)
  assert.equal(await readFile(path.join(source, 'package.json'), 'utf8'), '{}')
})

test('DSH 依赖未提升时从 dsh-base 定位适配器，并保留自定义目录优先级', async t => {
  const root = await workspace(t)
  const cli = path.join(root, 'node_modules', '@deepseek-ai', 'dsh')
  const entry = path.join(cli, 'lib', 'bin.js')
  const base = path.join(cli, 'node_modules', '@deepseek-ai', 'dsh-base')
  const llm = path.join(base, 'node_modules', '@deepseek-ai', 'dsh-llm')
  await mkdir(path.dirname(entry), { recursive: true })
  await mkdir(llm, { recursive: true })
  await writeFile(path.join(base, 'package.json'), '{}')
  await writeFile(path.join(llm, 'package.json'), '{}')
  assert.equal(await llmDirectory({ entry }, ''), await realpath(llm))
  assert.equal(await llmDirectory({ entry }, root), await realpath(root))
})
