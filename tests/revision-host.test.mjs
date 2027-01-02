// Exercise the built plugin through its public RPC. All routes, peers and
// providers are in-memory fixtures. The test process never opens a user profile.
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { getEventListeners, once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { setImmediate as turn } from 'node:timers/promises'
import { validateRegion, validateSuggestion } from '../lib/core.js'

const home = await mkdtemp(path.join(tmpdir(), 'dsh-folio-revision-'))
after(() => rm(home, { recursive: true, force: true }))
const old = process.env.DSH_HOME
process.env.DSH_HOME = home
const { apply } = await import('../lib/index.js')
if (old == null) delete process.env.DSH_HOME
else process.env.DSH_HOME = old

const title = { kind: 'title', text: '小鲸邮局' }
const proposal = { kind: 'title', text: '从海上寄来的信' }
const chart = { kind: 'chart', chart: 'bars' }
const palette = { kind: 'illustration', colors: ['#FFFBE8', '#3B4598'] }
const idea = '写得像一封来信'
const active = 'web-active'
const reply = JSON.stringify(proposal)
const done = { type: 'finish', reason: { kind: 'stop' } }
const delta = text => ({ type: 'text-delta', index: 1, text })
const end = text => ({ type: 'block-end', index: 1, block: { type: 'text', text } })

async function fixture(t) {
  const state = {
    sessionId: active,
    connection: new AbortController(),
    route: { provider: 'chosen', model: 'sea', reasoningEffort: 'medium' },
    preset: 'standard',
    reads: 0,
    attempts: [],
    sent: [],
    enumerations: 0,
    observed: 0,
    released: 0,
    history: 0,
    chunks: [delta(reply), end(reply), done],
  }
  let handler, web, stop, assemble, section
  const agent = {
    ctx: {},
    model: {
      current() {
        state.reads++
        state.onSelection?.()
        return state.route
      },
    },
    session: {
      get id() {
        return state.sessionId
      },
      header: {
        get agentPreset() {
          return state.preset
        },
      },
    },
  }
  const services = {
    settings: {},
    systemPrompt: {
      section(p) {
        section = p
        return () => {}
      },
    },
    webServer: {
      register(route) {
        if (route.path === '/dsh-folio') web = route.handler
        return () => {}
      },
    },
    agents: { get: id => (id === active ? agent : undefined) },
    sessionQuery: {
      async observeSession(id, { signal }) {
        assert.equal(signal.aborted, false)
        state.observed++
        return {
          header: { id, agentPreset: 'standard' },
          projections: {
            values: {
              agentPreset: state.preset,
              modelSelection: { lastUsed: { provider: 'stale', model: 'old' }, next: state.route },
            },
          },
          get events() {
            state.history++
            throw Error('private history')
          },
          [Symbol.dispose]() {
            state.released++
          },
        }
      },
    },
    llm: {
      listProviders() {
        state.enumerations++
        return [{ id: 'wrong-provider' }]
      },
      listModels() {
        state.enumerations++
        return [{ id: 'wrong-model' }]
      },
      async prepareCall(route, signal) {
        state.attempts.push({ route, signal })
        await state.prepare?.(signal)
        return {
          config: {
            ...route,
            temperature: 0.25,
            maxTokens: 800,
            tools: ['private-tool'],
            toolHistory: {},
            sessionId: 'private-session',
            messages: ['private-history'],
            ...state.override,
          },
          stream: services.llm.stream,
        }
      },
      async *stream(options) {
        state.sent.push(options)
        await state.stream?.(options)
        yield* state.chunks
      },
    },
  }
  apply({
    get: key => services[key],
    effect: setup => {
      stop = setup()
    },
    on: (event, h) => {
      assert.equal(event, 'system-prompt/assemble')
      assemble = h
      return () => {}
    },
    inject: (names, attach) =>
      attach({
        connection: {
          rpc: {
            handle: (name, h) => {
              assert.equal(name, '/dsh-folio')
              handler = h
            },
          },
        },
      }),
  })
  t.after(stop)
  const peer = { principal: { kind: 'owner' }, signal: state.connection.signal }
  async function call(key, input, transport) {
    const result = await handler(key, input, transport, peer)
    assert.equal(result.ok, true)
    return result.value
  }
  const library = await call('reuse-access', { sessionId: active })
  assert.match(library.libraryId, /^[a-f0-9]{64}$/)
  assert.deepEqual(Object.keys(library).sort(), ['blocked', 'libraryId'])
  assert.equal(state.reads, 0)
  const id = () => ({ sessionId: active, libraryId: library.libraryId, requestId: randomUUID() })
  const suggest = (extra = {}, transport) =>
    call('suggest-revision', { ...id(), region: title, idea, ...extra }, transport)
  const cancel = meta => call('cancel-revision', meta)
  const context = name => assemble({}, { agent }, async () => ({ sections: [], contexts: [{ name }] }))
  return {
    state,
    services,
    id,
    suggest,
    cancel,
    context,
    call,
    web: (req, res) => web(req, res, peer),
    stop,
    section,
  }
}

function rejected(result, code) {
  assert.equal(result.error?.code, code)
  assert.deepEqual(Object.keys(result), ['error'])
  assert.doesNotMatch(JSON.stringify(result), /private|\/Users\/|小鲸|from-adapter|chosen/i)
}

test('局部选区只包含文字、原始色板或图表类型，输入复制后不受外部改动影响', () => {
  assert.deepEqual(validateRegion(title), title)
  assert.deepEqual(validateRegion({ kind: 'text', text: ' 一封\n来信 ' }), { kind: 'text', text: '一封\n来信' })
  const source = { kind: 'illustration', colors: ['#fffbe8', '#3b4598'] }
  const selected = validateRegion(source)
  source.colors[0] = '#000000'
  assert.deepEqual(selected, palette)
  for (const bad of [
    null,
    [],
    'title',
    {},
    { kind: 'other', text: 'x' },
    { kind: 'title', html: 'x' },
    { ...title, selector: 'h2' },
    { ...chart, values: [2] },
    { ...chart, chart: 'pie' },
    { ...palette, colors: ['#FFFBE8', '#fffbe8'] },
    { ...palette, colors: [] },
    { ...palette, colors: Array(3) },
    { ...palette, colors: Array.from({ length: 13 }, (_, i) => '#' + String(i).padStart(6, '0')) },
    { kind: 'text', text: '一'.repeat(801) },
    Object.create(title),
  ])
    assert.throws(() => validateRegion(bad))
})

test('建议必须与选区同类，拒绝无变化、标记、异常色值、多余字段和未允许的图表样式', () => {
  for (const text of [
    '',
    '   ',
    ' \u200b',
    '\ud800',
    '隐藏\u202e指令',
    '🐳\n邮局',
    ' 小鲸邮局 ',
    '<script>alert(0)</script>',
    '<svg onload=go()>',
    '@import "foreign"',
    'body{display:none}',
    'color: red',
    'onclick=alert(1)',
    '小鲸\u200b邮局',
    'javascript:void(0)',
    'javascript:alert(1)',
    'url(bad)',
    '行'.repeat(121),
  ])
    assert.throws(() => validateSuggestion(title, { kind: 'title', text }))
  assert.deepEqual(validateSuggestion(title, proposal), proposal)
  assert.equal(validateSuggestion(title, { kind: 'title', text: '🐳 · 深蓝来信' }).text, '🐳 · 深蓝来信')
  assert.throws(() => validateSuggestion(title, { ...proposal, kind: 'text' }))
  assert.throws(() => validateSuggestion(title, { ...proposal, source: 'x' }))
  assert.throws(() => validateSuggestion(title, JSON.parse('{"kind":"title","text":"x","__proto__":{}}')))
  for (const colors of [[], ['#000000'], ['#000000', '#333'], ['#abcdef', 'red'], ['#fffbe8', '#3b4598']])
    assert.throws(() => validateSuggestion(palette, { kind: 'illustration', colors }))
  const style = { kind: 'chart', color: '#5166C1', variant: 'soft' }
  for (const bad of [
    { ...style, color: '#ffffff;' },
    { ...style, color: 'blue' },
    { ...style, css: 'x' },
    { ...style, variant: 'unknown' },
    { ...style, variant: 0 },
    { ...style, values: [] },
  ])
    assert.throws(() => validateSuggestion(chart, bad))
  for (const variant of ['solid', 'gradient', 'soft'])
    assert.deepEqual(validateSuggestion(chart, { ...style, variant }), { ...style, variant })
})

test('当前会话选定的模型只收到一份选区与修改要求，保留采样参数，忽略推理内容与重复增量', async t => {
  const { state, id, suggest, section } = await fixture(t)
  state.chunks = [
    { type: 'reasoning-delta', index: 0, text: 'private' },
    { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'private' } },
    delta(reply.slice(0, 4)),
    delta(reply.slice(4)),
    end(reply),
    done,
  ]
  const original = section.text()
  const meta = id()
  const input = { ...title }
  const job = suggest({ ...meta, region: input })
  input.text = 'private'
  assert.deepEqual(await job, proposal)
  assert.deepEqual(state.attempts[0].route, state.route)
  assert.equal(state.enumerations, 0)
  assert.equal(state.sent.length, 1)
  const [options] = state.sent
  assert.equal(options.signal, state.attempts[0].signal)
  assert.equal(options.provider, state.route.provider)
  assert.equal(options.model, state.route.model)
  assert.equal(options.reasoningEffort, 'medium')
  assert.equal(options.temperature, 0.25)
  assert.equal(options.maxTokens, 800)
  assert.equal(options.messages.length, 1)
  assert.equal(options.messages[0].role, 'user')
  assert.deepEqual(options.messages[0].source, { kind: 'dsh-folio' })
  assert.deepEqual(options.messages[0].content, [
    { type: 'text', text: JSON.stringify({ region: title, idea }) },
  ])
  assert.match(options.system, /^dsh-folio\/Revision\/1/)
  assert.equal(section.text(), original)
  assert(!original.includes('dsh-folio/Revision/1'))
  for (const forbidden of ['tools', 'toolHistory', 'sessionId', 'requestId', 'libraryId', 'owner'])
    assert(!Object.hasOwn(options, forbidden))
  for (const privateValue of ['private', ...Object.values(meta), home])
    assert(!JSON.stringify(options).includes(privateValue))
})

