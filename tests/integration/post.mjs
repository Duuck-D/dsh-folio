import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

// Screenshots come from the same static surfaces used in chat. Only crop to
// their visible DOM bounds. The surrounding DSH UI and article stay untouched.
export async function verifyPost({ check, click, submit, send, evaluate, picture, reader, tab, screenshots }) {
  const dimensions = (width, height, deviceScaleFactor = 1) =>
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false })
  const capture = async (name, expression, audit = false) => {
    if (!screenshots) return
    const bounds = () =>
      evaluate(`(() => {
      const { x, y, width, height } = (${expression}).getBoundingClientRect()
      return { x: Math.floor(x), y: Math.floor(y), width: Math.ceil(width), height: Math.ceil(height), scale: 1 }
    })()`)
    let clip
    for (let attempt = 0; attempt < 12; attempt++) {
      const before = await bounds()
      await wait(250)
      clip = await bounds()
      if (JSON.stringify(before) === JSON.stringify(clip) && attempt > 1) break
    }
    assert(clip.width > 0 && clip.height > 0 && clip.x >= 0 && clip.y >= 0, name + JSON.stringify(clip))
    await picture(name, audit, clip)
  }
  const scheme = value =>
    send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-color-scheme', value }],
    })
  const el = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
  const checkDark = async (selector, snapshot) => {
    const paper = 'getComputedStyle(' + el(selector) + ').backgroundColor'
    const light = JSON.stringify(await evaluate(paper))
    await scheme('dark')
    await check(paper + '!==' + light, selector + ' 切换到深色')
    await snapshot()
    await scheme('light')
    await check(paper + '===' + light, selector + ' 恢复浅色')
  }
  const card = 'folio(".whale-post")'
  const complete =
    'folioAll(".whale-post [data-folio-row]").length===3 && ' +
    'document.querySelectorAll(".vcp-tools [data-action=compare]:enabled").length===2'
  await scheme('light')
  await dimensions(1440, 1150, 2)
  await submit('做一张小鲸邮局的明信片，记下上周寄到三座岛的信。')
  await check('folioAll(".postcard [data-folio-value]").length===3', '上周明信片')
  await check('!!document.querySelector(".vcp-tools [data-action=compare]:enabled")', '上周投递完毕')
  await submit('本周寄给月牙岛 68 封、珊瑚岛 52 封、薄荷岛 36 封。画一张小鲸送信的周报。')
  await check(complete, '本周邮局周报', 20000)
  const readings = 'folioAll(".whale-post [data-folio-value]").map(v=>v.textContent)'
  assert.deepEqual(await evaluate(readings), ['68 封', '52 封', '36 封'])
  const center = () => evaluate(`folioHost(${card}).scrollIntoView({ block:'center', behavior:'instant' })`)
  await center()
  await capture('whale-post', card)
  await evaluate('folio(".whale-post summary").click()')
  await check('folio(".whale-post details[open] p")?.innerText.includes("22 封")', '回信可直接展开')
  await center()
  await capture('post-letter', card, true)
  if (reader) {
    await tab('阅读')
    await check(complete, '阅读中同一张邮局周报')
    assert.deepEqual(await evaluate(readings), ['68 封', '52 封', '36 封'])
    await center()
    await picture('post-reader', true)
    await tab('对话')
    await check(complete, '返回对话')
  }
  await dimensions(390, 930, 2)
  await check(`${card}?.clientWidth < 390 && ${card}.scrollWidth <= ${card}.clientWidth + 1`, '窄屏周报')
  await center()
  await capture('post-mobile', card)
  await dimensions(1480, 1030, 2)
  await center()
  await picture('post-chat', true)
  await click('#dsh-folio-toggle')
  await check(el('.vcp-list-cards') + '?.innerText.includes("2 张")', '已加载两封信')
  await click('.vcp-setting[data-setting=aesthetic]')
  await check(el('.vcp-setting[data-setting=aesthetic]') + '?.ariaChecked==="true"', '美学注入已开启')
  await capture('panel', el('.vcp-settings'))
  await checkDark('.vcp-settings', () => capture('panel-dark', el('.vcp-settings')))
  await dimensions(1480, 1030)
  await click('.vcp-list-cards')
  await check('document.querySelectorAll(".fd-item").length===2', '侧栏中的两周')
  await click('.fd-star')
  await check(el('.fd-star') + '?.ariaPressed==="true"', '已收藏周报')
  await center()
  if (screenshots) await wait(350)
  await picture('directory')
  await capture('post-list', el('.vcp-directory'), true)
  await checkDark('.vcp-directory', () => picture('post-dark', true))
  await evaluate('document.querySelectorAll("[data-dir=compare]")[1].click()')
  await check(el('.fd-reason') + '?.textContent.includes("3 / 3")', '相同口径的三座岛')
  await picture('post-match')
  await click('[data-dir=compare]')
  const report = el('.fc-report') + '?.shadowRoot'
  await check(report + '?.querySelectorAll("[data-diff-row]").length===3', '投递量对比')
  assert.deepEqual(
    await evaluate(`Array.from(${report}.querySelectorAll('.delta'), el=>el.firstChild.textContent)`),
    ['+22 封', '+12 封', '+4 封'],
  )
  await capture('comparison', el('.vcp-comparison'))
  await checkDark('.vcp-comparison', () => capture('comparison-dark', el('.vcp-comparison')))
  await evaluate(report + '.querySelector("[data-diff-row]").click()')
  await check(
    'document.querySelectorAll(".fc-card").length===2 && ' +
      'document.querySelector(".fc-message")?.innerText.includes("月牙岛")',
    '两封信中的月牙岛',
  )
  await picture('comparison-originals')
  await click('[data-compare-action=source-b]')
  await check(`!!folioHost(${card}).closest('[data-folio-origin]')`, '周报回溯')
  await picture('directory-source')
  await click('.vcp-return button')
  await check(el('.vcp-comparison') + '?.dataset.view==="originals"', '回到原卡联动')
  await click('[data-compare-action=close]')
  assert.deepEqual(await evaluate('window.failures'), [])
  console.log('✓ 小鲸邮局示例、折叠、窄屏、深浅色、收藏、匹配、差异与原文回溯', reader ? '对话及阅读' : '对话')
}
