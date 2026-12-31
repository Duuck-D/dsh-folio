import assert from 'node:assert/strict'

// Run inside the authenticated, disposable DSH Web page. Use the real channel,
// including the same session validation and commit rules as a normal client.
async function request(method, payload) {
  const rpcId = crypto.randomUUID()
  const response = await fetch('/dsh-folio/' + method, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId, method, payload }),
  })
  if (!response.ok) throw Error(method + ' HTTP ' + response.status)
  const message = await response.json()
  if (message.type !== 'server-response' || message.rpcId !== rpcId) throw Error('错误的 RPC 响应')
  return message.result
}

async function response(evaluate, method, payload) {
  return evaluate('(' + request.toString() + ')(' + JSON.stringify(method) + ',' + JSON.stringify(payload) + ')')
}

export async function rpc(evaluate, method, payload = {}) {
  const result = await response(evaluate, method, payload)
  const value = result?.value
  assert(result?.ok === true && !value?.error, method + ' 未成功完成 ' + (value?.error?.message || ''))
  return value
}

export async function libraryContext(evaluate, sessionId) {
  sessionId ??= await evaluate('document.querySelector("[data-conversation-session]")?.dataset.conversationSession')
  assert.ok(sessionId, '需要实际的 DSH 会话')
  const access = await rpc(evaluate, 'reuse-access', { sessionId })
  assert.equal(access.blocked, false)
  assert.match(access.libraryId, /^[a-f0-9]{64}$/)
  return { sessionId, expectedLibraryId: access.libraryId }
}

export async function inspectVault({ evaluate, context }, namespaces) {
  const snapshot = {}
  for (const namespace of namespaces) {
    const { entries, revision } = await rpc(evaluate, 'vault-read', {
      ...context,
      request: { op: 'list', namespace, values: true },
    })
    assert(Number.isSafeInteger(revision) && revision > 0)
    if (snapshot.revision !== undefined) assert.equal(revision, snapshot.revision, '读取过程中不应修改作品库')
    assert.ok(entries.every(item => item.namespace === namespace && 'value' in item))
    snapshot.revision = revision
    snapshot[namespace] = entries
  }
  return snapshot
}

export async function inspectWorks(harness) {
  const { works, frames } = await inspectVault(harness, ['works', 'frames'])
  assert.deepEqual(frames.map(row => row.id).sort(), works.map(row => row.id).sort(), '作品索引和正文一一对应')
  const body = new Map(frames.map(row => [row.id, row.value]))
  assert.equal(body.size, frames.length)
  return works.map(({ metadata, id }) => {
    assert.equal(metadata.work.id, id)
    const frame = body.get(id)
    assert.ok(frame.source.length > 0)
    return [metadata, frame]
  })
}

export async function checkBrowserStorage(evaluate) {
  const keys = await evaluate(String.raw`(async () => {
    const names = (await indexedDB.databases()).map(entry => entry.name)
    const sessions = Object.keys(sessionStorage).filter(key => !key.startsWith('dsh.dsh-folio.draft.'))
    return [...names, ...Object.keys(localStorage), ...sessions].filter(key => key?.startsWith('dsh.dsh-folio.'))
  })()`)
  assert.deepEqual(keys, [], '浏览器不能持久保存已收录作品、模板、期次、星标或共享偏好')
}

export async function checkLibraryGuards({ evaluate, context }, snapshot) {
  const expectedLibraryId = context.expectedLibraryId === '0'.repeat(64) ? '1'.repeat(64) : '0'.repeat(64)
  const { namespace, scope, id } = snapshot.stars[0]
  const request = { revision: snapshot.revision, changes: [{ op: 'delete', namespace, scope, id }] }
  for (const [method, operation] of [['vault-read', { op: 'list', namespace }], ['vault-commit', request]]) {
    const result = await response(evaluate, method, { ...context, expectedLibraryId, request: operation })
    assert.equal(result?.value?.error?.code, 'forbidden', '错误的库标识必须被拒绝')
    assert.equal(result?.value?.entries, undefined)
  }
  const stale = await rpc(evaluate, 'vault-commit', {
    ...context,
    request: { ...request, revision: snapshot.revision - 1 },
  })
  assert.deepEqual(stale, { conflict: true, revision: snapshot.revision }, '旧版本无法覆盖最新星标')
}