test('冷会话仅读取下一次投影并归还观察租约。无选定模型时不使用上次或其他提供方', async t => {
  const { state, suggest, services } = await fixture(t)
  delete services.llm.prepareCall
  state.chunks = [delta('```json\n' + reply + '\n```'), done]
  assert.deepEqual(await suggest({ sessionId: 'archive' }), proposal)
  assert.equal(state.sent[0].provider, 'chosen')
  assert.equal(state.sent[0].reasoningEffort, 'medium')
  assert.equal(state.observed, 3)
  state.route = null
  rejected(await suggest({ sessionId: 'archive' }), 'unavailable')
  rejected(await suggest(), 'unavailable')
  assert.equal(state.enumerations, 0)
  assert.equal(state.sent.length, 1)
  assert.equal(state.history, 0)
  assert.equal(state.released, state.observed)
})

test('图表只送出类型，插画只送出色板，正文可换行，宿主不接收外部指定的模型或节点', async t => {
  const { state, suggest } = await fixture(t)
  for (const [region, value] of [
    [palette, { kind: 'illustration', colors: ['#332211', '#3B4598'] }],
    [
      { kind: 'chart', chart: 'trend' },
      { kind: 'chart', color: '#51903A', variant: 'solid' },
    ],
    [
      { kind: 'text', text: '回信' },
      { kind: 'text', text: '见字如面。\n今晚是满月。' },
    ],
  ]) {
    state.chunks = [end(JSON.stringify(value)), done]
    assert.deepEqual(await suggest({ region }), value)
    assert.deepEqual(JSON.parse(state.sent.at(-1).messages[0].content[0].text), { region, idea })
  }
  for (const invalid of [
    { region: { ...chart, labels: ['private'] } },
    { region: { ...palette, svg: 'private' } },
    { css: 'private' },
    { region: { ...title, selector: 'h1' } },
    { model: 'injected' },
    { libraryId: '' },
    { owner: 'forged' },
    { sessionId: '../' },
    { requestId: '/' },
    { idea: ' ' },
    { idea: '\0' },
    { idea: '写'.repeat(801) },
  ])
    rejected(await suggest(invalid), 'bad-request')
  assert.equal(state.sent.length, 3)
})

