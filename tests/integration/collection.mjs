import { saveTemplate } from './reuse.mjs'
import { checkBrowserStorage, checkLibraryGuards, inspectVault, inspectWorks, libraryContext, rpc } from './vault.mjs'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

const one = selector => 'document.querySelector(' + JSON.stringify(selector) + ')'
const all = selector => '[...document.querySelectorAll(' + JSON.stringify(selector) + ')]'
const library = action => one('[data-library="' + action + '"]')
const reuse = action => one('[data-reuse="' + action + '"]')
const trend = action => one('[data-trend="' + action + '"]')
const tile = (issue, action) => one('.fl-tile[data-issue="' + issue + '"] [data-library="' + action + '"]')
const screen = page => '!!' + one('dialog.vcp-collection[open][data-page="' + page + '"]')
const dialog = one('dialog.vcp-collection[open]')
const preview = one('.fl-preview') + '?.shadowRoot'
const message = 'folio(".whale-post")'
const menu = one('.vcp-shell [data-action=reuse]:enabled')
const toggle = one('#dsh-folio-toggle')
const directory = one('[data-action=directory]')
const newChat =
  all('button,a,[role=button],span') + '.find(x=>x.innerText?.trim().startsWith("新会话")&&x.offsetWidth)'
const shown = all('.fl-tile') + '.map(x=>Number(x.dataset.issue)).sort().join()'
const source = '海岛邮路'
const namespaces = ['works', 'frames', 'templates', 'editions', 'stars']

async function field({ evaluate, send, check }, input, text) {
  await check(input + ' && !' + input + '.disabled', '可填写 ' + input)
  await evaluate(input + '.focus()')
  await evaluate(input + '.select()')
  await send('Input.insertText', { text })
  assert.equal(await evaluate(input + '.value'), text)
}

// Select an option by its visible label. Native select popups and the keys
// they accept differ across the supported headless platforms.
async function choose(evaluate, element, label) {
  await evaluate(`(()=>{
    const list=${element}
    list.value=Array.from(list.options).find(option=>option.text===${JSON.stringify(label)}).value
    list.dispatchEvent(new Event('change',{bubbles:true}))
  })()`)
}

async function responsive({ reader, send, check, picture }, name, element, width = 390, height = 810) {
  if (reader) return
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await check(
    element +
      '.getBoundingClientRect().right<=innerWidth && ' +
      one('.fl-body') +
      '.scrollWidth<=innerWidth && ' +
      one('.fl-body') +
      '.getBoundingClientRect().width<=innerWidth && innerWidth===' +
      width,
    '窄屏 ' + name + ' 内容不溢出',
  )
  await picture('collection-' + name, true)
  await send('Emulation.clearDeviceMetricsOverride')
  await check('innerWidth>800 && ' + one('.fl-body') + '.getBoundingClientRect().width>800', '恢复桌面宽度')
}

async function key(send, key, windowsVirtualKeyCode) {
  for (const type of ['keyDown', 'keyUp'])
    await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode })
}

async function closeLibrary({ press, check }) {
  await press(library('close'))
  await check('!' + dialog, '关闭作品库')
}

// Check matching per-work indices and bodies through DSH, including after deletion.
async function verifyStorage(harness, expected, detached) {
  const entries = (await inspectWorks(harness)).map(([entry]) => entry)
  const rows = entries.map(entry => entry.work)
  const linked = w => w.origin || w.sourceName || w.parent || w.branch || w.series
  assert.deepEqual(rows.map(w => w.issue).sort(), expected)
  assert.deepEqual(rows.filter(w => !linked(w) && w.key === 'local-' + w.id).map(w => w.issue),
    detached ? [detached] : [])
  assert.ok(!JSON.stringify(entries).includes('vcp-root') && !rows.some(w => 'frame' in w || 'source' in w))
}

