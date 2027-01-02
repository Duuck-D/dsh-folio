import type { RevisionId, RevisionRequest, Suggestion } from './revision.ts'
import type { VaultCommit, VaultCommitResult, VaultRead, VaultReadResult, VaultRequest } from './vault.ts'

export type Typeface = 'sans' | 'serif' | 'mono'
export type Edge = 'none' | 'soft' | 'hard' | 'edge'
export interface Dimensions {
  face: Typeface
  shadow: Edge
  radius: number
  padding: number
  size: number
}
export type Appearance = Partial<Dimensions> & { template?: string }
export interface Theme extends Dimensions {
  paper: string
  ink: string
  accent: string
  secondary: string
  template?: string
  label: string
  layout: string
  chart: string
  motion: string
}
export type FontParts = Record<'title' | 'subtitle' | 'body' | 'deco', string[]>
export interface ThemeInput {
  slug: string
  name: string
  tags?: string
  desc?: string
  scene?: string
  colors: string[]
  appearance?: Appearance
  fonts?: string
}
export interface StyleDocument extends ThemeInput {
  scene: string
  tags: string
  desc: string
  fonts: string
  appearance: Appearance
  custom: boolean
  fontCats: FontParts
  visual: Theme
}
export type PersonalTheme = Pick<StyleDocument, 'slug' | 'name' | 'visual' | 'fontCats'>
export interface Draft extends Omit<ThemeInput, 'fonts'> {
  fonts: FontParts
  tags: string
  desc: string
  scene: string
  appearance: Appearance
}
export interface StylePreference {
  preferredStyle: string
  styleLabel: string
  swatches: string[]
  aesthetic: boolean
}
export interface Preferences extends StylePreference {
  hostVersion?: string
  render: boolean
  fontsRoot: string
  extraFonts: string[]
}
export interface FontRecord {
  rel: string
  root: 'external' | 'extra' | 'builtin'
  name: string
}
export interface Inventory {
  aliasMap: Record<string, string>
  installed: Record<string, boolean>
  fontsRoot: string
  extraFonts: string[]
  mounted: string[]
  fonts?: FontRecord[]
}
export type Methods = {
  'get-state': [undefined, Preferences]
  'reuse-access': [{ sessionId: string }, { blocked: boolean; libraryId?: string }]
  'vault-read': [VaultRequest<VaultRead>, VaultReadResult]
  'vault-commit': [VaultRequest<VaultCommit>, VaultCommitResult]
  'suggest-revision': [RevisionRequest, Suggestion]
  'cancel-revision': [RevisionId, boolean]
  'set-state': [{ render: boolean; aesthetic: boolean }, Preferences]
  'set-style': [{ style: string; activate: boolean }, StylePreference]
  'list-styles': [undefined, { styles: StyleDocument[] }]
  'personal-themes': [undefined, { styles: PersonalTheme[] }]
  'create-style': [Draft, { slug: string }]
  'update-style': [Draft, { slug: string }]
  'delete-style': [{ slug: string }, { deleted: string }]
  'open-style-folder': [{ slug: string }, { opened: string }]
  'ai-generate': [{ idea: string; requestId?: string }, Draft]
  'cancel-draft': [{ requestId: string }, boolean]
  'font-aliases': [undefined, Inventory]
  'list-fonts': [undefined, Inventory]
  'add-fonts-root': [{ path: string }, { extraFonts: string[] }]
  'remove-fonts-root': [{ path: string }, { extraFonts: string[] }]
}
export type Call = <K extends keyof Methods>(
  key: K,
  ...args: Methods[K][0] extends undefined ? [] : [Methods[K][0], signal?: AbortSignal]
) => Promise<Methods[K][1]>
export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}
export function errorText(e: unknown, fallback = '操作失败，请重试') {
  return e instanceof Error ? e.message : fallback
}
