// Use only DSH's preset identity and registered context names. Never inspect
// a message, session title, QQ user ID or workspace path to guess its audience.
type Session = { id?: string; header?: { id?: string; agentPreset?: string } }
type Agent = { ctx?: unknown; session?: Session }
export interface Audience {
  session?: Session
  agent?: Agent
  scope?: Agent
}
export interface Presets {
  composedPreset?(ctx: unknown): string | undefined
  presetForSession?(session: Session): string | null
}
interface Presentation {
  sections: { name: string; text: string }[]
  contexts: { name: string }[]
}
export type Assemble = (
  input: Presentation,
  context: Audience,
  next: () => Promise<Presentation>,
) => Promise<Presentation>

export function isBotPreset(name: unknown) {
  return typeof name === 'string' && /^aurabot(?:-|$)/i.test(name)
}

// A missing provider or a not-yet-bound agent must not prevent the next lookup.
function read<T>(lookup: () => T): T | undefined {
  try {
    return lookup()
  } catch {
    return undefined
  }
}

export function forAuraBot(input: Audience | undefined, getPresets: () => Presets | undefined) {
  if (!input) return false
  const agent = input.agent ?? input.scope
  const session = input.session ?? agent?.session
  if (!agent && !session) return false
  // A live composition or a recorded selection can supersede the creation header.
  // Some profiles have no preset registry. The header also covers delegated turns.
  const registry = read(getPresets)
  if (agent?.ctx) {
    const active = read(() => registry?.composedPreset?.(agent.ctx))
    if (active) return isBotPreset(active)
  }
  const selected = session && read(() => registry?.presetForSession?.(session))
  return isBotPreset(selected || session?.header?.agentPreset)
}

// An AuraBot-managed turn can also use a custom preset. At assembly time the
// scoped context identifies it even without the standard aurabot-* preset IDs.
export function guardContext(section: string, remember: (id: string, bot: boolean) => void): Assemble {
  return async (_input, context, next) => {
    const output = await next()
    const bot = output.contexts?.some(item => item.name === 'aurabot-context')
    // Remember only the audience marker for this session. A subsequent normal
    // assembly releases it. No prompt text, messages or agent objects are retained.
    const session = context?.session ?? context?.agent?.session ?? context?.scope?.session
    const id = session?.id ?? session?.header?.id
    if (id && Array.isArray(output.contexts)) remember(id, !!bot)
    if (!bot) return output
    // Blank only our own contribution, preserving DSH's supersession semantics.
    // Never mutate shared definitions or the presentation of another session.
    return {
      ...output,
      sections: output.sections.map(item => (item.name === section ? { ...item, text: '' } : item)),
    }
  }
}
