import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

const one = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
const all = selector => '[...document.querySelectorAll(' + JSON.stringify(selector) + ')]'
const menu = one('.vcp-shell [data-action=reuse]:enabled')
const editor = one('dialog.vcp-reuse[open]')
const action = name => one('[data-reuse="' + name + '"]')
const preview = one('.fr-preview') + '?.shadowRoot'
const values = scope => 'Array.from(' + scope + '.querySelectorAll("[data-folio-value]"),v=>v.textContent)'
const message = 'folio(".whale-post")'
const ready = message + '?.querySelectorAll("[data-folio-value]").length===3 && !!' + menu
const issue = n => '.fd-item[data-issue="' + n + '"]'

async function begin({ check, press }) {
  await press(menu)
  await press(action('next'))
  await check(editor + ' && ' + all('.fr-fields input[data-row]') + '.length===3', '做下一期的三条读数')
}

async function type({ evaluate, send }, field, text) {
  await evaluate(field + '.focus()')
  await evaluate(field + '.select()')
  await send('Input.insertText', { text })
  assert.equal(await evaluate(field + '.value'), text)
}

// Exercise the actual DSH composer, including a draft attachment created by
// its own file input. No input is submitted after the first fixture prompt.
async function quote(harness) {
  const { fillComposer, check, evaluate, press, picture } = harness
  const draft = '保留已有的草稿和附图。'
  const note = '保留夜景和小鲸，按本周数据重写回信。'
  const input = one('[data-composer-input]')
  const attached = one('[data-composer-card] img[alt="小鲸.png"]')
  await fillComposer(draft)
  await check('!!' + one('[data-composer-card] input[type=file]:enabled'), '可添加草稿附件')
  await evaluate(`(async()=>{
    const file=document.querySelector('[data-composer-card] input[type=file]')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=64
    // A local postcard makes the preserved image distinguishable from a blank placeholder.
    const ink=canvas.getContext('2d')
    ink.fillStyle='#304682'
    ink.fillRect(0,0,64,64)
    ink.fillStyle='#ffe5a1'
    ink.fillRect(10,17,44,30)
    ink.strokeStyle='#ed7961'
    ink.lineWidth=3
    ink.beginPath()
    ink.moveTo(10,17)
    ink.lineTo(32,34)
    ink.lineTo(54,17)
    ink.stroke()
    const png=await new Promise(resolve=>canvas.toBlob(resolve))
    const dt=new DataTransfer()
    dt.items.add(new File([png],'小鲸.png',{type:'image/png'}))
    file.files=dt.files
    file.dispatchEvent(new Event('change',{bubbles:true}))
  })()`)
  await check(attached + '?.naturalWidth===64', '草稿图片已就绪')
  const attachment = await evaluate(attached + '.src')
  await press(menu)
  await press(action('quote'))
  await check('!!' + one('[data-quote=preview]'), '引用预览可见')
  await type(harness, one('[data-quote=note]'), note)
  const text = await evaluate(one('[data-quote=preview]') + '.value')
  assert(text.includes(note) && text.includes('月牙岛') && text.includes('68'))
  assert.equal(await evaluate(input + '.innerText.trim()'), draft)
  await picture('reuse-quote', true)
  await press(one('[data-quote=insert]'))
  await check(
    '!' + editor + ' && ' + input + '.innerText.includes(' + JSON.stringify(note) + ')',
    '仅追加到草稿',
  )
  // The old quick-reply path schedules a Send click. Leave time for an
  // accidental scheduled submit to show up in both the UI and fixture log.
  await wait(900)
  const normalize = value => value.trim().replace(/\s+/g, ' ')
  const current = await evaluate(input + '.innerText')
  assert.equal(normalize(current), normalize(draft + '\n' + text))
  assert.equal(await evaluate(attached + '?.src'), attachment)
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 1)
  await picture('reuse-draft', true)
  console.log('✓ 引用预览与实际追加内容一致，文字和图片附件保留，等待后仍未发送')
}

// Cross the actual host session boundary. The template should follow the
// signed-in browser identity, while the saved issues stay in the old chat.
export async function saveTemplate(harness) {
  const { check, press, evaluate, picture, send } = harness
  const control = key => one('[data-template="' + key + '"]')
  await press(menu)
  await press(action('template'))
  await check('!!' + control('name') + ' && !!' + one('.fm-inspect pre'), '检查即将保存的版式')
  const layout = await evaluate(one('.fm-inspect pre') + '.textContent')
  assert.doesNotMatch(layout, /小鲸邮局|月牙岛|投递量|data-previous|data-folio-issue|data-value="\d/)
  assert.match(layout, /data-folio-bind="highlights"/)
  assert.match(layout, /<svg\b/)
  await type(harness, control('name'), '海岛周报')
  await type(harness, control('category'), '周报')
  await picture('reuse-template', true)
  await press(control('save'))
  await check('!!' + control('done'), '模板保存完成')
  // On a short desktop the save confirmation can push Done below the sidebar fold.
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 750,
    deviceScaleFactor: 1,
    mobile: false,
  })
  try {
    await press(control('done'))
    await check('!' + editor, '已保存到我的模板')
  } finally {
    await send('Emulation.clearDeviceMetricsOverride')
  }
}

