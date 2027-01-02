import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { macHeadless, windowsBrowser, windowsBrowserPaths, withChrome, withPage } from './browser/chrome.mjs'
import { createFixture, freshOrigin, server } from './browser/serve.mjs'

test('浏览器场景使用不同端口，跳过 Fetch 禁止的端口并保留其他错误', async t => {
  t.after(() => {
    if (server.listening) server.close()
    server.closeAllConnections()
  })
  const request = globalThis.fetch
  let blocked = 5
  let fail = false
  const failure = new TypeError('fetch failed', { cause: new Error('connection refused') })
  t.mock.method(globalThis, 'fetch', url => {
    if (fail) throw failure
    if (blocked > 0) {
      blocked--
      throw new TypeError('fetch failed', { cause: new Error('bad port') })
    }
    return request(url)
  })
  const first = await freshOrigin(25)
  assert.equal(blocked, 0)
  assert.notEqual(await freshOrigin(), first)
  fail = true
  await assert.rejects(freshOrigin(), error => error === failure)
  assert.equal(server.listening, false)
})

test('并发浏览器隔离故障、请求与端口，轮换一边不会中断另一边', async t => {
  const a = createFixture()
  const b = createFixture()
  t.after(() => Promise.all([a.close(), b.close()]))
  const [left, right] = await Promise.all([a.freshOrigin(), b.freshOrigin()])
  assert.notEqual(left, right)
  const render = '/dsh-folio/vendor/folio-render.js'
  const get = async url => {
    const response = await fetch(url)
    await response.arrayBuffer()
    return response.status
  }
  assert.equal(await get(left + '/__fail-engine-once'), 204)
  assert.equal(await get(right + render), 200)
  assert.equal(await get(left + render), 503)
  assert.equal(await get(left + '/__fail-engine-once'), 204)
  const next = await a.freshOrigin()
  assert.notEqual(next, left)
  assert.equal(await get(next + render), 200)
  assert.equal(await get(right + render), 200)
})

test('Windows AMD64 和 ARM64 探测系统及用户级浏览器，支持非系统盘、空格及中文路径', () => {
  const env = {
    ProgramW6432: 'D:\\Program Files',
    ProgramFiles: 'D:\\Program Files',
    'ProgramFiles(x86)': 'E:\\Program Files (x86)',
    LOCALAPPDATA: 'F:\\用户目录\\测试 用户\\AppData\\Local',
  }
  const paths = windowsBrowserPaths(env)
  assert.deepEqual(paths.slice(0, 3), [
    'D:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'E:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'F:\\用户目录\\测试 用户\\AppData\\Local\\Microsoft\\Edge\\Application\\msedge.exe',
  ])
  assert(paths.includes('D:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'))
  assert(paths.includes('F:\\用户目录\\测试 用户\\AppData\\Local\\Chromium\\Application\\chrome.exe'))
  assert.equal(new Set(paths).size, paths.length)
  assert.equal(
    windowsBrowserPaths({ SystemDrive: 'Z:' })[0],
    'Z:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  )
})

test('Windows 显式指定 CHROME_PATH 时路径失效也不回退到其他浏览器', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'dsh-folio 浏览器-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const file = path.join(root, 'chrome-headless-shell.exe')
  const env = { CHROME_PATH: file }
  assert.deepEqual(windowsBrowserPaths(env), [file])
  await assert.rejects(windowsBrowser(env), /CHROME_PATH/)
  await writeFile(file, '')
  assert.equal(await windowsBrowser(env), file)
})

test('真实无界面浏览器在含中文及空格的临时目录运行，场景出错后也回收用户配置', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'dsh-folio 临时配置-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const failure = new Error('测试场景中断')
  await assert.rejects(
    withChrome(async cdp => {
      assert.match(cdp, /^http:\/\/127\.0\.0\.1:\d+$/)
      assert.match((await readdir(root))[0], /^vcp-browser-/)
      await withPage(cdp, async ({ evaluate, navigate }) => {
        for (const title of ['first', 'second']) {
          await navigate('data:text/html,<title>' + title + '</title>')
          assert.equal(await evaluate('document.title'), title)
        }
        assert.equal(await evaluate('devicePixelRatio'), 1)
        throw failure
      })
    }, root),
    error => error === failure,
  )
  assert.deepEqual(await readdir(root), [])
})

test('场景结束后等待标签页真正退出，避免旧页的写锁干扰下一场景', async () => {
  await withChrome(async cdp => {
    let id
    const isOpen = async () => (await (await fetch(cdp + '/json/list')).json()).some(t => t.id === id)
    await withPage(cdp, async ({ send, evaluate }) => {
      id = (await send('Target.getTargetInfo')).targetInfo.targetId
      assert.equal(await isOpen(), true)
      await evaluate(`window.addEventListener('pagehide', () => {
        const until = performance.now() + 160
        while (performance.now() < until) {}
      })`)
    })
    assert.equal(await isOpen(), false)
  })
})

test('macOS 浏览器测试找不到专用程序时直接停止，拒绝桌面应用及伪装的路径', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'dsh-folio-headless-check-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const executable = 'chrome-headless-shell'
  const shell = path.join(dir, executable)
  const desktop = path.join(dir, 'Google Chrome')
  const needed = /专用 chrome-headless-shell/
  await assert.rejects(macHeadless(undefined, dir), needed)
  await writeFile(desktop, '', { mode: 0o700 })
  await assert.rejects(macHeadless(desktop), needed)
  if (process.platform !== 'win32') {
    await symlink(desktop, shell)
    await assert.rejects(macHeadless(shell), needed)
    await assert.rejects(macHeadless(undefined, dir), needed)
    await rm(shell)
  }
  await writeFile(shell, '', { mode: 0o700 })
  assert.equal(await macHeadless(undefined, dir), await realpath(shell))
  assert.equal(await macHeadless(shell), await realpath(shell))
})
