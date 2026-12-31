// Group Mermaid's tiny ESM modules for DSH's local HTTP server. Only claim
// static dependencies, in dependency order, so a flowchart never pulls in
// the sequence renderer, rarely used diagrams, or optional text renderers.
import { rollup } from 'rollup'
import path from 'node:path'

export async function groupDiagrams(result, entry, banner) {
  const graph = result.metafile.outputs
  const groups = new Map()
  function take(id, group) {
    if (groups.has(id)) return
    groups.set(id, group)
    for (const edge of graph[id].imports) {
      if (!edge.external && edge.kind !== 'dynamic-import') take(edge.path, group)
    }
  }
  const families = [
    ['text', /\/ascii(?:[/.]|$)/],
    ['base', /\/(?:mermaid-base|core)\/dist\/(?!layout)/],
    ['flow', /\/diagram-flowchart\//],
    ['sequence', /\/diagram-sequence\//],
    ['models', /\/diagram-(?:class|state|er|mindmap)\//],
    ['planning', /\/diagram-(?:gantt|timeline|gitgraph|journey|kanban)\//],
    ['plots', /\/diagram-(?:pie|xychart|radar|quadrant|sankey|treemap)\//],
    ['more', /.*/],
  ]
  take(entry, 'base')
  const byFamily = new Map()
  for (const [id, output] of Object.entries(graph)) {
    if (!output.entryPoint || id === entry) continue
    const group = families.find(([, pattern]) => pattern.test(output.entryPoint))[0]
    byFamily.set(id, group)
  }
  // Text renderers are optional. They must never claim a shared dependency first.
  for (const [group] of [...families.slice(1), families[0]]) {
    for (const [id, kind] of byFamily) if (kind === group) take(id, group)
  }
  const files = new Map(
    result.outputFiles.map(f => [path.relative('.', f.path).split(path.sep).join('/'), f.text]),
  )
  const bundle = await rollup({
    input: entry,
    treeshake: false,
    plugins: [
      {
        name: 'esbuild-outputs',
        resolveId(specifier, importer) {
          return importer ? path.posix.join(path.posix.dirname(importer), specifier) : specifier
        },
        load(id) {
          if (!files.has(id)) throw Error('Missing Mermaid module: ' + id)
          return files.get(id)
        },
      },
    ],
  })
  try {
    const { output } = await bundle.generate({
      format: 'es',
      entryFileNames: path.basename(entry),
      chunkFileNames: 'charts/folio-[hash].js',
      hashCharacters: 'hex',
      manualChunks: id => groups.get(id),
      onlyExplicitManualChunks: true,
      banner,
      compact: true,
    })
    return output.map(file => ({
      path: path.join(path.dirname(entry), file.fileName),
      contents: Buffer.from(file.code + '\n'),
    }))
  } finally {
    await bundle.close()
  }
}