async function collect(harness, issue, expected) {
  const { check, press, evaluate } = harness
  const total = { 12: 156, 13: 196, 14: 242 }[issue]
  await check(
    screen('collect') +
      ' && ' +
      preview +
      '?.querySelector(".delivered strong")?.textContent==="' +
      total +
      '"',
    '检查第 ' + issue + ' 期静态副本',
  )
  assert.match(await evaluate(one('.fl-issue') + '.textContent'), new RegExp('第 ' + issue + ' 期'))
  assert.equal(
    await evaluate('!!' + preview + '?.querySelector("script,iframe,form,input,[data-folio-reply]")'),
    false,
  )
  await field(harness, library('name'), '小鲸邮局 · 第 ' + issue + ' 期')
  await field(harness, library('edit-category'), issue === 12 ? '明信片' : '投递周报')
  await field(harness, library('tags'), issue === 12 ? '海岛，原卡' : '海岛，邮差，海岛')
  await field(harness, library('source-name'), source)
  await press(library('save'))
  await check(
    screen('gallery') + ' && ' + shown + '==="' + expected.join() + '"',
    '仅收录主动保存的作品 ' + expected,
  )
  await verifyStorage(harness, expected)
}

async function saveIssues(harness) {
  const { check, press, evaluate, reader, blocksOnly, sidebar, tab } = harness
  await press(menu)
  await press(reuse('collect'))
  await collect(harness, 12, [12])
  await closeLibrary(harness)
  await press(menu)
  await press(reuse('next'))
  const row = i => one('.fr-fields [data-row="' + i + '"]')
  for (const [i, value] of ['72', '44', '80'].entries()) await field(harness, row(i), value)
  await press(reuse('save'))
  await check('!!' + reuse('continue'), '第 13 期已保存')
  await press(reuse('continue'))
  await check(row(2) + '?.value==="80"', '承接第 13 期')
  await field(harness, row(1), '90')
  await press(reuse('save'))
  await check('!!' + reuse('continue'), '第 14 期已保存')
  await press(reuse('collect'))
  await collect(harness, 14, [12, 14])
  await press(tile(14, 'trend'))
  await check(
    '!!' + trend('plot') + ' && ' + one('.flt-gap') + '?.textContent.includes("13")',
    '缺第 13 期时保留断点',
  )
  assert.doesNotMatch(await evaluate(trend('plot') + '.querySelector("path").getAttribute("d")'), /L/)
  assert.doesNotMatch(await evaluate(trend('reading') + '.textContent'), /较上期/)
  await closeLibrary(harness)
  assert.equal(await evaluate(message + '.querySelector(".delivered strong").textContent'), '156')
  if (reader && !blocksOnly) await tab('对话')
  await press(toggle)
  await press(directory)
  const middle = '.fd-item[data-issue="13"]'
  await check(
    '!!' + one(middle + ' [data-dir=collect]') + ' && ' + all('.fd-item[data-saved]') + '.length===2',
    '会话目录中的两期独立快照',
  )
  if (sidebar) assert.ok(await evaluate('!!' + one('[data-sidebar-right-tab] ' + middle)))
  const star = one(middle + ' .fd-star')
  await press(star)
  await check(star + '?.ariaPressed==="true"', '期次单独加星')
  await press(one('[data-dir=collection]'))
  await check(shown + '==="12,14"', '加星不会自动存入作品库')
  await closeLibrary(harness)
  await press(one(middle + ' [data-dir=collect]'))
  await collect(harness, 13, [12, 13, 14])
  await closeLibrary(harness)
  await press(one(middle + ' [data-dir=collect]'))
  await check('!!' + library('existing') + ' && ' + library('save') + '?.disabled', '相同来源避免重复收录')
  await press(library('existing'))
  await check(screen('view') + ' && !!' + library('trace'), '同会话可回溯已存期次')
  await press(library('trace'))
  await check(
    one('.fr-preview') + '?.shadowRoot?.querySelector(".delivered strong")?.textContent==="196"',
    '定位到第 13 期快照',
  )
  await press(reuse('close'))
  await check('!' + one('dialog.vcp-reuse[open]'), '关闭来源期次')
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 1)
  const hide = all('button') + '.find(b=>(b.ariaLabel||b.title)==="收起右侧边栏"&&b.offsetWidth)'
  if (await evaluate('!!' + hide)) await press(hide)
  else if (await evaluate('!!' + one('[aria-label="关闭目录"]'))) await press(one('[aria-label="关闭目录"]'))
  console.log('✓ 原卡、编辑器与会话目录分别主动收录，缺期留白，星标不复制，重复收录回到已有作品和来源')
}

