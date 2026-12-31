import type { Candidate, Scope } from '../client/registry.ts'
import type { Selection } from '../client/selection.ts'
import type { Call } from './model.ts'
import type { CardFrame, Catalog, RenderModule } from './ports.ts'

// The workbench and the directory export the same snapshot. A branch must
// remain distinguishable from another issue with the same title and number.
export function editionTitle(name: string, issue?: number, branch?: number) {
  if (!issue) return name
  const number = '第 ' + issue + ' 期'
  return [name.includes(number) ? '' : number, branch ? '分支 ' + branch : '', name].filter(Boolean).join(' · ')
}

export interface Access {
  scope: Scope
  libraryId?: string
  blocked: boolean
  problem?: string
}
export interface ReuseRequest {
  scope: Scope
  mode: 'next' | 'view' | 'quote' | 'template' | 'shelf' | 'collect' | 'collection' | 'workspace' | 'revise'
  card?: Candidate
  template?: Template
  design?: { frame: CardFrame; title: string }
}
export interface Template {
  id: string
  name: string
  category: string
  source: string
  created: number
}
export function sameTemplate(a: Template, b: Template) {
  return (
    a.id === b.id &&
    a.created === b.created &&
    a.name === b.name &&
    a.category === b.category &&
    a.source === b.source
  )
}
export interface MaterialProps {
  sessionTitle?: string
  sourceSession?(digest: string): ((signal: AbortSignal) => Promise<boolean>) | undefined
  selection: Selection
  access: Access
  frame?: CardFrame
  engine: RenderModule
  catalog: Catalog
  call: Call
  close(): void
  apply(template: Template): void
  prepareInsert(text: string): (() => boolean) | undefined
  signal: AbortSignal
}
