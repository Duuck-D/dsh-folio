import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { chmodSync, lstatSync, mkdirSync, promises as fs } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeviceName } from '../core/filenames.ts'

export const pkg = fileURLToPath(new URL('../', import.meta.url))
// Match DSH's home expansion, including ~\... in Windows environments.
const configured = process.env.DSH_HOME
export const home = path.resolve(
  !configured?.trim()
    ? path.join(homedir(), '.dsh')
    : /^~(?:[\\/]|$)/.test(configured)
      ? path.join(homedir(), configured.slice(2))
      : configured,
)
export const builtin = path.join(pkg, 'styles')
export const instance = path.join(home, 'storages', __FOLIO_ID__)
export const stateFile = path.join(instance, 'settings.json')

// storages belongs to DSH, so never change its existing permissions. Only
// tighten our own instance directory after checking that this process owns it.
function checkedDirectory(dir: string, create: boolean, own = false) {
  if (create) {
    try {
      mkdirSync(dir, { mode: 0o700 })
    } catch (e) {
      if (codeOf(e) !== 'EEXIST') throw e
    }
  }
  const entry = lstatSync(dir, { throwIfNoEntry: false })
  if (!entry && !create) return
  if (!entry?.isDirectory() || entry.isSymbolicLink()) fail('storage', '请检查 DSH 主机上的画页目录')
  if (own && process.platform !== 'win32') {
    if (entry.uid !== process.getuid?.()) fail('storage', '请检查画页目录的所有者')
    if (create && entry.mode & 0o077) chmodSync(dir, 0o700)
  }
  return dir
}

export function storageDirectory(base: string) {
  if (!path.isAbsolute(base)) fail('storage', '请检查 DSH 主机的数据目录')
  mkdirSync(base, { recursive: true, mode: 0o700 })
  const parent = path.join(base, 'storages')
  checkedDirectory(parent, true)
  const dir = path.join(parent, __FOLIO_ID__)
  checkedDirectory(dir, true, true)
  return dir
}

// Read-only requests must not create an empty profile or follow a junction
// installed after startup.
export function directory(child?: 'styles' | 'fonts', create = false) {
  if (create) storageDirectory(home)
  else if (!checkedDirectory(path.dirname(instance), false) || !checkedDirectory(instance, false, true)) return
  return child ? checkedDirectory(path.join(instance, child), create) : instance
}

// Windows reserves device names even with an extension, e.g. NUL.md or COM1.ttf.
export function validFilename(name: string) {
  return process.platform !== 'win32' || (!/[<>:"/\\|?*\x00-\x1f]|[. ]$/.test(name) && !isDeviceName(name))
}

export class Problem extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message)
  }
}

export function fail(code: string, message: string): never {
  throw new Problem(code, message)
}

export function codeOf(e: unknown) {
  return e instanceof Error && 'code' in e ? e.code : undefined
}

export async function replaceFile(filename: string, text: string) {
  const temp = filename + '.' + randomUUID() + '.tmp'
  try {
    await fs.writeFile(temp, text, { mode: 0o600, flag: 'wx' })
    await fs.rename(temp, filename)
  } finally {
    await fs.unlink(temp).catch(() => {})
  }
}

export function reveal(file: string) {
  const [tool, ...args] =
    process.platform === 'darwin'
      ? ['open', '-R', file]
      : process.platform === 'win32'
        ? [
            path.join(process.env.SystemRoot || process.env.WINDIR || 'C:\\Windows', 'explorer.exe'),
            '/select,',
            file,
          ]
        : ['xdg-open', path.dirname(file)]
  return new Promise<void>((resolve, reject) => {
    const child = spawn(tool, args, { stdio: 'ignore', detached: true })
    child.once('error', reject)
    child.once('spawn', () => {
      child.unref()
      resolve()
    })
  })
}
