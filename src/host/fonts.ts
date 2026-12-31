import path from 'node:path'
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { subsetFace } from '../core/typefaces.ts'
import type { FontRecord, Inventory } from '../core/model.ts'
import { builtin, pkg, directory, instance, validFilename } from './files.ts'
import { findAsset, fontTypes } from './http.ts'

export const included = path.join(pkg, 'assets', 'fonts')
export interface FontConfig {
  fontsRoot?: unknown
  fontRoots?: unknown
}
const keyOf = (name: string) => (process.platform === 'win32' ? name.toLowerCase() : name)

export function absolute(value: unknown) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (!path.isAbsolute(raw) || raw.includes('\0')) return ''
  // A single slash depends on the current drive. Accept a fully qualified
  // drive or UNC folder, never a Windows device or namespace path.
  if (process.platform === 'win32' && (path.parse(raw).root.length < 2 || /^[\\/]{2}[.?][\\/]/.test(raw)))
    return ''
  const folder = path.resolve(raw)
  const parts = folder.slice(path.parse(folder).root.length).split(path.sep)
  return parts.every(part => part && validFilename(part)) ? folder : ''
}

export function roots(...entries: unknown[]) {
  const dirs = new Map<string, string>()
  for (const entry of entries.flat(1)) {
    const dir = absolute(entry)
    if (dir && !dirs.has(keyOf(dir))) dirs.set(keyOf(dir), dir)
  }
  return [...dirs.values()]
}

async function aliasTable() {
  const text = await fs.readFile(path.join(builtin, '_FONT_ALIASES.md'), 'utf8').catch(() => '')
  const result: Record<string, string> = {}
  for (const line of text.split('\n')) {
    const [, , name, file] = line.split('|').map(cell => cell.trim().replace(/^`|`$/g, ''))
    if (!subsetFace.test(name || '') || !file || !fontTypes[path.extname(file).toLowerCase()]) continue
    if (/[\\:\0]/.test(file) || file.split('/').some(x => !x || x === '.' || x === '..')) continue
    result[name] = file
  }
  return result
}

// Do not follow directory symlinks. One pass per root and one shared pending
// request per inventory; alias-only lookups never walk mounted directories.
async function* walk(root: string, dir = ''): AsyncGenerator<string> {
  let entries
  try {
    entries = await fs.readdir(path.join(root, dir), { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    if (!validFilename(entry.name) || /[\\:\0]/.test(entry.name)) continue
    const rel = path.posix.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(root, rel)
    if (entry.isFile() && fontTypes[path.extname(rel).toLowerCase()]) yield rel
  }
}

export class Fonts {
  private readonly pending = new Map<boolean, Promise<Inventory>>()
  private aliasRequest?: Promise<Record<string, string>>
  constructor(
    private readonly initial: FontConfig,
    private readonly enabled: () => boolean,
  ) {}
  refresh() {
    this.pending.clear()
    this.aliasRequest = undefined
  }
  // Only operator configuration can supply absolute paths. RPC clients can
  // toggle a single directory dedicated to this instance. Never serialize the
  // configured paths or the host's home directory.
  private get shared() {
    const fixed = new Set([included, path.join(instance, 'fonts')].map(keyOf))
    const main = roots(this.initial.fontsRoot).find(p => !fixed.has(keyOf(p)))
    if (main) fixed.add(keyOf(main))
    const others = roots(this.initial.fontRoots).filter(p => !fixed.has(keyOf(p)))
    return { main, others }
  }
  get info() {
    const { main, others } = this.shared
    const mounted = this.enabled() ? ['personal'] : []
    return {
      fontsRoot: main ? 'shared' : '',
      extraFonts: [...mounted, ...others.map((_, index) => 'shared-' + (index + 1))],
      mounted,
    }
  }
  get paths() {
    const { main, others } = this.shared
    let provided
    if (this.enabled()) {
      try {
        provided = directory('fonts')
      } catch {
        // If a mount goes offline, still serve the reviewed bundled files.
      }
    }
    return roots(provided, others, main, included)
  }
  aliases() {
    return (this.aliasRequest ??= aliasTable())
  }
  get(full: boolean) {
    if (!this.pending.has(full)) {
      const promise = this.inventory(full).finally(() => {
        if (this.pending.get(full) === promise) this.pending.delete(full)
      })
      this.pending.set(full, promise)
    }
    return this.pending.get(full)!
  }
  private async inventory(full: boolean): Promise<Inventory> {
    const { info, paths } = this
    const aliasMap = { ...(await this.aliases()) }
    const data: Inventory = { ...info, aliasMap, installed: {} }
    const records = new Map<string, FontRecord>()
    if (full) {
      for (const dir of paths) {
        const root =
          keyOf(dir) === keyOf(included)
            ? 'builtin'
            : keyOf(dir) === keyOf(path.join(instance, 'fonts'))
              ? 'extra'
              : 'external'
        for await (const rel of walk(dir))
          if (!records.has(keyOf(rel))) records.set(keyOf(rel), { name: path.basename(rel), root, rel })
      }
      data.fonts = [...records.values()]
      // The editor stores a stable CSS identifier, never a mounted directory's name.
      // Keep these aliases out of the lightweight lookup and the AI draft generator.
      const bundled = new Set(Object.values(aliasMap).map(keyOf))
      for (const { rel, root } of data.fonts) {
        const key = keyOf(rel)
        if (root === 'builtin' || bundled.has(key)) continue
        const id = createHash('sha256').update(key).digest('hex').slice(0, 16)
        aliasMap['FolioLocal-' + id] = rel
      }
      for (const [key, rel] of Object.entries(aliasMap)) data.installed[key] = records.has(keyOf(rel))
      return data
    }
    await Promise.all(
      Object.entries(aliasMap).map(async ([key, rel]) => {
        data.installed[key] = !!(await findAsset(paths, rel))
      }),
    )
    return data
  }
}
