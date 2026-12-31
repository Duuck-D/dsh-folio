import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

const one = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
const reuse = key => one('[data-reuse="' + key + '"]')
const edit = key => one('[data-revision="' + key + '"]')
const library = key => one('[data-library="' + key + '"]')
const stage = key => one('[data-stage="' + key + '"]')
const menu = one('.vcp-shell [data-action=reuse]:enabled')
const origin = 'folio(".whale-post")'
const preview = one('.fl-preview') + '?.shadowRoot'
const item = selector => preview + '?.querySelector(' + JSON.stringify(selector) + ')'
const clean = '!' + item('[data-revision-focus],[data-folio-region],iframe,script,input,[data-folio-reply]')
const mainTitle = item('h2 span') + '?.textContent.trim()'
const total = item('.delivered strong') + '?.textContent'
const originalTitle = '小鲸邮局'
const revised = '月光下的小鲸邮局'
const idea = '加上月光，保留邮局名称。'
const ready = origin + '?.querySelectorAll("[data-folio-value]").length===3 && !!' + menu
const screen = key => '!!' + one('dialog.vcp-collection[open][data-page="' + key + '"]')

async function field({ send, evaluate, check }, node, value) {
  await check('!!' + node + ' && !' + node + '.disabled', '编辑字段可用')
  await evaluate(node + '.focus()')
  await evaluate(node + '.select()')
  await send('Input.insertText', { text: value })
  assert.equal(await evaluate(node + '.value'), value)
}

async function submitWhale({ submit, reader, tab, check, evaluate }) {
  await submit('做一张小鲸邮局第 12 期周报。')
  if (reader) await tab('阅读')
  await check(ready, '完整原卡', 20000)
  assert.equal(await evaluate('!!folioHost(' + origin + ').closest("[data-reader-body]")'), reader)
  return evaluate(origin + '.outerHTML')
}

async function archive({ press, check }) {
  await press(menu)
  await press(reuse('collect'))
  await check(screen('collect') + ' && ' + total + '==="156"', '原卡收录预览')
  await press(library('save'))
  await check(screen('gallery') + ' && ' + library('count') + '?.textContent==="1"', '主动收录原卡')
}

async function key(send, key, code) {
  for (const type of ['keyDown', 'keyUp'])
    await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code })
}

export async function verifyCreation(harness) {
  const { check, evaluate, press, revisions, picture, blocksOnly, reader } = harness
  const before = await submitWhale(harness)
  await archive(harness)
  await press(library('close'))
  await press(menu)
  await press(reuse('revise'))
  await check(screen('revise') + ' && !!' + item('h2[data-revision-focus]'), '打开局部创作并框选标题')
  await field(harness, edit('idea'), idea)
  assert.deepEqual(await revisions(), [])
  await picture('creation-selection', true)
  await press(edit('ask'))
  await check('!!' + edit('proposal') + ' || !!' + one('.rv-editor [role=alert]'), '收到局部建议', 16000)
  assert.equal((await evaluate(one('.rv-editor [role=alert]') + '?.innerText')) || '', '')
  await check(
    mainTitle + '==="' + revised + '" && ' + total + '==="156" && ' + clean,
    '建议修改标题，图表与合计不变',
  )
  assert.deepEqual(await revisions(), [
    {
      input: { region: { kind: 'title', text: originalTitle }, idea },
      count: 1,
      blocks: 1,
      role: 'user',
      tools: 0,
    },
  ])
  await picture('creation-proposal', true)
  if (!reader) await checkMobile(harness)
  await press(edit('before'))
  await check(mainTitle + '==="' + originalTitle + '" && ' + edit('save') + '.disabled', '切换原卡不可误存')
  await press(edit('after'))
  await press(edit('keep'))
  await check('!!' + item('[data-folio-region]') + ' && !' + edit('proposal'), '仅暂存修改')
  await press(item('[data-folio-bars] [data-folio-value]'))
  await check(edit('region') + '?.selectedOptions[0]?.dataset.kind==="chart"', '从实际绘制的图表点选')
  await field(harness, edit('idea'), '换成海湾青渐变。')
  await press(edit('ask'))
  await check('!!' + edit('proposal') + ' && ' + clean, '本期配色建议')
  assert.equal(await evaluate(mainTitle), revised)
  assert.equal(await evaluate(total), '156')
  assert.match(
    await evaluate('getComputedStyle(' + item('[data-folio-fill]') + ').backgroundImage'),
    /13, 142, 137/,
  )
  await field(harness, edit('name'), '小鲸邮局 · 月光版')
  await picture('creation-chart', true)
  await press(edit('save'))
  await check(screen('view') + ' && ' + mainTitle + '==="' + revised + '" && ' + clean, '核对已保存的新版')
  await press(library('back'))
  await check(library('count') + '?.textContent==="2"', '两张独立作品')
  console.log(
    '✓',
    blocksOnly ? '独立分块' : reader ? '阅读视图' : 'DSH 对话',
    '只在明确请求后取得标题与图表建议，无历史消息、读数或工具，保留标题后继续改图并另存',
  )
  await present(harness, revised)
  assert.deepEqual(await revisions(), [
    {
      input: { region: { kind: 'title', text: originalTitle }, idea },
      count: 1,
      blocks: 1,
      role: 'user',
      tools: 0,
    },
    {
      input: { region: { kind: 'chart', chart: 'bars' }, idea: '换成海湾青渐变。' },
      count: 1,
      blocks: 1,
      role: 'user',
      tools: 0,
    },
  ])
  if (!reader) await stopAndRetry(harness)
  assert.equal(await evaluate(origin + '.outerHTML'), before)
}