async function lookup(harness) {
  const { check, press, evaluate, picture } = harness
  await press(toggle)
  await check(directory + '?.innerText.includes("0 张")', '新会话不继承原会话的期次')
  await press(one('[data-action=collection]'))
  await check(
    shown +
      '==="12,13,14" && ' +
      all('.fl-mini') +
      '.filter(x=>x.shadowRoot?.querySelector(".whale-post")).length===3',
    '在新会话读取三期缩略图',
  )
  await choose(evaluate, library('sort'), '按标题')
  await check(all('.fl-tile') + '.map(x=>x.dataset.issue).join()==="12,13,14"', '按标题排列期次')
  await check(
    all('.fl-mini') +
      '.length===3 && ' +
      all('.fl-mini') +
      '.every(x=>Math.abs(x.getBoundingClientRect().width-x.parentElement.clientWidth)<1)',
    '缩略图与卡片宽度一致',
  )
  await picture('collection-gallery', true)
  await responsive(harness, 'gallery-mobile', one('.fl-tile'))
  const category = all('[data-library=category]') + '.find(x=>x.textContent.includes("投递周报"))'
  await press(category)
  await check(shown + '==="13,14"', '按分类筛选')
  const tag = all('[data-library=tag]') + '.find(x=>x.textContent==="原卡")'
  await press(tag)
  await check('!!' + library('no-match'), '分类和标签取交集')
  await press(one('[data-library=no-match] button'))
  await check(shown + '==="12,13,14"', '清除筛选')
  await field(harness, library('search'), '投递量 ' + source + ' 邮差 13')
  await check(shown + '==="13"', '跨会话按指标、来源、标签和期号联合检索')
  await press(tile(13, 'view'))
  await check(preview + '?.querySelector(".delivered strong")?.textContent==="196"', '已保存的第 13 期副本')
  assert.equal(await evaluate(library('source-name') + '.value'), source)
  assert.equal(await evaluate(library('tags') + '.value'), '海岛，邮差')
  assert.equal(await evaluate('!!' + library('trace')), false)
  assert.match(await evaluate(one('.fl-from') + '.textContent'), /其他会话.*已存期次/)
  await picture('collection-detail', true)
}

async function verifyTrend(harness) {
  const { press, check, evaluate, send, picture } = harness
  await press(library('trend'))
  const plot = trend('plot')
  const column = index =>
    all('[data-trend=table] tbody tr[data-issue]') + '.map(row=>row.cells[' + index + '].textContent)'
  await check(screen('trend') + ' && !!' + plot + ' && ' + column(0) + '.length===3', '从筛选结果打开整个系列')
  assert.deepEqual(await evaluate(column(1)), ['156 封', '196 封', '242 封'])
  assert.deepEqual(await evaluate(column(2)), ['—', '+40 封', '+46 封'])
  await picture('collection-trend', true)
  await press(plot)
  await key(send, 'Home', 36)
  await check(plot + '.ariaValueText.includes("156 封")', '键盘回到第 12 期')
  await key(send, 'ArrowRight', 39)
  assert.match(await evaluate(trend('reading') + '.innerText'), /196 封.*\+40 封/s)
  await key(send, 'End', 35)
  assert.match(await evaluate(trend('reading') + '.innerText'), /242 封.*\+46 封/s)
  await choose(evaluate, trend('item'), '薄荷岛')
  await check(trend('item') + '.value==="薄荷岛"', '切换具体项目')
  assert.deepEqual(await evaluate(column(1)), ['36 封', '80 封', '80 封'])
  assert.deepEqual(await evaluate(column(2)), ['—', '+44 封', '持平'])
  await responsive(harness, 'trend-mobile', plot)
  await press(library('back'))
  await check(screen('view'), '从趋势回到作品')
  await press(library('back'))
  await check(shown + '==="13"', '保留搜索条件')
  await press(one('.fl-count button'))
  await check(shown + '==="12,13,14"', '恢复三期作品')
  console.log('✓ 跨会话分类、标签和检索，三期合计、逐项变化、键盘读数和返回筛选结果')
}

