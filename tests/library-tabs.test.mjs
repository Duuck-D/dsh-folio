// Each tab owns an independent in-memory cache. All writes go through the
// same HTTP fixture so that separate JS realms contend for a single revision.
import http from 'node:http'
import { once } from 'node:events'
import { createVault } from './browser/vault.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { withChrome, withPage } from './browser/chrome.mjs'
import { freshOrigin, server } from './browser/serve.mjs'

async function setup(tab, endpoint) {
  const { Library } = await import('/plugin/lib/core.js')
  const scope = 'one-book'
  let pause
  const db = new Library(
    async (method, input, signal) => {
      if (method === 'vault-commit' && pause) {
        const gate = pause
        pause = undefined
        gate.ready.resolve()
        await gate.release.promise
      }
      signal?.throwIfAborted()
      if (window.disconnected) throw Error('模拟离线')
      const response = await fetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({ method, input }),
        signal,
      })
      if (!response.ok) throw Error('测试资料库未响应')
      return response.json()
    },
    () => {},
  )
  const access = await db.access(scope)
  if (access.problem) throw Error(access.problem)
  window.viewRows = () => db.saved(scope).map(c => [c.edition.id, c.frame.source])
  window.summary = () => [db.templates(access).map(t => t.name), [...db.stars(scope)], viewRows().length]
  window.holdSave = async () => {
    const job = new AbortController()
    const gate = (pause = { ready: Promise.withResolvers(), release: Promise.withResolvers() })
    const pending = saveRow(0, 'delayed', '', job.signal).catch(error => ({ error: error.message }))
    await gate.ready.promise
    window.finishSave = async cancel => {
      if (cancel) job.abort()
      gate.release.resolve()
      return pending
    }
  }
  window.saveRow = async (round, stage, parent, signal) => {
    const original = {
      id: Symbol(),
      scope,
      node: 'report-' + round,
      time: 1700000000000 + round,
      part: '0:1',
      title: '周报',
      frame: { source: '<h2>第 12 期</h2>', page: false, streaming: false, override: '' },
    }
    await db.access(scope)
    const base = parent ? db.saved(scope).find(c => c.edition.id === parent) : original
    if (!base) throw Error('未找到所选上期')
    const id = [round, stage, stage === 'retry' ? 'shared' : tab].join('-')
    const item = await db.save(
      access,
      {
        id,
        base,
        issue: parent ? 14 : 13,
        source: '<b>' + id + '</b>',
        summary: '本期更新',
        title: '周报',
      },
      signal,
    )
    const { branch, series } = item.edition
    return { id, branch: branch || 0, series, parent: item.edition.parent }
  }
  window.findRows = async () => {
    await db.access(scope)
    return viewRows()
  }
  return true
}

async function verify(tabs) {
  for (let round = 0; round < 24; round++) {
    const save = (stage, parent = '') =>
      Promise.all(
        tabs.map(({ evaluate }) => evaluate('saveRow(...' + JSON.stringify([round, stage, parent]) + ')')),
      )
    const branches = records => records.map(c => c.branch).sort((a, b) => a - b)
    const first = await save('first')
    assert.equal(new Set(first.map(c => c.series)).size, 1, JSON.stringify({ round, first }))
    assert.deepEqual(branches(first), [0, 1, 2, 3])
    const parent = first.find(c => !c.branch).id
    const children = await save('next', parent)
    assert.ok(children.every(c => c.parent === parent && c.series === first[0].series))
    assert.deepEqual(branches(children), [0, 4, 5, 6])
    const repeated = await save('retry', parent)
    assert.deepEqual(branches(repeated), [7, 7, 7, 7])
    const copies = await Promise.all(tabs.map(t => t.evaluate('findRows()')))
    for (const list of copies) {
      assert.deepEqual(list, copies[0])
      assert.equal(list.length, 9 * (round + 1))
      assert.ok(list.every(([id, source]) => source === '<b>' + id + '</b>'))
    }
  }
}

