// Only the synthetic Web profiles created by the integration tests use these helpers.
import { execFileSync, spawn } from 'node:child_process'
import { mkdir, realpath, rm, symlink } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const windows = process.platform === 'win32'

export function llmDirectory(dsh, override = process.env.DSH_LLM_DIR) {
  if (override) return realpath(override)
  const cli = createRequire(dsh.entry)
  const manifest = '@deepseek-ai/dsh-llm/package.json'
  try {
    return realpath(path.dirname(cli.resolve(manifest)))
  } catch (err) {
    if (err.code !== 'MODULE_NOT_FOUND') throw err
    // In a non-hoisted install dsh-base owns the adapter dependency.
    const base = createRequire(cli.resolve('@deepseek-ai/dsh-base/package.json'))
    return realpath(path.dirname(base.resolve(manifest)))
  }
}

export function linkDirectory(from, to) {
  // Directory junctions work without Developer Mode or administrator rights.
  return symlink(path.resolve(from), to, windows ? 'junction' : 'dir')
}

export function removeFixture(root) {
  return rm(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 })
}

export function fixtureEnv(home, lang) {
  const temp = path.join(home, 'tmp')
  const env = {
    PATH: process.env.PATH,
    LANG: lang,
    HOME: home,
    DSH_HOME: path.join(home, '.dsh'),
    DSH_AGENTS_HOME: path.join(home, '.agents'),
    DSH_TELEMETRY_DISABLED: '1',
    TMPDIR: temp,
    TEMP: temp,
    TMP: temp,
  }
  if (windows) {
    // Do not inherit user credentials, profile directories or plugin configuration.
    for (const key of [
      'SystemRoot',
      'SystemDrive',
      'windir',
      'ComSpec',
      'PATHEXT',
      'ProgramFiles',
      'ProgramFiles(x86)',
    ]) {
      if (process.env[key]) env[key] = process.env[key]
    }
    env.USERPROFILE = home
    env.HOMEDRIVE = path.parse(home).root.slice(0, -1)
    env.HOMEPATH = home.slice(env.HOMEDRIVE.length)
    env.APPDATA = path.join(home, 'AppData', 'Roaming')
    env.LOCALAPPDATA = path.join(home, 'AppData', 'Local')
  }
  return env
}

export async function initProfile(dsh, cwd, env) {
  await mkdir(env.TMPDIR, { recursive: true })
  if (windows) {
    await mkdir(env.APPDATA, { recursive: true })
    await mkdir(env.LOCALAPPDATA, { recursive: true })
  }
  runDsh(dsh, ['web', '--help'], cwd, env)
}

export function runDsh(dsh, args, cwd, env) {
  execFileSync(dsh.command, [...dsh.args, ...args], { cwd, env, windowsHide: true, stdio: 'pipe' })
}

export async function startWeb(dsh, cwd, env, port = '0') {
  const args = [...dsh.args, 'web', '--no-open', '--host', '127.0.0.1', '--port', port]
  const host = spawn(dsh.command, args, { cwd, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
  const closed = new Promise(resolve => host.once('close', resolve))
  let error
  host.on('error', err => {
    error = err
  })
  let log = ''
  for (const stream of [host.stdout, host.stderr]) {
    stream.setEncoding('utf8').on('data', chunk => {
      log = (log + chunk).slice(-32000)
    })
  }
  const running = () => !error && host.exitCode === null && !host.signalCode
  async function stop() {
    if (host.pid && running()) host.kill(windows ? 'SIGTERM' : 'SIGINT')
    const timer = setTimeout(() => {
      if (host.pid && running()) host.kill('SIGKILL')
    }, 5000)
    try {
      await closed
    } finally {
      clearTimeout(timer)
    }
  }
  const deadline = Date.now() + 45000
  while (running() && Date.now() < deadline) {
    const match = log.match(/dsh web: (http:\/\/127\.0\.0\.1:\d+[^\s]*)\s/)
    if (match) return { url: match[1], running, stop }
    await wait(80)
  }
  await stop()
  if (error) throw error
  // DSH prints a single-use login URL. Never include it in a CI log.
  throw new Error('DSH 测试服务没有启动。' + log.replace(/http\S+/g, '[URL]').slice(-1200))
}
