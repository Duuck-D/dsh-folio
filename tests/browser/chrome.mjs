// Launch an isolated browser with a temporary profile and an OS-assigned port.
// No access to other browser profiles, no third-party driver required.
import { spawn } from 'node:child_process'
import { access, constants, mkdir, mkdtemp, readFile, realpath, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'

const defaultChrome = {
  darwin: 'chrome-headless-shell',
  linux: 'google-chrome',
}

// Keep screenshots out of source trees and distributable assets. Check the
// nearest existing ancestor first, including when the path crosses a symlink.
export async function screenshotDirectory(value = process.env.VCP_SHOTS) {
  if (!value || !path.isAbsolute(value)) throw Error('--screenshots 需要指定仓库外的 VCP_SHOTS 绝对路径')
  const root = await realpath(new URL('../../', import.meta.url))
  const check = dir => {
    const rel = path.relative(root, dir)
    if (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel))
      throw Error('VCP_SHOTS 必须位于仓库外')
    return dir
  }
  const target = path.resolve(value)
  for (let dir = target; ; dir = path.dirname(dir)) {
    try {
      check(await realpath(dir))
      break
    } catch (error) {
      if (error.code !== 'ENOENT' || path.dirname(dir) === dir) throw error
    }
  }
  await mkdir(target, { recursive: true })
  return check(await realpath(target))
}

// Edge can live in Program Files (x86) even on ARM64. Don't infer the
// executable's architecture from its directory or depend on the C: drive.
export function windowsBrowserPaths(env = process.env) {
  if (env.CHROME_PATH) return [env.CHROME_PATH]
  const drive = env.SystemDrive || 'C:'
  const roots = new Set(
    [
      env.ProgramW6432,
      env.ProgramFiles || drive + '\\Program Files',
      env['ProgramFiles(x86)'] || drive + '\\Program Files (x86)',
      env.LOCALAPPDATA,
    ].filter(Boolean),
  )
  return [
    'Microsoft\\Edge\\Application\\msedge.exe',
    'Google\\Chrome\\Application\\chrome.exe',
    'Chromium\\Application\\chrome.exe',
  ].flatMap(file => Array.from(roots, root => path.win32.join(root, file)))
}

export async function windowsBrowser(env = process.env) {
  for (const file of windowsBrowserPaths(env)) {
    const info = await stat(file).catch(() => undefined)
    if (info?.isFile()) return file
  }
  throw new Error('Windows 测试找不到 Edge、Chrome 或 Chromium，请将 CHROME_PATH 设为可执行文件的完整路径。')
}

// Check the executable itself, including symlinks found on PATH, before
// creating a profile. Never fall back to desktop Chrome on macOS.
export async function macHeadless(binary = defaultChrome.darwin, paths = process.env.PATH) {
  const shell = defaultChrome.darwin
  const fail = () => Error('macOS 测试需使用专用 chrome-headless-shell，请检查 CHROME_PATH。')
  if (path.basename(binary) !== shell) throw fail()
  const candidates =
    binary.includes('/') || binary.includes(path.sep)
      ? [binary]
      : (paths || '')
          .split(path.delimiter)
          .filter(Boolean)
          .map(dir => path.join(dir, shell))
  for (const file of candidates) {
    const target = await realpath(file).catch(() => undefined)
    if (!target) continue
    if (path.basename(target) !== shell) throw fail()
    await access(target, constants.X_OK).catch(() => {
      throw fail()
    })
    return target
  }
  throw fail()
}

async function stopBrowser(chrome, endpoint) {
  if (!chrome?.pid || chrome.exitCode != null || chrome.signalCode != null) return
  const done = once(chrome, 'exit')
  const hard = setTimeout(() => chrome.kill('SIGKILL'), 5000)
  let socket
  try {
    // On Windows SIGTERM terminates the parent abruptly, leaving children
    // holding profile files. Ask this isolated browser to exit first.
    if (endpoint) {
      socket = new WebSocket(endpoint)
      socket.onopen = () => socket.send(JSON.stringify({ id: 1, method: 'Browser.close' }))
    } else {
      chrome.kill('SIGTERM')
    }
    await done
  } finally {
    clearTimeout(hard)
    socket?.close()
  }
}

