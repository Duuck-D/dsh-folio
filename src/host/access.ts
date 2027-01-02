import type { Methods } from '../core/model.ts'
import type { Route } from './generation.ts'
import { forAuraBot, isBotPreset, type Audience, type Presets } from './audience.ts'

type Agent = NonNullable<Audience['agent']> & { model?: { current(): Route | undefined } }
export interface RevisionAccess {
  signal: AbortSignal
  route?: Route
  changed?: boolean
}

function capture(route?: Route | null): Route | undefined {
  if (!route) return
  const { provider, model, reasoningEffort } = route
  return { provider, model, reasoningEffort }
}

export function sameRoute(a?: Route, b?: Route) {
  return a?.provider === b?.provider && a?.model === b?.model && a?.reasoningEffort === b?.reasoningEffort
}

export interface AccessServices {
  agentPresets?: Presets
  agents?: { get(id: string): Agent | undefined }
  sessionQuery?: {
    observeSession(
      id: string,
      options: { signal: AbortSignal },
    ): Promise<{
      header: { id: string; agentPreset?: string }
      projections?: { values: { agentPreset?: string | null; modelSelection?: { next?: Route | null } } }
      [Symbol.dispose](): void
    }>
  }
}

interface AccessHost {
  get<K extends keyof AccessServices>(key: K): AccessServices[K]
}

type Result = Methods['reuse-access'][1]

function identifier(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 512 &&
    value.trim() === value &&
    !/[\x00-\x1f\x7f\ud800-\udfff]/u.test(value)
  )
}

// Do not resolveAgent(), attach to a session, or assemble prompts to check
// audience. A cold history exposes its recorded preset as a read-only projection.
export function accessFor(
  ctx: AccessHost,
  signal: AbortSignal,
  libraryFor: (id: string) => string | undefined,
) {
  return async (id: unknown, revision?: RevisionAccess, transport?: AbortSignal): Promise<Result> => {
    const request = revision?.signal ?? transport ?? signal
    if (signal.aborted || request.aborted || !identifier(id) || id === '.' || id === '..' || /[\\/]/.test(id))
      return { blocked: true }
    const agent = () => ctx.get('agents')?.get(id)
    const blocked = (current?: Agent) =>
      !!current &&
      (current.session?.id !== id ||
        (current.session.header?.id !== undefined && current.session.header.id !== id) ||
        forAuraBot({ agent: current }, () => ctx.get('agentPresets')))
    const active = agent()
    if (blocked(active)) return { blocked: true }
    // Snapshot the selection before looking up any cold session.
    let selected = revision && capture(active?.model?.current())
    if (!active) {
      const query = ctx.get('sessionQuery')
      if (!query) return { blocked: true }
      const snapshot = await query.observeSession(id, { signal: request }).catch(() => undefined)
      if (!snapshot) return { blocked: true }
      try {
        if (
          snapshot.header.id !== id ||
          isBotPreset(snapshot.projections?.values.agentPreset ?? snapshot.header.agentPreset)
        )
          return { blocked: true }
        if (revision) selected = capture(snapshot.projections?.values.modelSelection?.next)
      } finally {
        snapshot[Symbol.dispose]()
      }
    }
    const current = agent()
    if (signal.aborted || request.aborted || (active && !current) || blocked(current)) return { blocked: true }
    // Keep the chosen route server-side. Both DSH accessors prefer a pending
    // model switch over the last request. Never use another provider as a fallback.
    if (revision) {
      const latest = current || active ? current?.model?.current() : selected
      revision.changed = !sameRoute(selected, latest)
      revision.route = selected
    }
    const libraryId = libraryFor(id)
    return libraryId ? { blocked: false, libraryId } : { blocked: true }
  }
}
