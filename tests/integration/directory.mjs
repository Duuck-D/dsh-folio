import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

// Run against real registered DSH tabs using the same two independent assistant
// messages and pointer hit-testing as the comparison integration suite.
export async function verifyDirectory(
  name,
  { check, press, picture, evaluate, send, buttons, complete, panel, diff, reader, sidebar, changeView },
) {
  const element = sel => 'document.querySelector(' + JSON.stringify(sel) + ')'
  const all = sel => '[...document.querySelectorAll(' + JSON.stringify(sel) + ')]'
  await check(complete, name + ' 两条独立回复均就绪')
  await press(element('#dsh-folio-toggle'))
  const open = element('[data-action=directory]')
  await check(open + '?.innerText.includes("2 张")', name + ' 会话数量')
  await press(open)
  const items = all('.fd-item')
  await check(
    items +
      '.length===2&&document.querySelector("[data-sidebar-right-tab] .vcp-directory")&&!document.querySelector(".vcp-directory-sheet")',
    name + ' 原生侧栏目录',
  )
  await picture('directory', true)
  assert.deepEqual(await evaluate(items + '.map(x=>x.ariaLabel)'), ['本周交付', '上周交付'])
  if (changeView) {
    const star = all('.fd-star') + '[1]'
    await press(star)
    await check(star + '?.ariaPressed==="true"', name + ' 收藏上周交付')
    for (const view of ['对话', '阅读']) {
      await changeView(view)
      await check(complete, view + ' 两张卡片重新就绪')
      await check(
        star + '?.ariaPressed==="true" && ' + items + '[1]?.ariaLabel==="上周交付"',
        view + ' 保留正确的收藏',
      )
    }
  }
  await press(all('[data-dir=compare]') + '[1]')
  await check(element('.fd-reason') + '?.textContent.includes("3 / 3")', name + ' 推荐理由')
  await check(element('.vcp-compare-hint') + '?.offsetWidth===0', name + ' 目录显示时不遮挡原消息')
  await picture('directory-match', true)
  await press(element('[data-dir=compare]'))
  await check(
    panel + ' && ' + diff + '?.querySelector("h2")?.textContent.endsWith("周三交付量减半")',
    name + ' 目录对比',
  )
  await press(diff + '.querySelector("[data-diff-row]")')
  await press(element('[data-compare-action=source-a]'))
  await check(
    '!' + panel + ' && folioHost(folio("h2")).closest(".vcp-row").hasAttribute("data-folio-origin")',
    name + ' 定位原文',
  )
  await picture('directory-source', true)
  await press(element('[data-dir=source]'))
  await check(
    '!' + panel + ' && folioHost(folioAll("h2")[1]).closest(".vcp-row").hasAttribute("data-folio-origin")',
    name + ' 继续查看另一张原文',
  )
  await press(element('.vcp-return button'))
  await check(
    panel + '?.dataset.view==="originals" && document.querySelector(".fc-message")?.innerText.includes("周一")',
    name + ' 返回原卡高亮',
  )
  await press(element('[data-compare-action=close]'))
  await check('!' + panel + ' && ' + items + '.length===2', name + ' 结束对比')
  const labelled = label =>
    '[...document.querySelectorAll("button")].find(b=>(b.ariaLabel||b.title)===' +
    JSON.stringify(label) +
    '&&b.offsetWidth)'
  const guide = label =>
    '[...document.querySelectorAll("[data-sidebar-right-tab] button")].find(b=>b.textContent.trim().startsWith(' +
    JSON.stringify(label) +
    ')&&b.offsetWidth)'
  await press(labelled('新标签页'))
  await check('!!' + guide('会话卡片'), name + ' 新标签页中的画页入口')
  await check(
    guide('会话卡片') +
      '?.querySelector("img")?.naturalWidth>0 && ' +
      guide('会话卡片') +
      '.querySelector("img").src===document.querySelector("#dsh-folio-toggle img").src',
    name + ' 新标签页与输入框共用画页图标',
  )
  await picture('directory-guide', true)
  await press(guide(sidebar ? '文件' : '工作区文件'))
  await wait(550)
  // DSH can retain other sessions' tabs inside hidden inert sections.
  const tabs = all('[data-dockkit-tab]') + '.filter(t=>t.offsetWidth&&!t.closest("[inert]"))'
  await check(tabs + '.some(t=>t.ariaSelected==="true"&&t.innerText.includes("文件"))', name + ' 工作区文件')
  await picture('directory-files', true)
  await press(buttons + '[0]')
  await press(element('.vcp-find'))
  await check(element('.fd-reason') + '?.textContent.includes("3 / 3")', name + ' 复用原生标签')
  assert.equal(await evaluate(tabs + '.filter(b=>b.innerText.includes("会话卡片")).length'), 1)
  assert.equal(await evaluate(tabs + '.filter(b=>b.innerText.includes("文件")).length'), 1)
  await picture('directory-tabs', true)
  await press(element('.fd-base button'))
  await press(labelled('全屏'))
  await wait(400)
  await press(element('[data-dir=source]'))
  await check(element('.vcp-return') + '?.innerText.includes("返回目录")', name + ' 全屏时露出原文')
  await press(element('.vcp-return button'))
  await wait(450)
  const fullscreen = element('[data-sidebar-right-panel=fullscreen] .vcp-directory')
  await check(
    fullscreen + '?.getBoundingClientRect().left===0 && !document.querySelector(".vcp-return")',
    name + ' 回到全屏目录',
  )
  await picture('directory-expanded', true)
  if (sidebar) {
    await press(labelled('分栏'))
    await press(guide('文件'))
    await check(
      all('[data-dockkit-pane]') +
        '.filter(p=>p.offsetWidth).length===2 && ' +
        tabs +
        '.some(t=>t.innerText.includes("文件")&&t.ariaSelected==="true")&&' +
        items +
        '.filter(t=>t.offsetWidth).length===2',
      name + ' 文件与目录同时显示',
    )
    await picture('directory-split', true)
    await press(element('[data-dir=source]'))
    await check(element('.vcp-return') + '?.innerText.includes("返回目录")', name + ' 分栏时露出原文')
    await press(element('.vcp-return button'))
    await check(fullscreen + '?.getBoundingClientRect().left===0', name + ' 恢复分栏')
  }
  if (!reader) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 810,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await check(fullscreen + '?.getBoundingClientRect().width<=390', name + ' 窄屏目录')
    await picture('directory-mobile', true)
    await press(element('[data-dir=source]'))
    await check(element('.vcp-return') + '?.innerText.includes("返回目录")', name + ' 窄屏原文')
    await wait(500)
    await press(element('.vcp-return button'))
    await check(
      fullscreen + '?.getBoundingClientRect().left===0 && !document.querySelector(".vcp-return")',
      name + ' 窄屏恢复目录',
    )
    await send('Emulation.clearDeviceMetricsOverride')
    await wait(450)
  }
  await press(labelled('收起右侧边栏'))
  await wait(420)
  await press(element('#dsh-folio-toggle'))
  await press(open)
  await check(
    element('.vcp-directory') + '?.getBoundingClientRect().right<=innerWidth',
    name + ' 收起后重新展开',
  )
  await press(element('[data-dir=compare]'))
  await check('!!' + element('.fd-base'), name + ' 选好基准')
  await press(labelled('收起右侧边栏'))
  await wait(420)
  await press(
    '[...document.querySelectorAll("button,a,[role=button],span")].find(x=>x.innerText?.trim().startsWith("新会话")&&x.offsetWidth)',
  )
  await check(
    '!document.querySelector(".vcp-compare-hint")&&!document.querySelector(".vcp-row")',
    name + ' 换会话清空选择',
  )
  await press(element('#dsh-folio-toggle'))
  await check(open + '?.innerText.includes("0 张")', name + ' 新会话目录没有旧卡')
  await press(open)
  await check(
    all('.fd-empty') + '.some(el=>el.offsetWidth)&&!' + all('.fd-item') + '.some(el=>el.offsetWidth)',
    name + ' 空目录',
  )
  await press(labelled('新标签页'))
  await press(guide('会话卡片'))
  await check(
    all('[data-sidebar-right-tab] .fd-empty') +
      '.some(el=>el.offsetWidth) && ' +
      tabs +
      '.filter(b=>b.innerText.includes("会话卡片")).length===1',
    name + ' 引导页进入已有目录',
  )
  console.log('✓', name, '侧栏与文件标签共存，跨消息推荐、回溯、恢复全屏、换会话和引导页复用')
}
