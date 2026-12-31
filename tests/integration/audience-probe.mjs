// Only mounted in the test's disposable DSH profile. Assemble prompts but never start a model turn.
import { existsSync, renameSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export const name = 'dsh-folio-probe'
export const inject = ['systemPrompt', 'agentPresets', 'sessionController']

async function probe(ctx) {
  const sessions = ctx.get('sessionController')
  const presets = ctx.get('agentPresets')
  const rows = {}
  // A one-off Web login to this isolated host. Neither the launch URL nor
  // the Cookie is written to the result file or the console.
  const origin = 'http://127.0.0.1:' + ctx.get('webServer').port
  const enabled = process.env.FOLIO_ACCESS_CHECK === '1'
  let cookie
  if (enabled) {
    const entries = []
    ctx.emit('webserver/entry-url', origin, entries)
    const entry = entries.find(row => row.label === 'dsh web')
    if (!entry || new URL(entry.url).origin !== origin) throw Error('测试服务地址异常')
    const response = await fetch(entry.url, { redirect: 'manual' })
    cookie = response.headers
      .getSetCookie()
      .map(c => c.split(';')[0])
      .join('; ')
  }
  async function rpc(method, payload) {
    const check = await fetch(origin + '/dsh-folio/' + method, {
      method: 'POST',
      headers: { origin, cookie, 'content-type': 'application/json' },
      body: JSON.stringify({
        type: 'client-request',
        method,
        rpcId: 'probe',
        payload,
      }),
    })
    if (!check.ok) throw Error('测试 RPC 失败 ' + check.status)
    const { result } = await check.json()
    return result?.value
  }
  // Reuse a valid library ID. An invented one could make an unsafe session
  // appear to be protected when only the stale-library check had fired.
  let libraryId
  async function checkAccess(sessionId, label) {
    const value = await rpc('reuse-access', { sessionId })
    if (typeof value?.blocked !== 'boolean' ||
        (value.blocked ? value.libraryId !== undefined : !/^[a-f0-9]{64}$/.test(value.libraryId)))
      throw Error('复用权限异常 ' + (value?.error?.code || '缺少作品库标识'))
    if (!value.blocked) {
      libraryId ||= value.libraryId
      if (libraryId !== value.libraryId) throw Error('同一实例内作品库标识不一致')
      return { allowReuse: true }
    }
    if (!libraryId) throw Error('缺少普通会话的作品库标识')
    const restricted = await rpc('vault-read', {
      sessionId,
      expectedLibraryId: libraryId,
      request: { op: 'list', namespace: 'works' },
    })
    if (restricted?.error?.code !== 'forbidden') throw Error('受限会话的作品库读取应被拒绝')
    const denied = await rpc('suggest-revision', {
      sessionId,
      libraryId,
      requestId: 'check-' + label,
      region: { kind: 'title', text: '测试标题' },
      idea: '检查局部建议隔离',
    })
    return { allowReuse: false, revisionBlocked: denied?.error?.code === 'forbidden' }
  }
  async function inspect(agent, label) {
    const { session } = agent
    const assembly = await ctx.get('systemPrompt').assemble({ session, agent, scope: agent })
    const content = JSON.stringify(assembly.systemUpdates().map(m => m.message.content))
    rows[label] = {
      ...(enabled ? await checkAccess(session.id, label) : {}),
      preset: presets.composedPreset(agent.ctx),
      managed: assembly.contexts.some(c => c.name === 'aurabot-context'),
      persona: assembly.sections.some(s => s.complete && s.text.trim()),
      section: assembly.sections.some(s => s.name === 'dsh-folio:vcp' && s.text.trim()),
      protocol: content.includes('vcp-root'),
      guide: content.includes('自由设计'),
      report: content.includes('主动用一张画页卡片') && content.includes('桌面对话') && content.includes('窄屏再堆叠'),
      digest: createHash('sha256').update(content).digest('hex'),
    }
  }
  for (const agentPreset of JSON.parse(process.env.FOLIO_PRESETS)) {
    const { sessionId } = await sessions.create({ cwd: process.cwd(), agentPreset })
    const { agent } = await sessions.resolveAgent(sessionId)
    if (!agent) throw Error('未能解析预设 ' + agentPreset)
    const repeated = agentPreset === 'standard' && rows.standard
    await inspect(agent, repeated ? 'fresh' : agentPreset)
    if (agentPreset !== 'standard' || repeated) continue
    const dispose = agent.ctx.systemPrompt.context({
      name: 'aurabot-context',
      order: 905,
      text: () => 'fixture',
    })
    try {
      await inspect(agent, 'managed')
    } finally {
      dispose()
    }
    await inspect(agent, 'restored')
  }
  return rows
}

export function apply(ctx) {
  ctx.effect(() => {
    const file = process.env.FOLIO_RESULT
    const timer = setInterval(async () => {
      if (!existsSync(file + '.ready')) return
      clearInterval(timer)
      const result = await probe(ctx).catch(error => ({ error: error.message }))
      writeFileSync(file + '.tmp', JSON.stringify(result))
      renameSync(file + '.tmp', file)
    }, 50)
    return () => clearInterval(timer)
  })
}
