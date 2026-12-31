import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { withChrome, withPage } from './browser/chrome.mjs'
import { freshOrigin, server } from './browser/serve.mjs'

// Reload the actual client in the browser fixture with a manually delayed RPC.
// A reset must also work when the server returns old preferences out of order.
async function setup() {
  await window.__runPromise
  __H.reactRoot.unmount()
  __H.reactRoot = null
  __H.dispose()
  window.pending = []
  fakeCtx.on = (event, handle) => {
    if (event === 'connection/reset') window.reconnect = handle
    return () => {}
  }
  fakeCtx.connection = {
    rpc: {
      call: async (_, method) => {
        if (method === 'get-state') return new Promise(resolve => pending.push(resolve))
        return { blocked: true }
      },
    },
  }
  const box = document.body.appendChild(document.createElement('div'))
  box.dataset.composerCard = ''
  box.innerHTML = '<textarea data-composer-input></textarea><button disabled aria-label="发送"></button>'
  const draft = box.querySelector('textarea')
  const send = box.querySelector('button')
  window.sent = []
  draft.oninput = () => {
    send.disabled = !draft.value
    if (window.resetAfterInput) queueMicrotask(reconnect)
  }
  send.onclick = () => sent.push(draft.value)
  await __boot()
  const probe = '<div id="vcp-root"><p>旧连接的回复</p></div>'
  renderMessage(probe, 'settled')
  const toggle = () => document.querySelector('#dsh-folio-toggle')
  await until(() => toggle()?.dataset.active === 'false')
  reconnect()
  pending[1]({ render: false })
  pending[0]({ render: true, trusted: true })
  // Let React commit the state after both RPC completions. Check the host
  // message as well as the toolbar, without relying on an optional slot.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  return (
    toggle()?.dataset.active === 'false' &&
    toggle()?.dataset.trusted === 'false' &&
    document.querySelector('#mount .fixture_markdown')?.textContent === probe &&
    !document.querySelector('[data-folio-mount]')
  )
}

async function keyboard({ send, evaluate }) {
  const enter = async selector => {
    await evaluate(`(async () => { await until(() => ${selector}); (${selector}).focus() })()`)
    for (const type of ['keyDown', 'keyUp'])
      await send('Input.dispatchKeyEvent', {
        type,
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: type === 'keyDown' ? '\r' : '',
      })
  }
  const show = async () => {
    await evaluate(`(async () => {
      pending.at(-1)({render:true})
      await until(() => document.querySelector('#dsh-folio-toggle')?.dataset.active === 'true')
      renderMessage('<div id="vcp-root"><button onclick="input(&quot;实际回复&quot;)">文字标签</button></div>', 'settled')
      await until(() => folio('[data-folio-reply]'))
    })()`)
    await enter(`folio('[data-folio-reply]')`)
    await evaluate(`until(() => document.querySelector('.vcp-confirm p'))`)
    assert.equal(await evaluate(`document.querySelector('.vcp-confirm p').textContent`), '实际回复')
  }
  const confirm = `document.querySelector('.vcp-confirm button:last-child')`
  await evaluate('window.resetAfterInput = true; reconnect()')
  await show()
  await enter(confirm)
  await evaluate('until(() => pending.length === 4)')
  // Restore rendering before the old 80 ms send callback could expire.
  await evaluate('pending[3]({render:true}); __wait(160)')
  assert.deepEqual(await evaluate('sent'), [])
  assert.equal(await evaluate(`!!document.querySelector('.vcp-confirm')`), false)
  await evaluate(`window.resetAfterInput = false
    const draft = document.querySelector('[data-composer-input]')
    draft.value = ''
    draft.dispatchEvent(new Event('input'))
    reconnect()`)
  await show()
  await enter(confirm)
  await evaluate('until(() => sent.length)')
  assert.deepEqual(await evaluate('sent'), ['实际回复'])
}

test('旧连接的偏好不能重开渲染，键盘确认的快捷回复也不能跨连接发送', async t => {
  const url = (await freshOrigin()) + '/h/index.html?scenario=IDLE'
  t.after(() => {
    server.close()
    server.closeAllConnections()
  })
  await withChrome(cdp =>
    withPage(cdp, async page => {
      await page.send('Page.navigate', { url })
      for (let i = 0; i < 200; i++) {
        if (await page.evaluate('!!window.__runPromise')) break
        await delay(25)
      }
      assert.equal(await page.evaluate('(' + setup.toString() + ')()'), true)
      await keyboard(page)
    }),
  )
})