async function withTabs(count, verifyTabs) {
  const origin = await freshOrigin()
  const url = origin + '/__delay?ms=0'
  const vault = createVault()
  const rpc = http.createServer(async (req, res) => {
    try {
      const chunks = []
      for await (const body of req) chunks.push(body)
      const { method, input } = JSON.parse(Buffer.concat(chunks))
      const result = await vault.call()(method, input)
      res.writeHead(200, { 'Access-Control-Allow-Origin': origin, 'Content-Type': 'application/json' })
      res.end(JSON.stringify(result))
    } catch {
      res.writeHead(500).end()
    }
  })
  rpc.listen(0, '127.0.0.1')
  await once(rpc, 'listening')
  const endpoint = 'http://127.0.0.1:' + rpc.address().port
  async function open(cdp, tabs = []) {
    if (tabs.length === count) {
      await verifyTabs(tabs, vault)
      for (const tab of tabs)
        assert.deepEqual(
          await tab.evaluate(
            '(async () => [localStorage.length,sessionStorage.length,(await indexedDB.databases()).length])()',
          ),
          [0, 0, 0],
        )
      return
    }
    return withPage(cdp, async tab => {
      await tab.send('Page.navigate', { url })
      for (let i = 0; i < 100; i++) {
        await delay(20)
        if (await tab.evaluate('document.readyState==="complete" && location.href===' + JSON.stringify(url)))
          break
      }
      assert.equal(
        await tab.evaluate('(' + setup.toString() + ')(...' + JSON.stringify([tabs.length, endpoint]) + ')'),
        true,
      )
      return open(cdp, [...tabs, tab])
    })
  }
  try {
    await withChrome(open)
  } finally {
    rpc.close()
    rpc.closeAllConnections()
    server.close()
    server.closeAllConnections()
  }
}

test('浏览器跨标签并发另存、分支续期和同一草稿重试均保持快照独立', () => withTabs(4, verify))

async function waitFor(tab, expression, expected) {
  let result
  for (let i = 0; i < 150; i++) {
    result = await tab.evaluate(expression)
    if (JSON.stringify(result) === JSON.stringify(expected)) return
    await delay(20)
  }
  assert.deepEqual(result, expected)
}

async function delayedSave([a, b], cancel) {
  // Pause the second tab after it has computed a branch from revision zero.
  await b.evaluate('holdSave()')
  const first = await a.evaluate('saveRow(0, "delayed")')
  assert.equal(first.branch, 0)
  await waitFor(b, 'viewRows().length', 1)
  const result = await b.evaluate('finishSave(' + cancel + ')')
  if (cancel) {
    assert.ok(result.error, '取消后保存意外成功')
    assert.equal((await b.evaluate('findRows()')).length, 1)
    return
  }
  assert.equal(result.series, first.series)
  assert.equal(result.branch, 1)
  assert.deepEqual(await b.evaluate('saveRow(0, "delayed")'), result)
  assert.deepEqual((await b.evaluate('findRows()')).map(([id]) => id).sort(), [first.id, result.id].sort())
}

test('跨页提交延迟时重读最新系列、重算分支并复用同一草稿', () => withTabs(2, tabs => delayedSave(tabs, false)))
test('跨页延迟提交取消后不分配分支', () => withTabs(2, tabs => delayedSave(tabs, true)))

test('另一设备不发浏览器通知时，重新聚焦同步模板、期次和星标', () =>
  withTabs(1, async ([tab], vault) => {
    await tab.evaluate('saveRow(1,"first")')
    const [row] = vault.entries('editions')
    vault.put({
      namespace: 'templates',
      id: 'design',
      value: { id: 'design', name: '明信片', category: '贺卡', source: '<p>标题</p>', created: 1 },
    })
    vault.put({ namespace: 'stars', scope: row.scope, id: 'abc-def', value: true })
    vault.remove(row)
    await tab.evaluate('dispatchEvent(new Event("focus"))')
    await waitFor(tab, 'summary()', [['明信片'], ['abc-def'], 0])
  }))

test('失联暂停显示缓存，重连后即使资料版本未变也能自动恢复', () =>
  withTabs(1, async ([tab]) => {
    await tab.evaluate('saveRow(2,"first")')
    await tab.evaluate('window.disconnected=true; dispatchEvent(new Event("focus"))')
    await waitFor(tab, 'viewRows().length', 0)
    await tab.evaluate('window.disconnected=false; dispatchEvent(new Event("focus"))')
    await waitFor(tab, 'viewRows().length', 1)
  }))
