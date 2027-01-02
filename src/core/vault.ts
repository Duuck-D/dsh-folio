// DSH controls access. These fields guard against
// accidentally using a request prepared in a different library or session.
export interface VaultRequest<T> {
  sessionId: string
  expectedLibraryId: string
  request: T
}

export const vaultNamespaces = ['works', 'frames', 'templates', 'editions', 'stars'] as const
export type VaultNamespace = (typeof vaultNamespaces)[number]
export interface VaultKey {
  namespace: VaultNamespace
  scope?: string
  id: string
}
export interface VaultEntry extends VaultKey {
  metadata?: unknown
  value?: unknown
}

// List returns metadata only by default. Omitting its scope lists all scopes
// in that namespace for the current library. Get returns only matching records.
export type VaultRead =
  | { op: 'revision' }
  | { op: 'list'; namespace: VaultNamespace; scope?: string; values?: boolean }
  | { op: 'get'; keys: VaultKey[] }
export interface VaultReadResult {
  revision: number
  entries: VaultEntry[]
  // Revision probes on newer hosts report the last global revision touching
  // each group. Works and their paired frames share a single watermark.
  domains?: Record<'templates' | 'editions' | 'stars' | 'works', number>
}

export type VaultChange = VaultKey & ({ op: 'put'; value: unknown; metadata?: unknown } | { op: 'delete' })
export interface VaultCommit {
  revision: number
  changes: VaultChange[]
}
// One revision per library, starting at zero. A conflict applies no changes.
export interface VaultCommitResult {
  revision: number
  conflict: boolean
}
