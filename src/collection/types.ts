import type { CardFrame, Catalog, RenderModule } from '../core/ports.ts'
import type { Call } from '../core/model.ts'

// All references are opaque and scoped to the instance library. List records
// deliberately contain neither card markup nor raw DSH conversation IDs.
export interface Work {
  id: string
  key: string
  revision: number
  created: number
  updated: number
  title: string
  category: string
  tags: string[]
  summary: string
  metrics: string[]
  sourceName: string
  origin?: { scope: string; node?: string; stamp?: string; edition?: string }
  series?: string
  issue?: number
  branch?: number
  parent?: string
  // Design variations are never observations on the issue trend.
  designFrom?: string
  designParent?: string
  designOrigin?: Work['origin']
}

export interface ToolProps {
  items: Work[]
  focus: Work
  read(work: Work): Promise<CardFrame>
  authorize(): Promise<void>
  verifyCopies(works: Work[], signal: AbortSignal): Promise<void>
  signal: AbortSignal
  engine: RenderModule
  catalog: Catalog
  call: Call
  back(): void
}