test('作品库不匹配、连接撤销、AuraBot 系列和托管上下文均不能触发模型', async t => {
  const { state, suggest, services, context } = await fixture(t)
  for (const preset of ['aurabot', 'AuraBot-private', 'aurabot-subagent', 'aurabot-custom']) {
    state.preset = preset
    rejected(await suggest(), 'forbidden')
    rejected(await suggest({ sessionId: 'archive' }), 'forbidden')
  }
  state.preset = 'standard'
  services.agentPresets = { composedPreset: () => 'aurabot-group' }
  rejected(await suggest(), 'forbidden')
  delete services.agentPresets
  await context('aurabot-context')
  rejected(await suggest(), 'forbidden')
  await context('web')
  rejected(await suggest({ libraryId: '0'.repeat(64) }), 'forbidden')
  state.connection.abort()
  rejected(await suggest(), 'forbidden')
  assert.equal(state.released, state.observed)
  assert.equal(state.attempts.length, 0)
  assert.equal(state.sent.length, 0)
})

test('核对请求的任一阶段切换会话模型，不会把选区发往新提供方，也不显示过期结果', async t => {
  const { state, suggest } = await fixture(t)
  for (const phase of [1, 2, 3]) {
    let checks = 0
    state.onSelection = () => {
      if (state.reads % 2 === 0 && ++checks === phase) state.route.provider += '-switch'
    }
    rejected(await suggest(), 'route-changed')
    assert.equal(state.sent.length, phase === 3 ? 1 : 0)
    assert.equal(state.attempts.length, phase - 1)
  }
  assert.equal(state.sent[0].provider, 'chosen-switch-switch')
})

