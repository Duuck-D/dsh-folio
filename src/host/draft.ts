import { randomUUID } from 'node:crypto'
import { draftOf } from './styles.ts'
import { Problem, fail, validFilename } from './files.ts'
import { record, type Draft } from '../core/model.ts'

type Provider = string | { id: string }
export interface Route {
  provider: string
  model: string
  reasoningEffort?: string
}
interface ModelStream {
  stream(input: Record<string, unknown>): AsyncIterable<unknown>
}
export interface Llm extends ModelStream {
  listProviders?(): Promise<Provider[]>
  listConfigurableProviders?(): Promise<Provider[]>
  listModels(provider: string): Promise<Provider[]>
  prepareCall?(route: Route, signal: AbortSignal): Promise<ModelStream & { config: Record<string, unknown> }>
}

const instruction = [
  '根据给定的视觉风格要求输出一个 JSON 对象。字段为 name、slug、scene、tags、desc、colors、appearance。',
  'name、scene、tags、desc 用中文。slug 用小写英文和连字符。colors 依次为背景、正文、重点、辅助四个十六进制颜色。正文与重点色要能在背景上阅读。',
  'appearance 含 face（sans、serif、mono）、size（16 至 36）、padding（8 至 40）、radius（0 至 32）、shadow（none、edge、soft、hard）。',
].join('\n')

function id(x: Provider | undefined) {
  return typeof x === 'string' ? x : x?.id
}
async function routeFor(llm: Llm) {
  const available = await llm.listProviders?.()
  for (const entry of available?.length ? available : ((await llm.listConfigurableProviders?.()) ?? [])) {
    const provider = id(entry)
    if (!provider) continue
    try {
      const model = id((await llm.listModels(provider))[0])
      if (model) return { provider, model }
    } catch {
      /* disabled adapter */
    }
  }
  fail('unavailable', '没有可用的 DSH 模型')
}

function parseReply(text: string) {
  let depth = 0,
    start = 0,
    quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (!depth) {
      if (c === '{') {
        depth = 1
        start = i
      }
    } else if (quoted) {
      if (c === '\\') i++
      else if (c === '"') quoted = false
    } else if (c === '"') quoted = true
    else if (c === '{') depth++
    else if (c === '}' && --depth === 0) {
      try {
        const value = record(JSON.parse(text.slice(start, i + 1)))
        if (value.name || value.colors || value.desc || value.appearance) return value
      } catch {
        /* Ignore prose or a malformed example */
      }
    }
  }
  fail('parse-error', '模型没有返回可用的风格数据')
}

async function collect(source: AsyncIterable<unknown>) {
  const blocks = new Map<number, string>()
  let total = 0
  for await (const event of source) {
    const e = record(event)
    if (e.type === 'finish') {
      if (['error', 'aborted'].includes(String(record(e.reason).kind ?? e.reason)))
        fail('llm-error', '模型请求中断')
      break
    }
    const key = typeof e.index === 'number' ? e.index : 0
    const block = record(e.block)
    if (e.type === 'block-end' && block.type === 'text' && typeof block.text === 'string') {
      blocks.set(key, block.text)
      total += block.text.length
    } else if ((!e.type || e.type === 'text-delta') && typeof e.text === 'string') {
      blocks.set(key, (blocks.get(key) || '') + e.text)
      total += e.text.length
    }
    if (total > 256_000) fail('parse-error', '风格草稿过长')
  }
  return parseReply([...blocks.values()].join(''))
}

// An explicit editor action creates one self-contained request. Do not use
// conversation history or serialize paths, provider errors or reasoning blocks.
export async function generate(
  llm: Llm | undefined,
  idea: unknown,
  aliases: Record<string, string>,
  disposal: AbortSignal,
): Promise<Draft> {
  if (typeof idea !== 'string' || !idea.trim() || idea.length > 8000)
    fail('bad-request', '请填写不超过 8000 字的想法')
  if (!llm) fail('unavailable', '请在 DSH 启用模型服务')
  try {
    const signal = AbortSignal.any([disposal, AbortSignal.timeout(90_000)])
    const route = await routeFor(llm)
    const prepared = await llm.prepareCall?.(route, signal)
    const messages = [
      {
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: idea.trim() }],
        source: { kind: __FOLIO_ID__ },
      },
    ]
    const stream = (prepared || llm).stream({
      ...(prepared?.config || route),
      system: instruction,
      signal,
      messages,
    })
    const draft = draftOf(await collect(stream))
    for (const names of Object.values(draft.fonts)) {
      const ok = names.filter(alias => Object.hasOwn(aliases, alias))
      names.splice(0, names.length, ...ok)
    }
    if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(draft.slug) || !validFilename(draft.slug)) draft.slug = ''
    return draft
  } catch (e) {
    if (e instanceof Problem) throw e
    fail(
      'llm-error',
      e instanceof Error && e.name === 'TimeoutError' ? '模型请求超时' : '生成风格失败，请检查模型配置',
    )
  }
}
