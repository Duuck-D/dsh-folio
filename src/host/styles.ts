import { lstatSync, readFileSync, realpathSync, promises as fs } from 'node:fs'
import path from 'node:path'
import { appearanceOf, visualFor, isBuiltin, builtins } from '../design/themes.ts'
import { isDeviceName } from '../core/filenames.ts'
import { record, type StyleDocument, type FontParts, type Draft } from '../core/model.ts'
import { builtin, directory, Problem, fail, replaceFile, codeOf, reveal, validFilename } from './files.ts'

const roles: Record<keyof FontParts, string> = { title: '标题', subtitle: '副标题', body: '正文', deco: '装饰' }
const roleKeys = Object.keys(roles) as (keyof FontParts)[]
const blank = (): FontParts => ({ title: [], subtitle: [], body: [], deco: [] })
const valid = (s: unknown): s is string =>
  typeof s === 'string' &&
  /^[\p{L}\p{N}][\p{L}\p{N}._ -]{0,59}$/u.test(s) &&
  !s.includes('..') &&
  validFilename(s)
const line = (x: unknown) => (typeof x === 'string' ? x.replace(/[\r\n]+/g, ' ').trim() : '')
const colors = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b/gi

function fontGroups(text: string) {
  const out = blank()
  for (const section of text.split(/[;；]/)) {
    const [label, list] = section.trim().split(/[：:]/, 2)
    const key = roleKeys.find(k => roles[k] === label?.trim())
    if (key && list) out[key] = list.split(/[/、]/).map(line).filter(Boolean).slice(0, 6)
  }
  return out
}

export function draftOf(input: Record<string, unknown>): Draft {
  const name = line(input.name)
  let slug = line(input.slug)
  if (!slug) {
    slug = name.replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^[-._]+|[-._]+$/g, '')
    if (process.platform === 'win32' && isDeviceName(slug)) slug = 'style-' + slug
  }
  const fonts = blank()
  for (const key of roleKeys) {
    const values = record(input.fonts)[key]
    if (Array.isArray(values))
      fonts[key] = values
        .filter((v): v is string => typeof v === 'string' && !!v && !/[\\/\r\n;；]/.test(v))
        .slice(0, 6)
  }
  return {
    name,
    slug,
    fonts,
    scene: line(input.scene),
    tags: line(input.tags),
    colors: Array.isArray(input.colors)
      ? input.colors
          .filter(
            (x): x is string => typeof x === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(x),
          )
          .slice(0, 12)
      : [],
    desc: typeof input.desc === 'string' ? input.desc.trim() : '',
    appearance: appearanceOf(input.appearance),
  }
}

