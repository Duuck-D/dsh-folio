// Run before committing and in CI. Check staged bytes as well as the current
// checkout. An exported tree without Git metadata gets a filesystem walk.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const skipped = new Set(['node_modules', '.git', '.npm-cache', '.DS_Store', 'Thumbs.db', '__pycache__'])
const allowedJson =
  /^(?:\.prettierrc|tsconfig(?:\.core)?|src\/host\/tsconfig|(?:tests\/browser\/)?package(?:-lock)?|locale\/[\w-]+)\.json$/
const sensitive = [
  /(?:^|\/)(?:agents|skill)\.md$/i,
  /(?:^|\/)(?:docs\/)?(?:maintenance|actions|release|migration|runbook|handoff)(?:[.-].*)?\.md$/i,
  /(?:^|\/)(?:docs\/(?:fix-|showcase\/)|styles\/_inbox\/(?!README\.md$))/i,
  /(?:^|\/)(?:\.?private|internal|\.?local|node_modules|backup|backups|evidence|windows-lab|checks|profiles|storage|storages|vault|dsh-folio|maintenance|coverage|test-results|__pycache__)\//i,
  /(?:^|\/)\.(?!github\/|gitattributes$|gitignore$|prettierrc\.json$)/i,
  /(?:^|\/)(?:credentials?|cookies?|secrets?|tokens?|(?:config|settings)(?=\.(?:json|yaml|yml|ini|toml)$)|id_rsa|id_ed25519|dsh-folio-state|config\.local)(?:[.-]|$)/i,
  /(?:^|[.-])(?:local|private|secret|secrets|session|backup)(?:[.-]|$)/i,
  /(?:^|\/)[^/]*backup[^/]*\.(?:json|html)$/i,
  /(?:~|\.(?:sqlite\w*|db[0-9]*)(?:-.*)?|\.(?:bak\w*|pre-.*|old|orig|tmp|swp|log|jsonl|ndjson|dump|sql|har|pem|key|p12|pfx|crt|keystore|ppk|jks|patch|diff|zip|tar|gz|tgz|7z|rar|ttf|otf|ttc|woff|pyc))$/i,
]
const privateText = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-[A-Za-z0-9_-]{30,})\b/,
  /(?:^|\s)(?:_authToken|api[_-]?key|access[_-]?token|password)\s*[:=]\s*['"]?[a-zA-Z0-9_/-]{16,}/im,
  /https?:\/\/[^\s/:@]+:[^\s/@]+@/i,
  /(?:\/Users\/|[A-Za-z]:[\\/]+Users[\\/]+)[^\\/\s]+[\\/]/i,
]

export function checkEntry(name, data, fonts = new Map()) {
  const filename = name.normalize('NFC').replaceAll('\\', '/')
  if (
    sensitive.some(pattern => pattern.test(filename)) ||
    (/\.json$/i.test(filename) && !allowedJson.test(filename))
  ) {
    throw Error('Local data, configuration or private instructions are not allowed')
  }
  if (/\.(?:woff2|png)$/i.test(filename)) {
    if (filename.endsWith('.woff2') && fonts.get(filename) === createHash('sha256').update(data).digest('hex'))
      return
    if (
      /^docs\/preview\/[^/]+\.png$/.test(filename) &&
      data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
    )
      return
    throw Error('Unapproved image or font')
  }
  if (data.includes(0) || privateText.some(pattern => pattern.test(data.toString('utf8'))))
    throw Error('Unexpected binary, personal path or possible credential')
}

function walk(root, base = '') {
  return readdirSync(join(root, base), { withFileTypes: true }).flatMap(entry => {
    if (skipped.has(entry.name)) return []
    const name = base + entry.name
    return entry.isDirectory() ? walk(root, name + '/') : [name]
  })
}

export function checkSource(root) {
  const fonts = new Map(
    readFileSync(join(root, 'licenses/fonts.sha256'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(line => line.split('  ').reverse()),
  )
  const check = (name, data) => {
    try {
      checkEntry(name, data, fonts)
    } catch (error) {
      // Report the relative path, never file contents or local absolute paths.
      throw Error(error.message + ': ' + JSON.stringify(name))
    }
  }
  const git = (args, input) =>
    execFileSync('git', args, {
      cwd: root,
      input,
      maxBuffer: 256 * 1024 ** 2,
      env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0' },
    })
  let files
  if (existsSync(join(root, '.git'))) {
    const indexed = git(['ls-files', '--stage', '-z'])
      .toString()
      .split('\0')
      .filter(Boolean)
      .map(line => {
        const match = /^100(?:644|755) ([0-9a-f]+) 0\t(.+)$/u.exec(line)
        if (!match) throw Error('Unexpected Git entry, link or unresolved conflict')
        return { oid: match[1], name: match[2] }
      })
    if (indexed.length) {
      const blobs = git(['cat-file', '--batch'], indexed.map(item => item.oid + '\n').join(''))
      let offset = 0
      for (const { oid, name } of indexed) {
        const end = blobs.indexOf(10, offset)
        const [id, kind, size] = blobs.toString('ascii', offset, end).split(' ')
        const stop = end + 1 + Number(size)
        if (id !== oid || kind !== 'blob' || blobs[stop] !== 10) throw Error('Invalid staged blob')
        check(name, blobs.subarray(end + 1, stop))
        offset = stop + 1
      }
    }
    files = git(['ls-files', '--cached', '--others', '--exclude-standard', '-z'])
      .toString()
      .split('\0')
      .filter(Boolean)
  } else {
    files = walk(root)
  }
  for (const name of files) {
    const path = join(root, name)
    const file = lstatSync(path, { throwIfNoEntry: false })
    if (!file) continue // Removed from the worktree. Any staged version was checked above.
    if (!file.isFile()) throw Error('Not a regular file: ' + JSON.stringify(name))
    check(name, readFileSync(path))
  }
  return files.length
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log('Source file checks passed:', checkSource(process.cwd()))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