async function verifyPoster(harness) {
  const { check, press, send, evaluate, picture } = harness
  await press(tile(13, 'pick'))
  assert.equal(await evaluate(library('collage') + '.disabled'), true)
  await press(tile(12, 'pick'))
  await press(tile(14, 'pick'))
  await press(library('collage'))
  const image = one('.fl-poster img')
  const button = one('[data-export=poster]:enabled')
  const ready = '!!' + button + ' && ' + image + '?.naturalHeight>' + image + '?.naturalWidth'
  await check(ready, '三张卡片拼接预览', 24000)
  assert.match(await evaluate(image + '.alt'), /第 13 期.*第 12 期.*第 14 期/)
  const height = await evaluate(image + '.naturalHeight')
  await press(one('.fl-order li:nth-child(2) [data-move=up]'))
  await check(ready + ' && /第 12 期.*第 13 期.*第 14 期/.test(' + image + '.alt)', '移动一张卡片后重建预览')
  const gap = one('.fl-gap input[type=range]')
  await evaluate(gap + '.focus()')
  await key(send, 'End', 35)
  await check(ready + ' && ' + image + '.naturalHeight>' + height, '调大间距后预览增高')
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 })
  await picture('collection-collage', true)
  await responsive(harness, 'collage-tablet', image, 825, 960)
  const collapsed = await evaluate(image + '.naturalHeight')
  await press(one('.fl-disclosures input[type=checkbox]'))
  await check(ready + ' && ' + image + '.naturalHeight>' + collapsed, '展开回信后长图增高', 24000)
  // Let Folio prepare its real download. Cancel only the final browser file
  // action and compare the generated PNG with the currently displayed blob.
  await evaluate(`document.addEventListener('click',function watch(e){
    const anchor=e.target
    if(!(anchor instanceof HTMLAnchorElement)||!anchor.download.endsWith('.png'))return
    e.preventDefault()
    document.removeEventListener('click',watch,true)
    const shown=document.querySelector('.fl-poster img').src
    if(![shown,anchor.href].every(url=>url.startsWith('blob:')))return
    window.collectionExport=Promise.all([shown,anchor.href].map(url=>fetch(url).then(r=>r.arrayBuffer())))
      .then(([a,b])=>{
        const bytes=new Uint8Array(b)
        return bytes.length>10000&&a.byteLength===b.byteLength&&bytes[0]===137&&new Uint8Array(a).every((n,i)=>n===bytes[i])
      })
  },true)`)
  await press(button)
  await check('!!window.collectionExport', '长图导出操作')
  assert.equal(await evaluate('window.collectionExport'), true)
  await press(library('back'))
  await check(shown + '==="12,13,14" && ' + all('.fl-tile[data-selected]') + '.length===3', '长图返回保留选择')
  console.log('✓ 拼图按选择顺序生成，重排、调整间距和展开回信后导出的 PNG 与预览逐字节一致')
}

async function removeCopies(harness) {
  const { press, check, evaluate } = harness
  await press(tile(14, 'view'))
  await check(preview + '?.querySelector("details")?.open===false', '长图展开回信不改变副本')
  await press(library('detach'))
  await check('!' + library('source-name'), '解除关联前说明来源变更')
  await press(library('save'))
  await check(
    screen('gallery') + ' && !' + tile(14, 'trend') + ' && !!' + tile(12, 'trend'),
    '仅解除所选副本来源',
  )
  await verifyStorage(harness, [12, 13, 14], 14)
  for (const issue of [14, 13, 12]) {
    await press(tile(issue, 'view'))
    if (issue === 14) {
      await check(
        '!!' + library('delete') + ' && !' + library('source-name') + ' && !' + library('trend'),
        '解除关联后重新打开',
      )
      await press(library('delete'))
      await press(library('cancel-delete'))
      await verifyStorage(harness, [12, 13, 14], 14)
    }
    await press(library('delete'))
    await press(library('confirm-delete'))
    await check(screen('gallery') + ' && !' + tile(issue, 'view'), '删除第 ' + issue + ' 期库内副本')
    await verifyStorage(
      harness,
      [12, 13, 14].filter(n => n < issue),
    )
  }
  await check('!!' + library('empty'), '删除最后一张回到空库')
  await closeLibrary(harness)
  await press(toggle)
  await press(one('[data-action=collection]'))
  await check('!!' + library('empty'), '重新打开仍为空库')
  await closeLibrary(harness)
}

