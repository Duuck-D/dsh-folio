import type { Call, Preferences } from './model.ts'
import type { Catalog } from './ports.ts'

export interface StudioProps {
  catalog: Catalog
  call: Call
  current: Preferences
  choose: (slug: string) => Promise<void>
  sync: () => Promise<void>
  templates?: () => void
  close: () => void
}
