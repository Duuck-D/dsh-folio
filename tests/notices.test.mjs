import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { Notices, verifyFonts } from '../scripts/notices.mjs'

test('生成许可清单时识别工作树外的链接依赖，忽略未打包的代码', async () => {
  const notices = new Notices()
  await assert.rejects(notices.file(), /No bundled dependencies/)
  notices.add({
    outputs: {
      'bundle.js': {
        inputs: {
          'src/main.ts': { bytesInOutput: 12 },
          'node_modules/unused/index.js': { bytesInOutput: 0 },
          '../linked/node_modules/@vendor/core/main.js': { bytesInOutput: 10 },
          'C:\\lab\\node_modules\\chart\\index.js': { bytesInOutput: 15 },
          'node_modules/dom/index.js': { bytesInOutput: 5 },
        },
      },
    },
  })
  assert.deepEqual(
    [...notices.modules],
    ['../linked/node_modules/@vendor/core', 'C:/lab/node_modules/chart', 'node_modules/dom'],
  )
})

test('只合并相同的完整许可文本，保留子包、间接依赖及内联助手的声明', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'folio-notices-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const notices = new Notices()
  async function add(name, files) {
    const dir = path.join(root, 'node_modules', name)
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0' }))
    for (const [file, text] of Object.entries(files)) await writeFile(path.join(dir, file), text)
    notices.add({ outputs: { target: { inputs: { [path.join(dir, 'main.js')]: { bytesInOutput: 1 } } } } })
    return dir
  }
  await add('@vendor/diagram', {
    LICENSE: 'Shared License\r\n',
    THIRD_PARTY_NOTICES: 'Author A',
    'unrelated-notice.js': 'Not a license',
  })
  await add('mermaid', { 'LICENSE.txt': 'Shared License\n', 'Third-Party-Notices.md': 'Author B' })
  await add('dompurify', { LICENSE: 'Original', 'LICENSE-MPL': 'Alternative' })
  const text = await notices.file()
  assert.equal(text.match(/Shared License/g)?.length, 1)
  assert.match(text, /@vendor\/diagram 1\.0\.0\nmermaid 1\.0\.0\n\nShared License/)
  for (const expected of [
    'Author A',
    'Author B',
    'Original',
    'Alternative',
    'regenerator-runtime',
    'Facebook, Inc.',
  ]) {
    assert.ok(text.includes(expected), expected)
  }
  assert.doesNotMatch(text, /Not a license/)
  const dir = await add('unknown', {})
  await assert.rejects(notices.file(), /Missing notice/)
  await writeFile(path.join(dir, 'LICENSE'), '  ')
  await assert.rejects(notices.file(), /Empty notice/)
})

test('发行声明包含 Mermaid 间接依赖和 DOMPurify 内联助手的许可', async () => {
  const notices = await readFile(new URL('../THIRD_PARTY_NOTICES.txt', import.meta.url), 'utf8')
  for (const name of [
    'mermaid',
    '@mermaid-js/core',
    ...['sankey', 'treemap', 'venn', 'zenuml'].map(n => '@mermaid-js/diagram-' + n),
  ]) {
    assert.ok(notices.includes('Third-party notices for ' + name + '\n'), name)
  }
  const license = await readFile(new URL('../licenses/REGENERATOR-MIT.txt', import.meta.url), 'utf8')
  assert.ok(notices.includes(license.replaceAll('\r', '').trim()))
})

// Also runs on the extracted TGZ, where the source tree and build tools are absent.
// Compare against the files in that package to catch a stale prebuilt exporter.
test('单卡、对比和作品集导出模块保留完整的画页代码许可，字体声明独立提供', async () => {
  const read = async file =>
    (await readFile(new URL('../' + file, import.meta.url), 'utf8')).replaceAll('\r', '')
  const license = await read('LICENSE')
  const fonts = await read('licenses/FONT-NOTICES.txt')
  assert.match(license, /^MIT License\n/)
  assert.match(license, /Lanxi \/ dsh-raw-html-v2 contributors/)
  assert.match(license, /Copyright \(c\) 2026 Duuck-D/)
  for (const name of ['folio-export', 'folio-collection']) {
    const bundle = await read('assets/vendor/' + name + '.js')
    assert.ok(bundle.includes(license), name + ' 代码许可与 LICENSE 不符')
    assert.equal(bundle.includes(fonts), name === 'folio-export', name + ' 字体许可与实际导出范围不符')
  }
})

test('插件源码和离线安装包只包含许可清单中的 7 个正文和 20 个公式字体', async () => {
  const root = path.resolve(import.meta.dirname, '..')
  await verifyFonts(root)
  const read = file => readFile(path.join(root, 'licenses', file), 'utf8')
  const manifest = await read('fonts.sha256')
  assert.equal(manifest.match(/  assets\/fonts\//g)?.length, 7)
  assert.equal(manifest.match(/  assets\/vendor\/fonts\/KaTeX_/g)?.length, 20)
  const licenses = await read('FONT-NOTICES.txt')
  for (const file of manifest.trim().split(/\r?\n/)) {
    const font = path.basename(file)
    const credit = font.startsWith('KaTeX_') ? font.split('-')[0] : font
    assert.ok(licenses.includes(credit), credit)
  }
  assert.match(licenses, /SIL OPEN FONT LICENSE Version 1\.1/i)
  assert.match(licenses, /Design Science, Inc\./)
  assert.match(licenses, /Khan Academy/)
})

test('无清单授权的额外文件、子目录、缺失或同名替换的字体均会中止验收', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'folio-fonts-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const write = (file, text) => writeFile(path.join(root, file), text)
  const font = 'assets/fonts/Test-Subset.woff2'
  const hash = createHash('sha256').update('example').digest('hex')
  const row = hash + '  ' + font + '\n'
  await mkdir(path.join(root, 'licenses'))
  await mkdir(path.join(root, 'assets/fonts'), { recursive: true })
  await mkdir(path.join(root, 'assets/vendor/fonts'), { recursive: true })
  await write('licenses/fonts.sha256', row)
  await write('package.json', JSON.stringify({ files: [font] }))
  await assert.rejects(verifyFonts(root), /Missing font assets/)
  await write(font, 'replacement')
  await assert.rejects(verifyFonts(root), /checksum mismatch/)
  await write(font, 'example')
  await verifyFonts(root)
  const extra = path.join(root, 'assets/vendor/fonts/extra')
  await writeFile(extra, 'unlisted')
  await assert.rejects(verifyFonts(root), /Unexpected font asset/)
  await rm(extra)
  await mkdir(extra)
  await assert.rejects(verifyFonts(root), /Unexpected font asset/)
  await write('package.json', JSON.stringify({ files: ['assets/fonts/*'] }))
  await assert.rejects(verifyFonts(root), /package.json/)
  await write('licenses/fonts.sha256', row + row)
  await assert.rejects(verifyFonts(root), /Invalid font manifest/)
})