async function saveCollection(harness, mode) {
  const { check, evaluate, send, submit, reader, tab } = harness
  await submit('做一张小鲸邮局第 12 期周报。')
  if (reader) await tab('阅读')
  await check(
    message + '?.querySelectorAll("[data-folio-value]").length===3 && !!' + menu,
    mode + ' 已加载原卡',
    20000,
  )
  assert.equal(await evaluate('!!folioHost(' + message + ').closest("[data-reader-body]")'), reader)
  harness.context = await libraryContext(evaluate)
  if (!reader) await saveTemplate(harness)
  await saveIssues(harness)
  const before = await inspectVault(harness, namespaces)
  assert.equal(before.editions.length, 2)
  assert.equal(before.stars.length, 1)
  assert.equal(before.stars[0].value, true)
  if (!reader) {
    assert.equal(before.templates.length, 1)
    assert.equal(before.templates[0].value.name, '海岛周报')
    await checkLibraryGuards(harness, before)
    await rpc(evaluate, 'set-state', { render: true, aesthetic: true })
  }
  await checkBrowserStorage(evaluate)
  assert.deepEqual(await evaluate('window.failures'), [])
  await send('Page.reload', { ignoreCache: true })
  await check(
    'performance.getEntriesByType("navigation")[0]?.type==="reload" && !!' + toggle,
    '刷新 DSH 后恢复工作台',
    16000,
  )
  if (reader) await tab('阅读')
  await check(
    message + '?.querySelector(".delivered strong")?.textContent==="156"',
    '刷新后原卡仍是第 12 期',
    16000,
  )
  await verifyStorage(harness, [12, 13, 14])
  assert.deepEqual(await inspectVault(harness, namespaces), before, '刷新不会改写已存资料')
  return { before, context: harness.context }
}

export async function verifyCollection(harness, saved) {
  const { check, press, evaluate, reader, blocksOnly, tab, fillComposer } = harness
  const mode = blocksOnly ? '独立阅读分块' : reader ? 'Better Display 阅读' : 'DSH 对话'
  if (!saved) {
    saved = await saveCollection(harness, mode)
    if (!reader) return saved
  } else {
    await evaluate("Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='继续')?.click()")
    await check('!!' + toggle, '新浏览器连接已重启的 DSH')
    harness.context = await libraryContext(evaluate, saved.context.sessionId)
    assert.deepEqual(harness.context, saved.context, '重启后仍为同一资料库')
    await checkBrowserStorage(evaluate)
    assert.deepEqual(await inspectVault(harness, namespaces), saved.before, '清除站点并重启后四类资料完整恢复')
    assert.equal((await rpc(evaluate, 'get-state')).aesthetic, true, '新浏览器使用共享偏好')
    console.log('✓ 新浏览器通过 DSH 读回作品与正文、模板、已存期次、星标及共享偏好')
  }
  const { before } = saved
  await press(newChat)
  await check('!' + one('.vcp-row') + ' && !!' + toggle, '进入新会话')
  await press(toggle)
  await press(one('[data-action=collection]'))
  await press(tile(12, 'view'))
  await check('!!' + library('visit'), '从宿主会话列表识别来源')
  await press(library('visit'))
  await check(
    '!' + one('dialog.vcp-collection[open]') + ' && !!' + one('.vcp-row'),
    '从作品库打开来源会话',
    12000,
  )
  if (reader) await tab('阅读')
  await check(message + '?.querySelector(".delivered strong")?.textContent==="156"', '回到准确的原始周报')
  await press(newChat)
  await check('!' + one('.vcp-row') + ' && !!' + toggle, '返回新会话')
  const draft = '新会话的输入草稿应当保留。'
  await fillComposer(draft)
  await lookup(harness)
  await verifyTrend(harness)
  await verifyPoster(harness)
  await removeCopies(harness)
  await wait(900)
  const after = await inspectVault(harness, namespaces)
  for (const key of ['templates', 'editions', 'stars']) {
    assert.deepEqual(after[key], before[key], '删除作品副本不能影响 ' + key)
  }
  assert.equal(after.works.length + after.frames.length, 0)
  await checkBrowserStorage(evaluate)
  assert.equal(await evaluate(one('[data-composer-input]') + '.innerText.trim()'), draft)
  assert.equal(await evaluate(all('.vcp-row') + '.length'), 0)
  if (reader) console.log('✓', mode, '解除关联、取消删除及彻底删除副本，原期次、星标和新会话草稿保持原样')
}