test('模型准备期间若切换会话、预设、路由或推理强度，选区不得发出，也不能改投其他模型', async t => {
  const { state, suggest } = await fixture(t)
  state.prepare = () => {
    state.sessionId = 'other'
  }
  rejected(await suggest(), 'forbidden')
  state.sessionId = active
  state.prepare = () => {
    state.preset = 'aurabot'
  }
  rejected(await suggest(), 'forbidden')
  state.preset = 'standard'
  for (const key of ['provider', 'model', 'reasoningEffort']) {
    state.prepare = () => {
      state.route[key] += '-changed'
    }
    rejected(await suggest(), 'route-changed')
  }
  state.prepare = undefined
  state.override = { provider: 'another-provider' }
  rejected(await suggest(), 'route-changed')
  assert.equal(state.sent.length, 0)
  assert.equal(state.enumerations, 0)
})

test('模型返回后复核路由、会话和托管上下文，切换时丢弃建议', async t => {
  const { state, suggest, context, call } = await fixture(t)
  state.stream = () => {
    state.route.model = 'new-model'
  }
  rejected(await suggest(), 'route-changed')
  state.stream = () => {
    state.sessionId = 'other'
  }
  rejected(await suggest(), 'forbidden')
  state.sessionId = active
  state.stream = () => context('aurabot-context')
  rejected(await suggest(), 'forbidden')
  assert.equal(state.sent.length, 3)
  // These fixtures share the same home and session across plugin restarts.
  assert.deepEqual(await call('reuse-access', { sessionId: active }), { blocked: true })
  await context('web')
  assert.equal((await call('reuse-access', { sessionId: active })).blocked, false)
})

test('局部建议按各块最终正文计长，覆盖、撤回及重复传输仍有上限', async t => {
  const { state, suggest } = await fixture(t)
  const text = reply.padEnd(16_384)
  state.chunks = [delta(text.slice(0, 4)), delta(text.slice(4)), end(text), done]
  assert.deepEqual(await suggest(), proposal)
  state.chunks = [
    { ...delta('private'), index: 0 },
    { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'private' } },
    delta('wrong'),
    end(reply),
    { ...end(' '.repeat(16_384 - reply.length)), index: 2 },
    done,
  ]
  assert.deepEqual(await suggest(), proposal)
  for (const chunks of [
    [delta(text + ' '), done],
    [end(text), { ...end(' '), index: 2 }, done],
    [...Array(5).fill(end(text)), done],
  ]) {
    state.chunks = chunks
    rejected(await suggest(), 'parse-error')
  }
})