export function decodeStyle(slug: string, raw: string): StyleDocument {
  const title = /^#[ \t]+(.+)$/m.exec(raw)?.[1] || slug
  const name = title.endsWith('（' + slug + '）')
    ? title.slice(0, -slug.length - 2)
    : title.replace(/\s*[（(].*$/, '')
  const palette = /^> - 色板[^：\n]*[：:][ \t]*(.*)$/m.exec(raw)?.[1]
  const meta = /^> - 排版参数：[ \t]*(\{[^\n]*\})[ \t]*$/m.exec(raw)?.[1]
  const fonts = /字体[：:][ \t]*(.*)/.exec(raw)?.[1] || ''
  let appearance = {}
  if (meta)
    try {
      appearance = appearanceOf(JSON.parse(meta))
    } catch {
      /* Invalid hand-edited metadata falls back to the theme defaults. */
    }
  const data = {
    slug,
    name,
    fonts,
    appearance,
    fontCats: fontGroups(fonts),
    custom: !isBuiltin(slug) && /^> - 主义\/流派：用户自定义\s*$/m.test(raw),
    colors: (palette !== undefined
      ? (palette.match(colors) ?? [])
      : [...new Set(raw.match(colors) || [])]
    ).slice(0, 12),
    scene: /适用场景[：:][ \t]*(.*)/.exec(raw)?.[1] || '',
    tags: /标签[：:][ \t]*(.*)/.exec(raw)?.[1] || '',
    desc: '',
  }
  // A paragraph may span several lines in existing hand-edited documents.
  const section = raw
    .split(/\r?\n##[ \t]+/)
    .slice(1)
    .find(s => /^(这是什么|设计思路|判断准则)/.test(s))
  if (section) data.desc = section.split(/\r?\n/).slice(1).join('\n').trim()
  return { ...data, visual: visualFor(data) }
}

function encodeStyle(d: Draft) {
  const fonts = roleKeys
    .filter(k => d.fonts[k].length)
    .map(k => roles[k] + '：' + d.fonts[k].join(' / '))
    .join('；')
  const swatches = d.colors.map(c => '`' + c + '`').join(' / ')
  return [
    '# ' + d.name + '（' + d.slug + '）',
    '',
    '> - 主义/流派：用户自定义',
    '> - 适用场景：' + (d.scene || '自定义'),
    '> - 标签：' + (d.tags || '自定义'),
    '> - 色板（底色、文字、主色、辅助色）：' + (swatches || '自动配色'),
    '> - 字体：' + (fonts || '系统阅读字体'),
    '> - 排版参数：' + JSON.stringify(d.appearance),
    '',
    '## 设计思路',
    '',
    d.desc || '先给读者结论，随后列出依据。',
    '',
    '## 使用说明',
    '',
    '在画页的卡片风格中预览并应用。设计说明由同一 DSH 实例的使用者共享。后续生成使用提炼的版式参数。',
    '',
  ].join('\n')
}

interface Source {
  file: string
  document: StyleDocument
}
// The installation is read-only. Only the presets in the bundled catalogue
// belong there. All user documents live in this plugin's own data directory.
export class Styles {
  private stylePath(slug: string) {
    if (isBuiltin(slug)) return path.join(builtin, slug.toLowerCase() + '.md')
    const personal = directory('styles')
    return personal && path.join(personal, slug + '.md')
  }
  // Startup must restore the prompt before DSH asks for its first section.
  restore(slug: unknown) {
    if (!valid(slug)) return null
    try {
      const file = this.stylePath(slug)
      if (!file) return null
      const stat = lstatSync(file)
      if (!stat.isFile() || (!isBuiltin(slug) && stat.nlink !== 1) || stat.size > 1024 * 1024) return null
      const source = process.platform === 'win32' ? realpathSync.native(file) : file
      return decodeStyle(path.basename(source).slice(0, -3), readFileSync(source, 'utf8'))
    } catch {
      return null
    }
  }
  private async read(slug: string): Promise<Source | undefined> {
    if (!valid(slug)) return
    const file = this.stylePath(slug)
    if (!file) return
    try {
      const stat = await fs.lstat(file)
      if (!stat.isFile() || (!isBuiltin(slug) && stat.nlink !== 1) || stat.size > 1024 * 1024) return
      // Windows may open Mixed.md when a client sends "mixed". Keep the
      // stored identifier stable across selection, edits and deletion.
      const source = process.platform === 'win32' ? await fs.realpath(file) : file
      const name = path.basename(source).slice(0, -3)
      return { file: source, document: decodeStyle(name, await fs.readFile(source, 'utf8')) }
    } catch (e) {
      if (codeOf(e) !== 'ENOENT') throw e
    }
  }
  async get(slug: unknown) {
    if (slug === '') return null
    const result = valid(slug) && (await this.read(slug))
    if (!result) fail('bad-request', '不存在这个风格')
    return result.document
  }
  async list(personalOnly = false) {
    const names = personalOnly ? [] : Object.keys(builtins)
    const personal = directory('styles')
    const files = personal ? await fs.readdir(personal, { withFileTypes: true }) : []
    for (const file of files) {
      if (!file.isFile() || !(process.platform === 'win32' ? /\.md$/i : /\.md$/).test(file.name)) continue
      const slug = file.name.slice(0, -3)
      if (valid(slug) && !isBuiltin(slug)) names.push(slug)
    }
    const items = await Promise.all(names.map(name => this.read(name).catch(() => undefined)))
    return items.flatMap(item => (item ? [item.document] : []))
  }
  async show(slug: unknown) {
    const found = valid(slug) && (await this.read(slug))
    if (!found) fail('not-found', '风格文件不存在')
    await reveal(found.file)
    return { opened: found.document.slug }
  }
  private async editable(slug: unknown) {
    const found = valid(slug) && (await this.read(slug))
    if (!found) fail('not-found', '没有找到风格文件')
    if (!found.document.custom) fail('forbidden', '请先复制内置风格')
    return found
  }
  async save(input: Record<string, unknown>, create: boolean) {
    const draft = draftOf(input),
      slug = draft.slug
    if (process.platform === 'win32' && isDeviceName(slug))
      fail('bad-request', '文件标识使用了 Windows 保留的设备名，请在开头加上“style-”')
    if (process.platform === 'win32' && slug.endsWith('.'))
      fail('bad-request', 'Windows 文件标识不能以句点（.）结尾')
    if (!valid(slug) || !draft.name) fail('bad-request', '请填写名称，标识须以文字或数字开头，最多 60 字')
    if (create && (isBuiltin(slug) || (await this.read(slug)))) fail('conflict', '这个标识已经存在')
    const before = create ? null : await this.editable(slug)
    if (before) draft.slug = before.document.slug
    if (before && input.appearance === undefined) draft.appearance = before.document.appearance
    const text = encodeStyle(draft)
    if (Buffer.byteLength(text) > 1024 * 1024) fail('bad-request', '风格内容过长，请缩短设计说明')
    try {
      const personal = directory('styles', true)
      if (!personal) fail('write-failed', '自定义风格目录不可用')
      if (before) await replaceFile(before.file, text)
      else await fs.writeFile(path.join(personal, slug + '.md'), text, { flag: 'wx', mode: 0o600 })
    } catch (e) {
      if (e instanceof Problem) throw e
      if (codeOf(e) === 'EEXIST') fail('conflict', '这个标识已经存在')
      fail('write-failed', '无法保存风格，请检查目录权限')
    }
    return decodeStyle(draft.slug, text)
  }
  async remove(slug: unknown, afterRemoval: (removed: string) => Promise<void>) {
    const source = await this.editable(slug)
    const temp = source.file + '.removing-' + crypto.randomUUID()
    if (!directory('styles')) fail('not-found', '自定义风格目录不可用')
    await fs.rename(source.file, temp)
    try {
      await afterRemoval(source.document.slug)
    } catch (e) {
      await fs.rename(temp, source.file)
      throw e
    }
    await fs.unlink(temp)
    return { deleted: source.document.slug }
  }
}
