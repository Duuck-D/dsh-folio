import { randomUUID } from 'node:crypto'
import { record } from '../core/model.ts'
import { fail, Problem } from './files.ts'

const timeoutMs = 90_000
const historyLimit = 128

type Provider = string | { id: string }
export interface Route {
  provider: string
  model: string
  reasoningEffort?: string
}
interface ModelStream {
  stream(input: Record<string, unknown>): AsyncIterable<unknown>
}
interface Prepared extends ModelStream {
  config: Record<string, unknown>
}
export interface Llm extends ModelStream {
  listProviders?(): Promise<Provider[]>
  listConfigurableProviders?(): Promise<Provider[]>
  listModels(provider: string): Promise<Provider[]>
  prepareCall?(route: Route, signal: AbortSignal): Promise<Prepared>
}

// Each editor owns an independent set of jobs. Cancel messages can arrive
// before the matching request, or after its transport was already closed.
export function modelJobs(disposal: AbortSignal, cancelled: string, failed: string) {
  const jobs = new Map<string, AbortController>()
  const recent = new Set<string>()
  const withdrawn = new Map<string, number>()
  function remember(key: string) {
    recent.add(key)
    if (recent.size > historyLimit) recent.delete(recent.values().next().value!)
  }
  function stop() {
    for (const task of jobs.values()) task.abort()
  }
  disposal.addEventListener('abort', stop, { once: true })

  function cancel(key: string) {
    const job = jobs.get(key)
    if (!job) {
      // The two POST requests can arrive out of order. Keep only the request key
      // for one request window, separate from completed request deduplication.
      if (!recent.has(key)) {
        withdrawn.delete(key)
        withdrawn.set(key, Date.now() + timeoutMs)
        if (withdrawn.size > historyLimit) withdrawn.delete(withdrawn.keys().next().value!)
      }
      return false
    }
    if (job.signal.aborted) return false
    job.abort()
    return true
  }

  async function run<T>(
    key: string,
    transport: AbortSignal | undefined,
    generate: (signal: AbortSignal) => Promise<T>,
  ) {
    if (jobs.has(key) || recent.has(key)) fail('duplicate', '该请求已处理，请重新发起。')
    const until = withdrawn.get(key)
    withdrawn.delete(key)
    if (disposal.aborted) fail('closed', '画页已停止')
    if (transport?.aborted || (until !== undefined && until > Date.now())) {
      remember(key)
      fail('cancelled', cancelled)
    }
    const job = new AbortController()
    const { signal } = job
    const disconnect = () => job.abort()
    transport?.addEventListener('abort', disconnect, { once: true })
    jobs.set(key, job)

    // Some adapters ignore cancellation until their next yielded chunk.
    // Release the RPC immediately, and guard every subsequent dispatch.
    const timer = setTimeout(() => job.abort('timeout'), timeoutMs)
    let interrupt!: () => void
    const aborted = new Promise<never>((_, reject) => {
      interrupt = () => reject(signal.reason)
      signal.addEventListener('abort', interrupt, { once: true })
    })
    try {
      const result = await Promise.race([generate(signal), aborted])
      signal.throwIfAborted()
      return result
    } catch (e) {
      if (disposal.aborted) fail('closed', '画页已停止')
      if (signal.reason === 'timeout') fail('timeout', '模型请求超时，请重试。')
      if (signal.aborted) fail('cancelled', cancelled)
      if (e instanceof Problem) throw e
      fail('llm-error', failed)
    } finally {
      clearTimeout(timer)
      transport?.removeEventListener('abort', disconnect)
      signal.removeEventListener('abort', interrupt)
      jobs.delete(key)
      remember(key)
    }
  }
  return { run, cancel, stop }
}

// DSH may attach tools, conversation history and other private data to a
// prepared call. Only pass through the selected route and generation controls.
export function textStream(
  llm: Llm,
  route: Route,
  prepared: Prepared | undefined,
  signal: AbortSignal,
  system: string,
  text: string,
) {
  signal.throwIfAborted()
  if (prepared && (prepared.config.provider !== route.provider || prepared.config.model !== route.model))
    fail('route-changed', '模型配置已切换，请重新发起。')
  const { reasoningEffort = route.reasoningEffort, temperature, maxTokens, stop } = prepared?.config || {}
  return (prepared || llm).stream({
    ...route,
    reasoningEffort,
    temperature,
    maxTokens,
    stop,
    signal,
    system,
    messages: [
      { id: randomUUID(), role: 'user', source: { kind: __FOLIO_ID__ }, content: [{ type: 'text', text }] },
    ],
  })
}

// A block-end contains the entire block, including the deltas already seen.
// Limit the assembled reply separately from the traffic spent replacing it.
function textBlocks(limit: number, message: string, maxBlocks = limit) {
  const blocks = new Map<number, string>()
  let length = 0
  let received = 0
  function add(e: Record<string, unknown>, allowUntyped = false) {
    const index = typeof e.index === 'number' ? e.index : 0
    const previous = blocks.get(index) ?? ''
    const final = e.type === 'block-end'
    let text: string
    if (final) {
      length -= previous.length
      const block = record(e.block)
      if (block.type !== 'text' || typeof block.text !== 'string') {
        blocks.delete(index)
        return
      }
      text = block.text
    } else {
      if (e.type !== 'text-delta' && !(allowUntyped && !e.type)) return
      if (typeof e.text !== 'string' || (e.blockType && e.blockType !== 'text')) return
      text = e.text
    }
    length += text.length
    received += Math.max(1, text.length)
    if (length > limit || received > 4 * limit) fail('parse-error', message)
    blocks.set(index, final ? text : previous + text)
    if (blocks.size > maxBlocks) fail('parse-error', message)
  }
  return { add, text: () => [...blocks.values()].join('') }
}

// A tool request, truncated stream or reasoning block is not a text result.
export async function completedText(
  source: AsyncIterable<unknown>,
  signal: AbortSignal,
  kind: 'draft' | 'revision',
) {
  const draft = kind === 'draft'
  const blocks = draft
    ? textBlocks(256_000, '风格草稿过长')
    : textBlocks(16_384, '局部修改建议过长，请精简要求后重试。', 64)
  for await (const chunk of source) {
    signal.throwIfAborted()
    const e = record(chunk)
    if (
      e.type === 'tool-call' ||
      e.type === 'tool-call-delta' ||
      e.blockType === 'tool-call' ||
      record(e.block).type === 'tool-call'
    )
      break
    if (e.type === 'finish') {
      if ((record(e.reason).kind ?? e.reason) === 'stop') return blocks.text()
      break
    }
    blocks.add(e, draft)
  }
  fail('llm-error', draft ? '模型未完成风格草稿，请重试。' : '模型未完成建议，请重试。')
}