async function templateSession(harness) {
  const { check, press, evaluate } = harness
  const control = key => one('[data-template="' + key + '"]')
  const newChat =
    all('button,a,[role=button],span') + '.find(x=>x.innerText?.trim().startsWith("新会话")&&x.offsetWidth)'
  const open = async () => {
    await press(one('#dsh-folio-toggle'))
    await check(one('[data-action=directory]') + '?.innerText.includes("0 张")', '新会话不继承系列')
    await press(one('.vcp-browse'))
    await press(one('.aes-templates'))
    await check(control('item') + '?.innerText.includes("海岛周报")', '新会话中的模板')
  }
  await saveTemplate(harness)
  await press(newChat)
  await check('!' + one('.vcp-row') + ' && !!' + one('#dsh-folio-toggle'), '切到新会话')
  await open()
  const sample = control('preview') + '?.shadowRoot?.querySelector("#vcp-root")'
  await check(sample + '?.querySelectorAll("[data-folio-value]").length===3', '空白模板预览')
  assert.doesNotMatch(await evaluate(sample + '.textContent'), /小鲸邮局|月牙岛|投递量/)
  assert.deepEqual(await evaluate(values(sample)), ['—', '—', '—'])
  await press(control('apply'))
  await check(all('.fr-fields [data-row]') + '.length===3', '套用为全新草稿')
  assert.deepEqual(await evaluate(all('.fr-fields [data-row]') + '.map(x=>x.value)'), ['', '', ''])
  await type(harness, one('.fr-fields input[aria-label="指标"]'), '送达量')
  await type(harness, one('.fr-fields input[aria-label="单位"]'), '件')
  await type(harness, one('.fr-fields [data-label="0"]'), '银沙湾')
  await type(harness, one('.fr-fields [data-row="0"]'), '71.5')
  await type(harness, one('.fr-fields [data-row="1"]'), '12')
  await check(
    preview +
      '?.querySelector("[data-folio-bind=sum]")?.textContent==="83.5" && ' +
      preview +
      '?.querySelector("[data-folio-bind=highlights]")?.textContent.includes("银沙湾最多")',
    '跨会话套用后封面和结论联动',
  )
  await press(action('close'))
  await check('!' + editor, '放弃套用草稿')
  await open()
  await press(control('delete'))
  await press(control('confirm'))
  await check('!' + control('item') + ' && !' + control('preview'), '确认删除模板')
  await press(action('close'))
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 0)
  console.log('✓ 新会话不继承期次，风格库模板不带原文和读数，套用后封面与回信联动，删除后空库')
}

