import { access, constants, readFile, realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'

export function expandHome(value) {
  return /^~(?:[\\/]|$)/.test(value) ? path.join(homedir(), value.slice(2)) : value
}

export function dshHome(value = process.env.DSH_HOME) {
  return value?.trim() ? path.resolve(expandHome(value)) : path.join(homedir(), '.dsh')
}

// On Windows npm writes shell shims next to node_modules (global) or in
// node_modules/.bin (local). Resolve the JavaScript entry directly so paths
// with spaces and shell metacharacters stay a single argument.
async function npmEntry(shim) {
  const dir = path.dirname(shim)
  const modules =
    path.basename(dir).toLowerCase() === '.bin' ? path.dirname(dir) : path.join(dir, 'node_modules')
  const root = await realpath(path.join(modules, '@deepseek-ai', 'dsh'))
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.dsh
  const entry = typeof bin === 'string' && (await realpath(path.resolve(root, bin)))
  if (
    pkg.name !== '@deepseek-ai/dsh' ||
    !entry ||
    !entry.startsWith(root + path.sep) ||
    !/\.[cm]?js$/i.test(entry)
  )
    throw Error('DSH 安装清单缺少有效的 JavaScript 入口，请使用 DSH_BIN 指定入口文件')
  return entry
}

export async function resolveDsh(bin = process.env.DSH_BIN || 'dsh', searchPath = process.env.PATH || '') {
  const explicit = path.isAbsolute(bin) || bin !== path.basename(bin)
  const bases = explicit
    ? [path.resolve(bin)]
    : searchPath
        .split(path.delimiter)
        .map(dir => dir.replace(/^"(.*)"$/, '$1'))
        .filter(path.isAbsolute)
        .map(dir => path.join(dir, bin))
  const extensions =
    process.platform === 'win32' && !path.extname(bin) ? ['.exe', '.cmd', '.bat', '.ps1', ''] : ['']
  for (const base of bases) {
    for (const ext of extensions) {
      const file = base + ext
      try {
        if (!(await stat(file)).isFile()) continue
        if (!explicit && process.platform !== 'win32') await access(file, constants.X_OK)
      } catch {
        continue
      }
      const resolved = await realpath(file)
      const entry = /\.(cmd|ps1|bat)$/i.test(resolved) ? await npmEntry(resolved) : resolved
      return /\.[cm]?js$/i.test(entry)
        ? { command: process.execPath, args: [entry], entry }
        : { command: entry, args: [], entry }
    }
  }
  throw Error('未找到 DSH，请检查 PATH 或使用 DSH_BIN 指定入口文件')
}
