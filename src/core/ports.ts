import type { Call } from './model.ts'
export type Catalog = typeof import('../design/themes.ts')

export interface CardFrame {
  source: string
  page: boolean
  streaming: boolean
  catalog?: Catalog
  override: string
  desktop?: 'auto' | 'original'
  personal?: { css: string; label: string }
}
export interface Runtime {
  call: Call
  reply(text: string): boolean
}
export interface Surface {
  update(frame: CardFrame): void
  disclosuresChanged(): boolean
  settle(): Promise<void>
  destroy(): void
}
export interface Report {
  theme: string
  themeState?: 'ready' | 'unknown' | 'unavailable' | 'none'
  title: string
  warnings: string[]
  failure?: string
  compact?: boolean
  externalLink?: boolean
}
export type ReportView = (result: Report) => void
export type RenderModule = typeof import('../renderer/index.ts')
export type ExportModule = typeof import('../export/index.ts')
export type Capture = { blob: Blob; skipped: boolean }