test('风格草稿按最终正文计长，移除推理块中的暂存文字并保留无类型增量支持', async t => {
  const { state, call } = await fixture(t)
  const generate = () => call('ai-generate', { idea: '水色' })
  const text = '{"name":"水色"}'.padEnd(256_000)
  state.chunks = [
    { ...delta('{"name":"private"}'), index: 0 },
    { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'private' } },
    delta(text),
    end(text),
    done,
  ]
  assert.equal((await generate()).name, '水色')
  state.chunks = [{ text: '{"name":' }, { text: '"水色"}' }, done]
  assert.equal((await generate()).name, '水色')
  state.chunks = [delta(text.slice(0, 4)), end(text + ' '), done]
  rejected(await generate(), 'parse-error')
})

test('风格生成只发送描述和受支持参数，拒绝临时改投、工具请求与不完整结果', async t => {
  const { state, call } = await fixture(t)
  const generate = () => call('ai-generate', { idea: ' 水色 ' })
  const text = end('{"name":"水色"}')
  state.chunks = [text, done]
  state.override = { stop: ['==='], reasoningEffort: 'low', toolChoice: 'private' }
  assert.equal((await generate()).name, '水色')
  const [sent] = state.sent
  assert.equal(sent.provider, 'wrong-provider')
  assert.equal(sent.model, 'wrong-model')
  assert.equal(sent.reasoningEffort, 'low')
  assert.deepEqual(sent.stop, ['==='])
  assert.equal(sent.messages.length, 1)
  assert.deepEqual(sent.messages[0].content, [{ type: 'text', text: '水色' }])
  for (const field of ['toolChoice', 'tools', 'toolHistory', 'sessionId']) assert(!Object.hasOwn(sent, field))
  assert.doesNotMatch(JSON.stringify(sent), /private/)
  for (const key of ['provider', 'model']) {
    state.override = { [key]: 'private' }
    rejected(await generate(), 'route-changed')
  }
  assert.equal(state.sent.length, 1)
  state.override = {}
  for (const chunks of [
    [text],
    [text, { type: 'finish', reason: { kind: 'max-tokens' } }],
    [text, { type: 'tool-call-delta', argumentsDelta: 'private' }, done],
    [text, { type: 'block-end', block: { type: 'tool-call', name: 'private' } }, done],
  ]) {
    state.chunks = chunks
    rejected(await generate(), 'llm-error')
  }
})

test('风格草稿允许提前取消、准备时停止和连接中止，迟到的准备结果不得发给模型', async t => {
  const { state, call } = await fixture(t)
  const id = () => randomUUID().replaceAll('-', '')
  const generate = (requestId, signal) => call('ai-generate', { idea: '水色', requestId }, signal)
  const cancel = requestId => call('cancel-draft', { requestId })
  rejected(await generate(''), 'bad-request')
  rejected(await cancel(undefined), 'bad-request')
  const early = id()
  assert.equal(await cancel(early), false)
  rejected(await generate(early), 'cancelled')
  assert.equal(state.enumerations, 0)

  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  t.after(release.resolve)
  state.prepare = signal => {
    entered.resolve(signal)
    return release.promise
  }
  const key = id()
  const pending = generate(key)
  const signal = await entered.promise
  rejected(await generate(key), 'duplicate')
  assert.equal(await cancel(id()), false)
  assert(!signal.aborted)
  assert.equal(await cancel(key), true)
  rejected(await pending, 'cancelled')
  assert(signal.aborted)
  release.resolve()
  await turn()
  assert.equal(state.sent.length, 0)

  const streaming = Promise.withResolvers()
  const delay = Promise.withResolvers()
  t.after(delay.resolve)
  state.stream = options => {
    streaming.resolve(options.signal)
    return delay.promise
  }
  const transport = new AbortController()
  const second = generate(id(), transport.signal)
  const model = await streaming.promise
  transport.abort()
  rejected(await second, 'cancelled')
  assert(model.aborted)
  delay.resolve()
  await turn()
  state.chunks = [end('{"name":"水色"}'), done]
  assert.equal((await generate(id())).name, '水色')
})