export async function verifyReuse(harness) {
  const { check, press, submit, send, evaluate, picture, reader, blocksOnly, tab } = harness
  const name = blocksOnly ? '独立阅读分块' : reader ? '阅读与对话' : 'DSH 对话'
  await submit('做一张小鲸邮局第 12 期周报。')
  if (reader) await tab('阅读')
  await check(ready, name + ' 已完成卡片', 20000)
  assert.equal(await evaluate('!!folioHost(' + message + ').closest("[data-reader-body]")'), reader)
  assert.deepEqual(await evaluate(values(message)), ['68 封', '52 封', '36 封'])
  await press(message + '.querySelector("summary")')
  await check(message + '.querySelector("details[open] p")?.innerText.includes("月牙岛")', '展开原卡回信')
  const opened = performance.now()
  await begin(harness)
  // Exercise the actual focus order and selection. No test-side .focus() or
  // .select() between the three readings, as in a keyboard-only edit.
  for (const [i, value] of ['72', '44', '40'].entries()) {
    if (i) {
      for (const type of ['keyDown', 'keyUp'])
        await send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
    }
    const current = one('.fr-fields [data-row="' + i + '"]')
    await check('document.activeElement===' + current, '键盘切换本期读数 ' + i)
    await send('Input.insertText', { text: value })
    assert.equal(await evaluate(current + '.value'), value)
  }
  const pending = selector => preview + '?.querySelector(' + JSON.stringify(selector) + ')?.textContent'
  await check(
    pending('.night p') + '?.includes("持平") && ' + pending('details p') + '?.includes("珊瑚岛变化最大")',
    name + ' 同总量下的分布变化',
  )
  await press(action('diff'))
  await check(one('.fr-diff') + '?.innerText.includes("珊瑚岛")', '改数后的差异')
  await picture('reuse-diff', true)
  await press(action('preview'))
  await press(preview + '.querySelector("summary")')
  await check(pending('details[open] p') + '?.includes("珊瑚岛变化最大")', '展开草稿回信')
  await type(harness, one('.fr-fields [data-row="2"]'), '80')
  await check(
    pending('.delivered strong') + '==="196" && ' + pending('details[open] p') + '?.includes("多 44 封")',
    '草稿 B 的封面和回信',
  )
  await picture('reuse-preview', true)
  await press(action('save'))
  await check('!!' + action('continue'), name + ' 保存第 13 期')
  console.log(
    '✓ 三项键盘输入、差异核对、展开回信、改数并另存，自动操作耗时 ' +
      ((performance.now() - opened) / 1000).toFixed(2) +
      ' 秒',
  )
  await picture('reuse-saved', true)
  await press(action('continue'))
  await check(one('.fr-fields [data-row="2"]') + '?.value==="80"', '承接第 13 期')
  await type(harness, one('.fr-fields [data-row="1"]'), '90')
  await check(
    pending('.delivered strong') + '==="242" && ' + pending('.night p') + '?.includes("多 46 封")',
    '第 14 期以第 13 期为基准',
  )
  await press(action('save'))
  await check('!!' + action('continue'), name + ' 保存第 14 期')
  await picture('continuity', true)
  await press(action('close'))
  await check('!' + editor, '完成编辑')
  assert.equal(await evaluate(message + '.querySelector(".delivered strong").textContent'), '156')
  assert.equal(await evaluate('!!' + message + '.querySelector("details[open]")'), true)
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 1)
  if (reader && !blocksOnly) await tab('对话')
  await check(ready, name + ' 会话保留原卡')
  const editions = all('[data-sidebar-right-tab] .fd-item[data-saved]') + '.filter(b=>b.offsetWidth)'
  async function directory() {
    if (!(await evaluate(editions + '.length'))) {
      await press(one('#dsh-folio-toggle'))
      await press(one('[data-action=directory]'))
    }
    await check(
      editions + '.length===2 && !!' + one(issue(12)) + ' && !!' + one(issue(13)) + ' && !!' + one(issue(14)),
      name + ' 侧栏中的三期',
    )
    for (const [number, total] of [
      [13, 196],
      [14, 242],
    ]) {
      const summary = await evaluate(one(issue(number) + ' .fd-summary') + '.textContent')
      assert(summary.includes(total + ' 封'), name + ' 第 ' + number + ' 期摘要应显示 ' + total + ' 封')
    }
    assert.deepEqual(await evaluate(values(message)), ['68 封', '52 封', '36 封'])
  }
  await directory()
  await picture('reuse-series', true)
  await press(one(issue(14) + ' [data-dir=previous]'))
  const report = one('.fc-report') + '?.shadowRoot'
  await check(report + '?.querySelectorAll("[data-diff-row]").length===3', '上期对比')
  const entries = await evaluate(
    'Array.from(' + report + '.querySelectorAll("[data-diff-row]"),r=>r.textContent)',
  )
  assert.match(entries[1], /珊瑚岛.*\+46 封/s)
  await press(report + '.querySelectorAll("[data-diff-row]")[1]')
  const linked =
    all('.fc-card') + '.map(h=>h.shadowRoot.querySelector("[data-folio-highlight=row]")?.textContent)'
  assert.deepEqual(await evaluate(linked), ['珊瑚岛44 封', '珊瑚岛90 封'])
  await press(one('[data-compare-action=source-b]'))
  await check('!!folioHost(' + message + ').closest("[data-folio-origin]")', '快照回溯至第 12 期原文')
  await press(one('.vcp-return button'))
  await press(one('[data-compare-action=close]'))
  assert.deepEqual(await evaluate('window.failures'), [])
  await send('Page.reload', { ignoreCache: true })
  await check(
    '!!' + one('#dsh-folio-toggle') + ' && !!document.querySelector("[data-composer-input]")',
    '刷新后加载',
    16000,
  )
  if (reader) await tab('阅读')
  await check(ready, name + ' 刷新后恢复历史', 16000)
  await directory()
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 1)
  await press(one(issue(13) + ' [data-dir=next]'))
  await check(one('.fr-fields [data-row="1"]') + '?.value==="44"', '从第 13 期新建分支仍以 44 为基准')
  await press(action('close'))
  await check('!' + editor, '取消分支')
  if (!blocksOnly) await quote(harness)
  if (!reader) await templateSession(harness)
  console.log('✓', name, '连续更新第 13、14 期，刷新、原卡状态、历史分支、三期目录、差异联动与原文回溯')
}
