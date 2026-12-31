import assert from 'node:assert/strict'
import { checkBrowserStorage, inspectWorks, libraryContext } from './vault.mjs'

const one = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
const lib = name => one('[data-library="' + name + '"]')
const edit = name => one('[data-revision="' + name + '"]')
const tool = name => one('[data-workspace="' + name + '"]')
const ready = 'folio(".whale-post")?.querySelectorAll("[data-folio-value]").length===3'
const canvas = one('.fw-page .fl-preview') + '?.shadowRoot'
const title = canvas + '?.querySelector("h2")?.textContent.trim()'

export async function verifyWorkspace(harness) {
  const {
    check,
    submit,
    reader,
    tab,
    evaluate,
    press,
    send,
    revisions,
    picture,
  } = harness
  await submit('小鲸邮局第 12 期周报。')
  if (reader) await tab('阅读')
  await check(ready, '周报读数', 20000)
  await press(one('.vcp-shell [data-action=reuse]:enabled'))
  await press(one('[data-reuse=collect]'))
  await press(one('[data-library=save]:enabled'))
  await check(lib('count') + '?.textContent==="1"', '存入单份作品')
  await press(lib('close'))
  const context = await libraryContext(evaluate)
  const records = () => inspectWorks({ evaluate, context })
  const baseline = await records()
  assert.equal(baseline.length, 1)
  const open = async () => {
    await press(one('#dsh-folio-toggle'))
    await press(one('[data-action=workspace]'))
    await check(title + '==="在潮水转向以前"', '画页工作室')
  }
  await open()
  await press(tool('layout'))
  await picture('workspace', true)
  await press(tool('work'))
  await check(title + '?.includes("小鲸邮局") && !!' + edit('text'), '选择既有作品')
  await evaluate(edit('text') + '.focus();' + edit('text') + '.select()')
  await send('Input.insertText', { text: '小鲸邮局的早班船' })
  await press(edit('try'))
  await check(title + '?.includes("早班船")', '标题预览')
  await press(edit('keep'))
  await check('Object.keys(sessionStorage).some(k=>k.startsWith("dsh.dsh-folio.draft."))', '自动暂存')
  await checkBrowserStorage(evaluate)
  await send('Page.reload', { ignoreCache: true })
  await check(
    '!!' + one('#dsh-folio-toggle.vcp-open') + ' && !!' + one('[data-composer-input]'),
    '刷新后重新载入',
    20000,
  )
  if (reader) await tab('阅读')
  await check(ready, '刷新后原卡不变', 18000)
  await open()
  await press(tool('work'))
  await press(one('[data-draft=resume]'))
  await check(title + '?.includes("早班船")', '此标签页恢复刚才的草稿')
  await press(edit('save'))
  await check(
    'document.querySelectorAll("[data-workspace=work]").length===2 && !Object.keys(sessionStorage).some(k=>k.startsWith("dsh.dsh-folio.draft."))',
    '历史列表含两份设计，清除草稿',
  )
  await press(lib('back'))
  await press(lib('view'))
  await press(lib('history'))
  await check('document.querySelectorAll(".fw-pair .fl-preview").length===2', '版本对照')
  await picture('workspace-history', true)
  await press(tool('restore'))
  await check('!!' + one('dialog[data-page=view]') + ' && !!' + lib('history'), '恢复为副本')
  const rows = await records()
  assert.equal(rows.length, 3)
  assert.deepEqual(
    rows.find(([entry]) => entry.work.id === baseline[0][0].work.id),
    baseline[0],
  )
  assert.equal(rows.filter(([entry]) => entry.work.series).length, 1)
  assert.deepEqual(await revisions(), [])
  await press(lib('back'))
  await press(lib('backup'))
  await check('!!' + one('[data-backup=download]:enabled'), '备份入口')
  await checkBrowserStorage(evaluate)
  await check('!document.querySelector(".fl-toast")', '保存提示收起')
  await picture('backup', true)
  await press(lib('back'))
  await press('document.querySelectorAll("[data-library=pick]")[0]')
  await press('document.querySelectorAll("[data-library=pick]")[1]')
  await press(lib('album'))
  await check('!!' + one('[data-album=preview]') + '?.src', '成册预览')
  await picture('album', true)
  console.log('✓ 工作室打开、刷新、恢复、版本对照、备份与成册。保留原作品索引和正文，无模型请求。')
}
