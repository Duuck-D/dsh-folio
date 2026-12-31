// Drive real mouse and keyboard input. Programmatic .click() calls in the
// browser fixtures deliberately have no fullscreen user activation.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { screenshotDirectory, withChrome, withPage } from './chrome.mjs'
import { freshOrigin, server } from './serve.mjs'

const shots = process.argv.includes('--screenshots') && await screenshotDirectory()
const url = (await freshOrigin()) + '/h/index.html?scenario=COLLECTIONSTAGE'
const windowsDesktop = process.argv.includes('--windows-desktop')
async function test({ send, evaluate }) {
  const one = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
  const stage = one('.fl-stage')
  const playing = '!!' + one('.fl-stage[data-playing]')
  const current =
    one('.fls-paper[data-ready] .fl-preview') + '?.shadowRoot.getElementById("vcp-root")?.dataset.folioIssue'
  const enabled = '!' + one('[data-stage=motion]') + '?.disabled'
  const active = stage + '===document.fullscreenElement'
  const ended =
    '!' + playing + '&&!document.fullscreenElement&&' + one('[data-stage=start]') + '===document.activeElement'
  async function check(expression) {
    const deadline = Date.now() + 8000
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return
      await wait(40)
    }
    const details = await evaluate(
      '({text:document.querySelector("dialog.vcp-collection")?.innerText.slice(-260), focus:document.activeElement?.className, log:window.__H.logs.slice(-4)})',
    )
    assert.fail(expression + ' ' + JSON.stringify(details))
  }
  async function click(selector) {
    await check('!!' + one(selector) + '?.offsetWidth')
    const point = await evaluate(
      '(()=>{const el=' +
        one(selector) +
        ';el.scrollIntoView({block:"nearest",behavior:"instant"});const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()',
    )
    for (const type of ['mousePressed', 'mouseReleased'])
      await send('Input.dispatchMouseEvent', { ...point, type, button: 'left', clickCount: 1 })
  }
  async function key(key, windowsVirtualKeyCode) {
    for (const type of ['keyDown', 'keyUp'])
      await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode })
  }
  async function shot(name) {
    if (!shots) return
    await wait(260)
    const png = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    await writeFile(path.join(shots, 'presentation-' + name + '.png'), Buffer.from(png.data, 'base64'))
  }
  async function touch(points) {
    for (const [i, [x, y]] of points.entries()) {
      await send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y, id: 1 }],
      })
      await wait(40)
    }
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  async function phone(height) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height,
      mobile: false,
      deviceScaleFactor: 1,
    })
    await check(
      'innerWidth===375 && innerHeight===' + height + ' && ' + one('.fl-preview') + '.offsetWidth<=375',
    )
  }
  const reduce = value =>
    send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] })
  await reduce('no-preference')
  await send('Page.navigate', { url })
  if (windowsDesktop) await send('Page.bringToFront')
  await check('!!window.__RESULT')
  const fixture = await evaluate('window.__RESULT')
  assert(fixture.pass, JSON.stringify(fixture))
  await click('[data-library=presentation]')
  await check(current + '==="12"')
  await shot('plan')
  const capable = await evaluate('!!document.fullscreenEnabled && !!' + stage + '.requestFullscreen')
  await evaluate('document.addEventListener("fullscreenerror",()=>{window.fullscreenFailed=true},{once:true})')
  await click('[data-stage=start]')
  await check(playing)
  if (capable) await check(active + '||window.fullscreenFailed')
  const native = await evaluate(active)
  if (windowsDesktop) {
    const details = await evaluate(
      '({enabled:document.fullscreenEnabled, focused:document.hasFocus(), visible:document.visibilityState, failed:!!window.fullscreenFailed})',
    )
    assert.ok(native, 'Windows 桌面浏览器应进入原生全屏 ' + JSON.stringify(details))
  }
  assert(native || !capable || (await evaluate('window.fullscreenFailed')))
  await check(
    'Math.abs(' +
      stage +
      '.offsetWidth-document.documentElement.clientWidth)<=1 && Math.abs(' +
      stage +
      '.offsetHeight-document.documentElement.clientHeight)<=1',
  )
  await key('ArrowRight', 39)
  await check(current + '==="13"')
  await shot('live')
  console.log('✓ 真实点击启动' + (native ? '原生全屏' : '窗口演示') + '，方向键翻页，当前页匹配第 13 期')
  await reduce('reduce')
  await check('!(' + enabled + ') && !' + stage + '.hasAttribute("data-motion")')
  await key('End', 35)
  await check(current + '==="14"')
  assert.equal(await evaluate('getComputedStyle(' + one('.fls-paper') + ').animationName'), 'none')
  await reduce('no-preference')
  await check(enabled + ' && ' + stage + '.hasAttribute("data-motion")')
  await click('[data-stage=motion]')
  await check('!' + stage + '.hasAttribute("data-motion")')
  await reduce('reduce')
  await check('!(' + enabled + ')')
  await reduce('no-preference')
  await check(enabled)
  assert.equal(await evaluate(stage + '.hasAttribute("data-motion")'), false)
  console.log('✓ 系统减少动态效果实时生效，解除后保留用户的关闭选择')
  if (native) await evaluate('document.exitFullscreen()')
  else await key('Escape', 27)
  await check(ended)
  await check(current + '==="14"')
  await click('[data-stage=start]')
  await check(playing + ' && ' + current + '==="12"')
  if (native) await check(active)
  // Synthetic pointer events miss the browser's native gesture arbitration
  // at the nested scroller in the card. Swipe directly over its artwork.
  const preview = one('.fls-paper[data-ready] .fl-preview')
  const card = preview + '.shadowRoot'
  const view = one('.fls-view')
  await phone(812)
  await send('Emulation.setTouchEmulationEnabled', { enabled: true })
  // Font fallback and Windows scrollbars can shift the illustration.
  // Start on the actual whale, expressed in its SVG viewBox coordinates.
  const sky = card + '.querySelector("svg.sky")'
  const { x, y } = await evaluate('new DOMPoint(235,155).matrixTransform(' + sky + '.getScreenCTM()).toJSON()')
  await check(card + '.elementFromPoint(' + x + ',' + y + ')?.closest("svg")===' + sky)
  await touch([
    [x, y],
    [x - 50, y],
    [x - 150, y],
  ])
  await check(current + '==="13"')
  const action = await evaluate('getComputedStyle(' + preview + ').touchAction')
  assert(action.includes('pan-y') && action.includes('pinch-zoom') && !action.includes('pan-x'))
  const summary = card + '.querySelector("summary")'
  const point = await evaluate(
    '(()=>{const r=' + summary + '.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()',
  )
  await touch([point])
  await check('!!' + card + '.querySelector("details[open]")')
  await phone(420)
  await click('[data-stage=fit]')
  await check(view + '.scrollHeight>' + view + '.clientHeight+100')
  await touch([
    [175, 285],
    [175, 225],
    [175, 175],
    [175, 130],
  ])
  await check(view + '.scrollTop>20 && ' + current + '==="13"')
  await send('Emulation.setTouchEmulationEnabled', { enabled: false })
  await send('Emulation.clearDeviceMetricsOverride')
  await check('innerWidth>375')
  console.log('✓ 真实触屏轻扫小鲸翻页，点按展开回信，长卡纵向滚动不翻页并保留双指缩放')
  await click('[data-stage=end]')
  await check(ended)
  assert.equal(await evaluate('getComputedStyle(' + preview + ').touchAction'), 'auto')
  console.log('✓ 浏览器退出和主动退出回到准备页，焦点归还，再次从首页放映')
  // Exercise a policy rejection independently of installed permissions.
  await evaluate(
    stage + '.requestFullscreen=()=>Promise.reject(new DOMException("disabled","NotAllowedError"));void 0',
  )
  await click('[data-stage=start]')
  await check(playing + ' && !document.fullscreenElement')
  await key('PageDown', 34)
  await check(current + '==="13"')
  await key('Escape', 27)
  await check(ended)
  await key('Escape', 27)
  await check('!!' + one('[data-library=presentation]:enabled'))
  assert.deepEqual(await evaluate('window.__H.logs.filter(line=>/ERROR|REJECTION/.test(line))'), [])
  console.log('✓ 原生全屏被拒绝后窗口演示可用，Esc 分层退回作品库')
}
try {
  await withChrome(cdp => withPage(cdp, test), undefined, { windowsDesktop })
} finally {
  server.close()
  server.closeAllConnections()
}