test('错误、截断、工具请求、超长和范围外建议均不生效，错误不包含模型原文或内部信息', async t => {
  const { state, suggest } = await fixture(t)
  for (const chunks of [
    [delta(reply)],
    [delta(reply), { type: 'finish', reason: { kind: 'max-tokens' } }],
    [delta(reply), { type: 'finish', reason: 'error', message: 'private' }],
    [delta(reply), { type: 'tool-call-delta', argumentsDelta: 'private' }, done],
    [{ type: 'block-end', block: { type: 'tool-call', name: 'private' } }, delta(reply), done],
  ]) {
    state.chunks = chunks
    rejected(await suggest(), 'llm-error')
  }
  for (const text of [
    reply + 'private',
    'private' + reply,
    JSON.stringify({ ...proposal, script: 'private' }),
    JSON.stringify(title),
    '{"kind":"title","text":"<b>private</b>"}',
    'private'.repeat(2500),
  ]) {
    state.chunks = [delta(text), done]
    rejected(await suggest(), 'parse-error')
  }
  state.chunks = [{ type: 'reasoning-delta', index: 0, text: reply }, done]
  rejected(await suggest(), 'parse-error')
  state.prepare = () => {
    throw Error('private from-adapter')
  }
  rejected(await suggest(), 'llm-error')
})

test('相同请求只调用一次，另一会话可并行，取消须匹配作品库、会话和请求标识', { timeout: 3000 }, async t => {
  const { state, id, suggest, cancel } = await fixture(t)
  const meta = id()
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  t.after(release.resolve)
  state.stream = async options => {
    if (state.sent.length > 1) return
    // Adapters may install their own handler without using addEventListener.
    options.signal.onabort = () => {}
    entered.resolve(options.signal)
    await release.promise
  }
  const first = suggest(meta)
  const signal = await entered.promise
  rejected(await suggest(meta), 'duplicate')
  assert.deepEqual(await suggest({ ...meta, sessionId: 'archive' }), proposal)
  assert.equal(await cancel({ ...meta, libraryId: 'f'.repeat(64) }), false)
  assert.equal(await cancel({ ...meta, sessionId: 'archive' }), false)
  assert.equal(await cancel({ ...meta, requestId: 'not-this-one' }), false)
  assert.equal(signal.aborted, false)
  assert.equal(await cancel(meta), true)
  assert.equal(signal.aborted, true)
  rejected(await first, 'cancelled')
  assert.equal(await cancel(meta), false)
  rejected(await suggest(meta), 'duplicate')
  release.resolve()
  await turn()
  assert.equal(state.sent.length, 2)
  assert.deepEqual(await suggest(), proposal)
})

test('停止请求先到时阻止迟到的建议，只匹配完整标识，提前取消记录有时限', async t => {
  const { state, id, suggest, cancel } = await fixture(t)
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const meta = id()
  assert.equal(await cancel(meta), false)
  assert.equal(await cancel(meta), false)
  rejected(await suggest(meta), 'cancelled')
  rejected(await suggest(meta), 'duplicate')
  assert.equal(state.reads, 0)
  assert.equal(state.attempts.length, 0)
  assert.equal(state.sent.length, 0)
  assert.deepEqual(await suggest({ ...meta, sessionId: 'archive' }), proposal)
  const other = id()
  assert.equal(await cancel({ ...other, libraryId: 'f'.repeat(64) }), false)
  assert.deepEqual(await suggest(other), proposal)
  const expired = id()
  assert.equal(await cancel(expired), false)
  t.mock.timers.tick(90_001)
  assert.deepEqual(await suggest(expired), proposal)
})

test('DSH 连接取消会阻止已中止的请求及未完成的准备，完成后释放连接监听', { timeout: 3000 }, async t => {
  const { state, suggest } = await fixture(t)
  rejected(await suggest({}, AbortSignal.abort(Error('private'))), 'cancelled')
  assert.equal(state.reads, 0)
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  t.after(release.resolve)
  state.prepare = async signal => {
    entered.resolve(signal)
    await release.promise
  }
  const client = new AbortController()
  const pending = suggest({}, client.signal)
  const model = await entered.promise
  client.abort('timeout')
  assert.equal(model.aborted, true)
  rejected(await pending, 'cancelled')
  assert.equal(getEventListeners(client.signal, 'abort').length, 0)
  release.resolve()
  await turn()
  assert.equal(state.sent.length, 0)
  const next = new AbortController()
  assert.deepEqual(await suggest({}, next.signal), proposal)
  assert.equal(getEventListeners(next.signal, 'abort').length, 0)
  next.abort()
  assert.equal(state.sent[0].signal.aborted, false)
})

