// DSH hands the factory its own React. Never ship or import a second React runtime.
import { build } from 'esbuild'
import { mkdir, writeFile, readFile, readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import { groupDiagrams } from './diagrams.mjs'
import { Notices, verifyFonts } from './notices.mjs'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url))
process.chdir(root)
const { name, version } = JSON.parse(await readFile('package.json', 'utf8'))
const verify = process.argv.includes('--verify')
// In CI compare the checked-in bytes before replacing them. A second,
// independent --verify pass then checks the files actually written to disk.
const rebuild = process.argv.includes('--rebuild')
if (verify && rebuild) throw Error('请选择校验或受检重建')
const selected = process.argv.slice(2).filter(s => !s.startsWith('--'))
const notices = new Notices()
async function emit(out, content) {
  const file = Buffer.from(content)
  if (verify || rebuild) {
    if (!(await readFile(out)).equals(file)) throw Error('构建文件与源码不同，请执行 npm run build  ' + out)
  }
  if (!verify) {
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, file)
  }
}
// The five optional React factories already receive a scoped require function.
// Share only modules that the main client ships, without a second network hop.
const sharedClient = {
  name: 'shared-client',
  setup(b) {
    b.onResolve({ filter: /\/(assets|icon|library|registry|vault)\.tsx?$/ }, args => {
      const file = path.resolve(args.resolveDir, args.path)
      if (path.dirname(file) === path.resolve('src/client'))
        return { path: 'folio:' + path.parse(file).name, external: true }
    })
  },
}

const outputs = [
  ['core', 'src/core/index.ts', 'lib/core.js'],
  ['themes', 'src/design/themes.ts', 'assets/vendor/vcp-themes.js'],
  ['guide', 'src/design/guide.ts', 'lib/style-guide.js', 'node'],
  ['host', 'src/host/index.ts', 'lib/index.js', 'node'],
  ['client', 'src/client/index.tsx', 'lib/client.js', 'dsh'],
  ['render', 'src/renderer/index.ts', 'assets/vendor/folio-render.js'],
  ['reuse', 'src/reuse/index.tsx', 'assets/vendor/folio-reuse.js', 'react'],
  ['collection', 'src/collection/index.tsx', 'assets/vendor/folio-collection.js', 'react'],
  ['revision', 'src/revision/index.tsx', 'assets/vendor/folio-revision.js', 'react'],
  ['directory', 'src/directory/index.tsx', 'assets/vendor/folio-directory.js', 'react'],
  ['compare', 'src/compare/index.ts', 'assets/vendor/folio-compare.js'],
  ['math', 'src/media/math.ts', 'assets/vendor/folio-math.js'],
  ['diagrams', 'src/media/diagrams.ts', 'assets/vendor/folio-diagrams.js'],
  ['export', 'src/export/index.ts', 'assets/vendor/folio-export.js'],
  ['studio', 'src/studio/index.tsx', 'assets/vendor/folio-studio.js', 'react'],
]
for (const [key, entry, out, target] of outputs) {
  if (selected.length && !selected.includes(key)) continue
  const factory = target === 'react' || target === 'dsh'
  // Each optional React view has a separate module and uses the host’s React instance.
  const banner =
    '// Folio ' +
    version +
    ' | generated from ' +
    entry +
    ' | npm run build\n' +
    (factory
      ? (target === 'dsh'
          ? 'window.__ModuleLoader__.load({ id: ' + JSON.stringify(name) + ', factory(require) {'
          : 'export default function loadView(require) {') + '\n"use strict"; const module={exports:{}};'
      : '')
  const footer = factory ? '\nreturn module.exports;\n}' + (target === 'dsh' ? '});' : '') : ''
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    metafile: true,
    ...(key === 'diagrams'
      ? {
          splitting: true,
          outdir: path.dirname(out),
          entryNames: 'folio-diagrams',
          chunkNames: 'charts/folio-[hash]',
        }
      : { outfile: out }),
    target: target === 'node' ? 'node22' : 'es2022',
    platform: target === 'node' ? 'node' : 'browser',
    format: factory ? 'cjs' : 'esm',
    external: ['react', 'react-dom', '@deepseek-ai/*'],
    // Include the extensionless project LICENSE verbatim in standalone HTML exports.
    loader: { '': 'text', '.txt': 'text', '.css': 'text', '.html': 'text', '.svg': 'dataurl' },
    define: { __FOLIO_VERSION__: JSON.stringify(version), __FOLIO_ID__: JSON.stringify(name) },
    minify: target !== 'node' && key !== 'core',
    charset: 'utf8',
    legalComments: 'inline',
    banner: { js: key === 'diagrams' ? '' : banner },
    footer: { js: footer },
    plugins:
      target === 'node'
        ? [
            {
              name: 'shared-design',
              setup(b) {
                b.onResolve({ filter: /\/themes\.ts$/ }, () => ({
                  path: '../assets/vendor/vcp-themes.js',
                  external: true,
                }))
                b.onResolve({ filter: /\/guide\.ts$/ }, ({ kind }) =>
                  kind === 'entry-point' ? undefined : { path: './style-guide.js', external: true },
                )
              },
            },
          ]
        : target === 'react'
          ? [sharedClient]
          : [],
  })
  notices.add(result.metafile)
  const generated = new Set()
  let bytes = 0
  const outputsForEntry = key === 'diagrams' ? await groupDiagrams(result, out, banner) : result.outputFiles
  for (const { path: filename, contents } of outputsForEntry) {
    await emit(filename, contents)
    generated.add(path.basename(filename))
    bytes += contents.length
  }
  if (key === 'diagrams') {
    const dir = path.join(path.dirname(out), 'charts')
    for (const file of await readdir(dir)) {
      if (!/^folio-[A-Za-z0-9]{8}\.js$/.test(file) || generated.has(file)) continue
      if (verify || rebuild) throw Error('过期的图表模块 ' + file)
      await unlink(path.join(dir, file))
    }
  }
  console.log(verify ? '✓' : '→', out, bytes, 'B', generated.size > 1 ? '(' + generated.size + ' modules)' : '')
}
if (!selected.length) {
  const fonts = 'node_modules/katex/dist/fonts'
  for (const font of await readdir(fonts)) {
    if (!font.endsWith('.woff2')) continue
    await emit(path.join('assets/vendor/fonts', font), await readFile(path.join(fonts, font)))
  }
  await verifyFonts(root)
  await emit('THIRD_PARTY_NOTICES.txt', await notices.file())
}
