import * as React from 'react'
import type { Catalog, RenderModule, ExportModule } from '../core/ports.ts'
import { once, vendor } from '../core/tasks.ts'

export const rendering = once<RenderModule>(retry => import(vendor('folio-render.js', retry)))
export const comparing = once<typeof import('../compare/index.ts')>(
  retry => import(vendor('folio-compare.js', retry)),
)
export const themes = once<Catalog>(retry => import(vendor('vcp-themes.js', retry)))
export const exporting = once<ExportModule>(retry => import(vendor('folio-export.js', retry)))
export const collecting = once<typeof import('../collection/index.tsx')>(async retry => {
  const factory = (await import(vendor('folio-collection.js', retry))).default
  return factory((id: string) => {
    if (id === 'react') return React
    throw Error('作品库依赖不可用')
  })
})
export const revising = once<typeof import('../revision/index.tsx')>(async retry => {
  const factory = (await import(vendor('folio-revision.js', retry))).default
  return factory((id: string) => {
    if (id === 'react') return React
    throw Error('局部创作依赖不可用')
  })
})
export const reusing = once<typeof import('../reuse/index.tsx')>(async retry => {
  const factory = (await import(vendor('folio-reuse.js', retry))).default
  return factory((id: string) => {
    if (id === 'react') return React
    throw Error('编辑器依赖不可用')
  })
})
export type DirectoryView = typeof import('../directory/index.tsx') & { describe: RenderModule['describeCard'] }
export const directory = once<DirectoryView>(async retry => {
  const [chunk, engine] = await Promise.all([import(vendor('folio-directory.js', retry)), rendering()])
  const view = chunk.default((id: string) => {
    if (id === 'react') return React
    throw Error('目录依赖不可用')
  })
  return { ...view, describe: engine.describeCard }
})
export const studio = once<typeof import('../studio/index.tsx')>(async retry => {
  const factory = (await import(vendor('folio-studio.js', retry))).default
  return factory((id: string) => {
    if (id === 'react') return React
    throw Error('风格库依赖不可用')
  })
})