export async function withChrome(fn, profileRoot = tmpdir(), { windowsDesktop = false } = {}) {
  // Fullscreen needs a desktop window on some Windows Edge builds. Keep that
  // opt-in run confined to the disposable Windows VM, never a local desktop.
  if (windowsDesktop && (process.platform !== 'win32' || process.env.GITHUB_ACTIONS !== 'true'))
    throw Error('桌面全屏测试仅限 GitHub Actions 的 Windows 运行器。')
  const requested = process.env.CHROME_PATH || defaultChrome[process.platform] || 'chromium'
  let binary = requested
  if (process.platform === 'darwin') binary = await macHeadless(requested)
  if (process.platform === 'win32') binary = await windowsBrowser()
  const dir = await mkdtemp(path.join(profileRoot, 'vcp-browser-'))
  let chrome, endpoint, failure
  try {
    chrome = spawn(
      binary,
      [
        ...(windowsDesktop ? [] : ['--headless=new']),
        '--disable-gpu',
        '--disable-extensions',
        '--no-first-run',
        // A throwaway HOME has no login keychain. Never ask the OS to create or
        // repair one for an isolated test browser, including during DSH upgrades.
        '--use-mock-keychain',
        '--password-store=basic',
        '--disable-sync',
        '--lang=zh-CN',
        '--accept-lang=zh-CN,zh',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--remote-debugging-port=0',
        '--noerrdialogs',
        '--disable-component-update',
        '--remote-debugging-address=127.0.0.1',
        '--user-data-dir=' + dir,
        '--window-size=1280,900',
        '--force-device-scale-factor=1',
        'about:blank',
      ],
      { stdio: 'ignore', windowsHide: !windowsDesktop },
    )
    chrome.on('error', err => {
      failure = err
    })
    for (let i = 0; i < 300; i++) {
      if (failure) throw failure
      if (chrome.exitCode != null || chrome.signalCode != null)
        throw new Error(path.basename(binary) + ' exited at startup: ' + (chrome.exitCode ?? chrome.signalCode))
      const info = await readFile(path.join(dir, 'DevToolsActivePort'), 'utf8').catch(() => '')
      const [port, socket] = info.split(/\r?\n/)
      if (/^\d+$/.test(port) && socket?.startsWith('/devtools/browser/')) {
        const host = '127.0.0.1:' + port
        endpoint = 'ws://' + host + socket
        return await fn('http://' + host)
      }
      await delay(100)
    }
    throw new Error(path.basename(binary) + ' startup timed out')
  } finally {
    try {
      await stopBrowser(chrome, endpoint)
    } finally {
      await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
    }
  }
}

async function closePage(cdp, id) {
  // Chrome acknowledges /close before pagehide completes. The next scenario
  // must not clear shared storage while this page still holds its Web Locks.
  const signal = AbortSignal.timeout(5000)
  await (await fetch(cdp + '/json/close/' + id, { signal })).text()
  while (true) {
    const targets = await (await fetch(cdp + '/json/list', { signal })).json()
    if (!targets.some(t => t.id === id)) return
    await delay(20, undefined, { signal })
  }
}

export async function withPage(cdp, fn) {
  const tab = await (await fetch(cdp + '/json/new?about:blank', { method: 'PUT' })).json()
  const ws = new WebSocket(tab.webSocketDebuggerUrl)
  const pending = new Map()
  let lastId = 0
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId
      const timer = setTimeout(() => {
        pending.delete(id)
        reject(new Error(method + ' timeout'))
      }, 30000)
      pending.set(id, { resolve, reject, timer })
      ws.send(JSON.stringify({ id, method, params }))
    })
  // Page.navigate may resolve before the new execution context exists. Match the
  // document's own loader, even if its event arrives before the command reply.
  let documentReady
  async function navigate(url) {
    await send('Page.setLifecycleEventsEnabled', { enabled: true })
    let timer, loaderId
    const seen = new Set()
    const { promise, resolve } = Promise.withResolvers()
    documentReady = event => {
      if (event.name !== 'DOMContentLoaded') return
      seen.add(event.loaderId)
      if (loaderId === event.loaderId) resolve()
    }
    try {
      const page = await send('Page.navigate', { url })
      if (page.errorText || !page.loaderId) throw Error(page.errorText || 'Missing page loader')
      loaderId = page.loaderId
      if (seen.has(loaderId)) return
      await Promise.race([
        promise,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error('DOMContentLoaded timeout')), 10000)
        }),
      ])
    } finally {
      clearTimeout(timer)
      documentReady = undefined
    }
  }
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data)
    if (msg.method === 'Page.lifecycleEvent') documentReady?.(msg.params)
    const p = pending.get(msg.id)
    if (!p) return
    pending.delete(msg.id)
    clearTimeout(p.timer)
    if (msg.error) p.reject(new Error(msg.error.message))
    else p.resolve(msg.result)
  }
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (result.exceptionDetails)
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
    return result.result.value
  }
  let completed = false
  try {
    await new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = () => reject(new Error('Chrome WebSocket failed'))
    })
    await send('Page.enable')
    const result = await fn({ send, evaluate, navigate })
    completed = true
    return result
  } finally {
    for (const { timer } of pending.values()) clearTimeout(timer)
    ws.close()
    try {
      await closePage(cdp, tab.id)
    } catch (error) {
      // Preserve the original failure if the scenario itself failed.
      if (completed) throw new Error('Browser tab did not close: ' + tab.id, { cause: error })
    }
  }
}