async function checkMobile({ send, check, picture, evaluate }) {
  await send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: 'dark' },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  })
  try {
    for (const [width, height] of [
      [320, 640],
      [375, 812],
      [640, 320],
      [790, 605],
      [810, 640],
    ]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
      await check('innerWidth===' + width + ' && !!' + edit('proposal'), '窄屏选区与提案')
      await wait(120)
      const checkLayout = () => {
        const classes = ['.vcp-collection', '.fl-body', '.rv-editor', '.rv-paper', '.rv-main', '.rv-side']
        return classes
          .map(s => document.querySelector(s))
          .filter(e => e.scrollWidth > e.clientWidth + 1)
          .map(e => [e.className, e.clientWidth, e.scrollWidth])
      }
      const overflow = await evaluate('(' + checkLayout.toString() + ')()')
      assert.deepEqual(overflow, [], '窄屏不应横向溢出 ' + width + ' ' + JSON.stringify(overflow))
      if (width === 375) await picture('creation-mobile', true)
    }
  } finally {
    await send('Emulation.clearDeviceMetricsOverride')
    await send('Emulation.setEmulatedMedia', { features: [] })
  }
  await check(mainTitle + '==="' + revised + '" && !!' + edit('proposal'), '恢复窗口后提案不丢失')
  console.log('✓ 320、375、640 横屏、790、810 像素，暗色与减少动态效果下提案可见')
}

async function stopAndRetry(harness) {
  const { press, check, evaluate, revisions, picture } = harness
  await press(menu)
  await press(reuse('revise'))
  await check(screen('revise') + ' && !!' + item('.sky[data-folio-region]'), '可选插画')
  await press(item('svg.sky'))
  await check(edit('region') + '?.selectedOptions[0]?.dataset.kind==="illustration"', '实际点中插画')
  await field(harness, edit('idea'), '等待我停止')
  await press(edit('ask'))
  const end = Date.now() + 4000
  while ((await revisions()).length < 3 && Date.now() < end) await wait(30)
  const latest = (await revisions())[2]
  assert.equal(latest.input.region.kind, 'illustration')
  assert.deepEqual(Object.keys(latest.input.region).sort(), ['colors', 'kind'])
  assert.equal(latest.input.region.colors.length, 12)
  await press(edit('stop'))
  const stopped = Date.now() + 3500
  while ((await revisions()).length < 4 && Date.now() < stopped) await wait(40)
  assert.deepEqual((await revisions())[3], { cancelled: true })
  await check(
    '!!' + edit('ask') + ' && !' + edit('proposal') + ' && ' + edit('save') + '.disabled',
    '已停止请求且未应用',
  )
  await field(harness, edit('idea'), '暖色夕阳')
  await press(edit('ask'))
  await check('!!' + edit('proposal') + ' && !!' + item('svg.sky [fill="#E47758"]'), '重新生成插画提案')
  await picture('creation-illustration', true)
  assert.equal(await evaluate(mainTitle), originalTitle)
  assert.equal(await evaluate(total), '156')
  assert.equal((await revisions()).length, 5)
  await press(edit('discard'))
  await press(library('close'))
  await check('!' + one('dialog.vcp-collection[open]'), '未保存的创作已关闭')
  console.log('✓ 鼠标点中插画，预览只更换色板，停止传至本地模型，再次请求后放弃')
}

async function present({ check, evaluate, press, picture, send }, second) {
  const first = one('.fl-grid .fl-tile:nth-child(1) [data-library=pick]')
  const next = one('.fl-grid .fl-tile:nth-child(2) [data-library=pick]')
  await press(first)
  await press(next)
  await press(library('presentation'))
  const page = label =>
    '!!' + one('.fls-paper[data-ready]') + ' && ' + mainTitle + '==="' + label + '" && ' + total + '==="156"'
  await check(page(second), '第一张为新版本')
  await press(one('.fls-plan li:nth-child(2) [data-stage=up]'))
  await check(one('.fls-plan li:first-child') + '.innerText.includes("小鲸邮局")', '上移原卡')
  await picture('creation-order', true)
  await press(stage('start'))
  await check('!!' + one('.fl-stage[data-playing]') + ' && ' + page(originalTitle), '从第一张原卡开始演示')
  await key(send, 'ArrowRight', 39)
  await check(page(second), '键盘前往第二张')
  await picture('creation-stage', true)
  await key(send, 'Home', 36)
  await check(page(originalTitle), 'Home 回到原卡')
  await press(stage('end'))
  await check('!document.fullscreenElement && !!' + stage('start'), '退出全屏')
  await press(library('back'))
  await check(
    screen('gallery') + ' && document.querySelectorAll(".fl-pick[aria-pressed=true]").length===2',
    '顺序与选择保留',
  )
  await press(library('close'))
  await check('!' + one('dialog.vcp-collection[open]'), '关闭作品库')
  console.log('✓ 两张作品重排、放映、键盘翻页和回到首页，退出放映后选择保留')
}
