import * as React from 'react'
import type { Catalog, RenderModule, ExportModule } from '../core/ports.ts'
import { once, vendor } from '../core/tasks.ts'
import * as icon from './icon.tsx'
import * as library from './library.ts'
import * as registry from './registry.ts'
import * as vault from './vault.ts'

export const rendering = once<RenderModule>(retry => import(vendor('folio-render.js', retry)))
export const comparing = once<typeof import('../compare/index.ts')>(
  retry => import(vendor('folio-compare.js', retry)),
)
export const themes = once<Catalog>(retry => import(vendor('vcp-themes.js', retry)))
export const exporting = once<ExportModule>(retry => import(vendor('folio-export.js', retry)))

// The ESM wrapper may be cached across connections. Supply its dependencies
// from this client factory only, never from a document-wide singleton.
function dependency(id: string) {
  switch (id) {
    case 'react':
      return React
    case 'folio:icon':
      return icon
    case 'folio:library':
      return library
    case 'folio:registry':
      return registry
    case 'folio:vault':
      return vault
    case 'folio:assets':
      return { rendering, exporting, revising }
    default:
      throw Error('画页模块不匹配，请刷新页面')
  }
}

function view<T>(file: string) {
  return once<T>(async retry => (await import(vendor(file, retry))).default(dependency))
}

export const collecting = view<typeof import('../collection/index.tsx')>('folio-collection.js')
const loadRevision = view<typeof import('../revision/index.tsx')>('folio-revision.js')
export const reusing = view<typeof import('../reuse/index.tsx')>('folio-reuse.js')
export const studio = view<typeof import('../studio/index.tsx')>('folio-studio.js')

// Keep the initial result until Revision mounts. A failed prefetch must show
// its retry button even if the collection download finishes much later.
const pending = new WeakMap<AbortSignal, ReturnType<typeof loadRevision>>()
export function preloadRevision(signal: AbortSignal) {
  const result = loadRevision()
  pending.set(signal, result)
  void result.catch(() => {})
}
export function revising(signal: AbortSignal, attempt: number) {
  if (attempt) pending.delete(signal)
  return pending.get(signal) ?? loadRevision()
}

export type DirectoryView = typeof import('../directory/index.tsx') & { describe: RenderModule['describeCard'] }
export const directory = once<DirectoryView>(async retry => {
  const [chunk, engine] = await Promise.all([import(vendor('folio-directory.js', retry)), rendering()])
  return { ...chunk.default(dependency), describe: engine.describeCard }
})
