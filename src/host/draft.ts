import { randomUUID } from 'node:crypto'
import { draftOf } from './styles.ts'
import { fail, validFilename } from './files.ts'
import { record } from '../core/model.ts'
import { completedText, modelJobs, textStream, type Llm } from './generation.ts'

const instruction = [
  '根据给定的视觉风格要求输出一个 JSON 对象。字段为 name、slug、scene、tags、desc、colors、appearance。',
  'name、scene、tags、desc 用中文。slug 用小写英文和连字符。colors 依次为背景、正文、重点、辅助四个十六进制颜色。正文与重点色要能在背景上阅读。',
  'appearance 含 face（sans、serif、mono）、size（16 至 36）、padding（8 至 40）、radius（0 至 32）、shadow（none、edge、soft、hard）。',
].join('\n')

function id(x: string | { id: string } | undefined) {
  return typeof x === 'string' ? x : x?.id
}
async function routeFor(llm: Llm, signal: AbortSignal) {
  const available = await llm.listProviders?.()
  signal.throwIfAborted()
  for (const entry of available?.length ? available : ((await llm.listConfigurableProviders?.()) ?? [])) {
    signal.throwIfAborted()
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

// Older editors did not send a request ID. They still support disconnection
// and timeout, while newer editors can also stop across non-abortable RPCs.
function requestKey(value: unknown) {
  if (typeof value !== 'string' || !/^[a-f0-9]{32}$/.test(value)) fail('bad-request', '风格草稿请求无效')
  return value
}

export function draftsFor(
  model: () => Llm | undefined,
  fonts: () => Promise<Record<string, string>>,
  disposal: AbortSignal,
) {
  const jobs = modelJobs(disposal, '已停止生成草稿。', '生成风格失败，请检查模型配置')
  function cancel(p: Record<string, unknown>) {
    return jobs.cancel(requestKey(p.requestId))
  }

  function generate(p: Record<string, unknown>, transport: AbortSignal) {
    const { idea, requestId } = p
    if (typeof idea !== 'string' || !idea.trim() || idea.length > 8000)
      fail('bad-request', '请填写不超过 8000 字的想法')
    const key = requestId === undefined ? randomUUID() : requestKey(requestId)
    return jobs.run(key, transport, async signal => {
      const llm = model()
      if (!llm) fail('unavailable', '请在 DSH 启用模型服务')
      const route = await routeFor(llm, signal)
      signal.throwIfAborted()
      const prepared = await llm.prepareCall?.({ ...route }, signal)
      const stream = textStream(llm, route, prepared, signal, instruction, idea.trim())
      const draft = draftOf(parseReply(await completedText(stream, signal, 'draft')))
      const aliases = await fonts()
      for (const names of Object.values(draft.fonts)) {
        const ok = names.filter(alias => Object.hasOwn(aliases, alias))
        names.splice(0, names.length, ...ok)
      }
      if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(draft.slug) || !validFilename(draft.slug)) draft.slug = ''
      return draft
    })
  }
  return { generate, cancel, stop: jobs.stop }
}