test('备用 HTTP 通道断开时中止模型，正常读完请求体不会取消建议', { timeout: 5000 }, async t => {
  const { state, id, web } = await fixture(t)
  const server = createServer(web)
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const method = 'suggest-revision'
  const url = 'http://127.0.0.1:' + server.address().port + '/dsh-folio/' + method
  const send = signal =>
    fetch(url, {
      signal,
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        type: 'client-request',
        rpcId: randomUUID(),
        method,
        payload: { ...id(), region: title, idea },
      }),
    })
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  t.after(release.resolve)
  state.stream = async options => {
    entered.resolve(options.signal)
    await release.promise
  }
  const client = new AbortController()
  const pending = send(client.signal)
  const signal = await entered.promise
  assert.equal(signal.aborted, false)
  const stopped = once(signal, 'abort')
  client.abort()
  await assert.rejects(pending, { name: 'AbortError' })
  await stopped
  release.resolve()
  const response = await send()
  assert.equal(response.status, 200)
  assert.deepEqual((await response.json()).result, { ok: true, value: proposal })
  assert.equal(state.sent.length, 2)
})

test('授权或准备时取消会立即结束 RPC，迟到的准备结果不会再发出请求', { timeout: 3000 }, async t => {
  const { state, services, id, suggest, cancel } = await fixture(t)
  const original = services.sessionQuery.observeSession
  for (const stage of ['permission', 'prepare']) {
    const meta = { ...id(), sessionId: 'archive' }
    const entered = Promise.withResolvers()
    const release = Promise.withResolvers()
    t.after(release.resolve)
    const hold = async () => {
      entered.resolve()
      await release.promise
    }
    if (stage === 'permission')
      services.sessionQuery.observeSession = async (...args) => {
        const snapshot = await original(...args)
        await hold()
        return snapshot
      }
    else state.prepare = hold
    const pending = suggest(meta)
    await entered.promise
    assert.equal(await cancel(meta), true)
    rejected(await pending, 'cancelled')
    release.resolve()
    await turn()
    services.sessionQuery.observeSession = original
  }
  assert.equal(state.attempts.length, 1)
  assert.equal(state.sent.length, 0)
})

test('超时中止模型并清理请求，不影响下一次建议', async t => {
  const { state, suggest } = await fixture(t)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const entered = Promise.withResolvers()
  const release = Promise.withResolvers()
  t.after(release.resolve)
  state.stream = async options => {
    entered.resolve(options.signal)
    await release.promise
  }
  const pending = suggest()
  const signal = await entered.promise
  t.mock.timers.tick(90_000)
  assert.equal(signal.aborted, true)
  rejected(await pending, 'timeout')
  release.resolve()
  assert.deepEqual(await suggest(), proposal)
})

test('关闭渲染与卸载插件中止未决建议。重新启用仍可请求', { timeout: 3000 }, async t => {
  const { state, call, suggest, stop } = await fixture(t)
  for (const off of ['render', 'plugin']) {
    const entered = Promise.withResolvers()
    const release = Promise.withResolvers()
    t.after(release.resolve)
    state.stream = async options => {
      entered.resolve(options.signal)
      await release.promise
    }
    const pending = suggest()
    const signal = await entered.promise
    if (off === 'render') {
      assert.equal((await call('set-state', { render: false })).render, false)
      rejected(await suggest(), 'forbidden')
      rejected(await pending, 'cancelled')
      assert.equal((await call('set-state', { render: true })).render, true)
    } else {
      stop()
      rejected(await pending, 'closed')
      rejected(await suggest(), 'closed')
    }
    assert.equal(signal.aborted, true)
    release.resolve()
    await turn()
  }
  assert.equal(state.sent.length, 2)
})
