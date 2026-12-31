// Run the actual installed DSH Web application with a disposable profile. Only
// plugin binaries are linked. A local LlmAdapter streams a deterministic answer.
import assert from 'node:assert/strict'
import { cp, copyFile, lstat, mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'
import { dshHome, resolveDsh } from '../../scripts/dsh.mjs'
import { fixtureEnv, initProfile, linkDirectory as link, llmDirectory, removeFixture, runDsh, startWeb } from './runtime.mjs'
import { screenshotDirectory, withChrome, withPage } from '../browser/chrome.mjs'
import { providerFixture, verifyOwnership, verifyReaderOwnership } from './ownership.mjs'
import { verifyDirectory } from './directory.mjs'
import { verifyPost } from './post.mjs'
import { verifyReuse } from './reuse.mjs'
import { verifyCollection } from './collection.mjs'
import { verifyCreation } from './creation.mjs'

const pkg = fileURLToPath(new URL('../..', import.meta.url))
const args = new Set(process.argv.slice(2))
const supported = new Set([
  '--mixed', '--blocks', '--no-reader', '--reverse', '--sidebar', '--actions', '--screenshots',
  '--translation', '--link', '--installed', '--showcase', '--post', '--collection', '--creation',
  '--workspace', '--reuse', '--directory', '--compare', '--studio', '--metadata', '--reference',
])
for (const key of args) if (!supported.has(key)) throw new Error('未知测试选项 ' + key)
// Native chat is the only active target. Keep the historical scenarios dormant,
// including when an optional plugin is already installed on this machine.
const reader = false
if (args.has('--blocks')) throw new Error('--blocks 专项测试已暂停，未执行。')
const mixed=args.has('--mixed')
if (mixed && [...args].some(key=>!['--mixed','--no-reader','--reverse','--sidebar','--actions','--screenshots'].includes(key)))
  throw new Error('--mixed 用于原生对话，可搭配 --sidebar、--reverse、--no-reader、--actions、--screenshots')
if (args.has('--reverse') && !mixed && !args.has('--sidebar'))
  throw new Error('--reverse 需要搭配 --mixed 或 --sidebar，才能验证插件加载顺序。')
const translation=args.has('--translation')
let translator
const cliLink = args.has('--link')
const blocksOnly = args.has('--blocks')
const reversed = args.has('--reverse')
const activeProfile = args.has('--installed')
if (cliLink && (activeProfile || blocksOnly || reversed || args.has('--sidebar'))) {
  throw new Error('--link 仅在空白 Web 配置中安装当前 Folio')
}
if (activeProfile && (blocksOnly || reversed)) {
  throw new Error('--installed 使用当前 Web 配置的所选插件及其实际顺序，请单独运行。')
}
const actions = args.has('--actions')
const showcase=args.has('--showcase')
const post=args.has('--post')
const collection=args.has('--collection')
const creation=args.has('--creation')
const workspace=args.has('--workspace')
const reuse=workspace||collection||creation||args.has('--reuse')
const directory=args.has('--directory')
const compare=directory||args.has('--compare')
const studio = args.has('--studio')
if (studio && actions) throw new Error('请单独运行 --studio')
const screenshots = args.has('--screenshots')
const shots = screenshots ? await screenshotDirectory() : undefined
const installed = path.join(dshHome(), 'profiles/web/node_modules')
const dsh = await resolveDsh()
const llm = await llmDirectory(dsh)
const root = await mkdtemp(path.join(tmpdir(), '画页 dsh-'))
const home = path.join(root, 'home')
const cwd = path.join(root, 'workspace')
const env = fixtureEnv(home, 'zh_CN.UTF-8')
if (mixed) env.FOLIO_MIXED=path.join(root,'fixture-code-phase')
if (showcase) env.FOLIO_SHOWCASE='1'
if (post) env.FOLIO_POST='1'
if (reuse) env.FOLIO_REUSE=path.join(root,'local-model.log')
if (creation || workspace) env.FOLIO_REVISION=path.join(root,'local-revisions.log')
if (compare) env.FOLIO_COMPARE='1'
if (actions) env.VCP_FIXTURE_ACTIONS='1'
if (studio) env.VCP_STYLE_PROBE=path.join(root,'probe.jsonl')
const profile = path.join(env.DSH_HOME, 'profiles/web')
const modules = path.join(profile, 'node_modules')
const fixture = path.join(modules, 'vcp-fixture')
const storage = path.join(env.DSH_HOME, 'storages', 'dsh-folio')
const settings = path.join(storage, 'settings.json')
const json = async filename => JSON.parse(await readFile(filename, 'utf8'))
const writeJson = (filename, value) => writeFile(filename, JSON.stringify(value, null, 2))
const fixturePatch = [
  '- insert:', '    - id: vcp-fixture', '      name: vcp-fixture',
  '- id: agent-default-model', '  config:', '    provider: vcp-fixture', '    model: local',
  '- id: session-title-llm', '  disabled: true',
  // Use the disposable workspace even when the host has no desktop Documents folder.
  '- id: workspace-controller', '  config:', '    documentsDirectory: ' + JSON.stringify(cwd),
].join('\n')

// pnpm can record a relative path or use forward slashes on Windows. DSH
// displays an absolute, platform-native link in the plugin manager.
function linkPath(spec) {
  assert.match(spec, /^link:/)
  const value = spec.slice(5).replace(/^~(?=$|[\\/])/, () => home)
  return path.resolve(profile, value)
}

async function copyFolio(target) {
  for (const name of ['package.json','cordis.patch.yml','lib','assets','styles','locale','icon.svg','docs','DESIGN.md','LICENSE','licenses','THIRD_PARTY_NOTICES.txt']) {
    await cp(path.join(pkg,name),path.join(target,name),{recursive:true})
  }
}

async function prepare() {
  await mkdir(cwd)
  await initProfile(dsh, cwd, env)
  const manifest = await json(path.join(profile,'package.json'))
  manifest.dependencies ??= {}
  let target = pkg
  if (activeProfile) target = await realpath(path.join(installed,'dsh-folio'))
  if (cliLink) {
    target = path.join(root, '我的 Folio 画页')
    await copyFolio(target)
    runDsh(dsh, ['plugin','--profile','web','add','link:'+target,'--offline'], target, env)
    // Verify what the CLI actually wrote. Keep its manifest and link untouched for Web.
    const added = await json(path.join(profile, 'package.json'))
    assert.deepEqual(added.dsh.profile.bundles, [...manifest.dsh.profile.bundles, 'dsh-folio'])
    const spec = added.dependencies['dsh-folio']
    const location = path.join(modules, 'dsh-folio')
    const source = await realpath(target)
    assert.equal(await realpath(linkPath(spec)), source)
    assert((await lstat(location)).isSymbolicLink())
    assert.equal(await realpath(location), source)
    const { version } = await json(path.join(location, 'package.json'))
    assert.equal(version, (await json(path.join(pkg, 'package.json'))).version)
    console.log('✓ 通过 DSH CLI 离线安装 dsh-folio '+version+'，中文和空格路径链接正确')
  }
  await mkdir(path.join(fixture,'node_modules/@deepseek-ai'),{recursive:true})
  await link(llm,path.join(fixture,'node_modules/@deepseek-ai/dsh-llm'))
  await writeJson(path.join(fixture,'package.json'),{name:'vcp-fixture',type:'module',version:'1.0.0',main:'index.js'})
  await copyFile(new URL('./provider.mjs',import.meta.url),path.join(fixture,'index.js'))
  if(reuse) {
    const source=path.join(pkg,'examples','whale-post-bound.html')
    await copyFile(source,path.join(fixture,'issue.html'))
  }
  if(post)for (const example of ['whale-post.html','whale-post-before.html']) {
    await copyFile(path.join(pkg,'examples',example),path.join(fixture,example))
  }
  if(env.VCP_STYLE_PROBE)for (const example of ['free-report.html','free-service.html','free-article.html']) {
    await copyFile(path.join(pkg,'examples',example),path.join(fixture,example))
  }
  const pluginId=(await json(path.join(target,'package.json'))).name
  assert.equal(pluginId,'dsh-folio')
  const plugins = cliLink ? [] : [[pluginId,target]]
  if (reader) {
    const installedReader = path.join(installed, 'dsh-better-display')
    plugins.push(['dsh-better-display',await realpath(activeProfile ? installedReader : process.env.BETTER_DISPLAY_DIR || installedReader)])
  }
  if (args.has('--sidebar')) plugins.push(['dsh-better-sidebar',await realpath(process.env.BETTER_SIDEBAR_DIR || path.join(installed,'dsh-better-sidebar'))])
  if (mixed) {
    plugins.push(await providerFixture(root))
    plugins.push(['dsh-user-markdown',await realpath(process.env.USER_MARKDOWN_DIR || path.join(installed,'dsh-user-markdown'))])
    for (const name of ['narrow-report.png','free-report.png']) {
      await copyFile(path.join(pkg,'docs/preview',name),path.join(fixture,name))
    }
  }
  if (activeProfile) {
    // Read only the selected bundle positions. Do not load user sessions, credentials or other plugins.
    const order=(await json(path.join(installed,'..','package.json'))).dsh.profile.bundles
    for (const [name] of plugins) assert.equal(order.filter(key=>key===name).length,1,name+' 应只加载一次')
    plugins.sort(([a],[b])=>order.indexOf(a)-order.indexOf(b))
    assert.equal((await json(path.join(target,'package.json'))).version,(await json(path.join(pkg,'package.json'))).version)
  }
  if (reversed) plugins.reverse()
  for (const [name,dir] of plugins) {
    manifest.dependencies[name]='link:'+dir
    manifest.dsh.profile.bundles.push(name)
    await link(dir,path.join(modules,name))
    console.log(name,(await json(path.join(dir,'package.json'))).version)
  }
  if (!cliLink) await writeJson(path.join(profile,'package.json'),manifest)
  if(translation) {
    translator=await (await import('./translation.mjs')).translationFixture()
    env.FOLIO_TRANSLATION='1'
    await mkdir(storage, { recursive: true, mode: 0o700 })
    await writeJson(settings, {render:true, aesthetic:true, style:'', personalFonts:false})
  }
  await writeFile(path.join(profile,'cordis.patch.yml'),fixturePatch+(translator?'\n'+translator.patch.join('\n'):'')+'\n')
}

async function test(url, {send,evaluate}, saved) {
  const state = () => json(settings)
  const check = async (expression, label, timeout=11000) => {
    const deadline = Date.now()+timeout
    while (Date.now()<deadline) {
      if (await evaluate(expression).catch(()=>false)) return
      await wait(75)
    }
    throw new Error('等待超时 '+label+' '+await evaluate('document.body?.innerText.slice(-280)'))
  }
  const click = selector => evaluate('document.querySelector('+JSON.stringify(selector)+')?.click()')
  const tab = async label => {
    const filter = 'Array.from(document.querySelectorAll("[role=tab]")).find(b=>b.textContent.trim()==='+JSON.stringify(label)+')'
    await check('!!'+filter,label)
    await evaluate(filter+'.click()')
    await check(filter+'?.ariaSelected==="true"',label+' 激活')
  }
  const ready = 'folio(".week")?.offsetHeight>125 && folioAll(".week .bar").length===3'
  const picture = async (name, _audit, clip) => {
    if (!shots) return
    if (!clip) await wait(240)
    const png=await send('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:false})
    await writeFile(path.join(shots,name+'.png'),Buffer.from(png.data,'base64'))
  }
  async function verifyToolbar() {
    await check('document.querySelectorAll(".vcp-tools button").length===7','卡片操作')
    await click('.vcp-tools [data-action=source]')
    await check('document.querySelector(".vcp-source")?.textContent.includes("vcp-root")','查看 HTML 源码')
    assert.equal(await evaluate('folio(".week").offsetHeight'),0)
    await click('.vcp-tools [data-action=source]')
    await check(ready,'返回渲染')
    await evaluate('window.firstCard=folio(".week");void 0')
    await click('.vcp-tools [data-action=refresh]')
    await check(ready+' && window.firstCard!==folio(".week")','局部重新渲染')
    const point=await evaluate('(()=>{const button=document.querySelector(".vcp-tools [data-action=expand]");button.scrollIntoView({block:"center",behavior:"instant"});const r=button.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()')
    for (const type of ['mousePressed','mouseReleased']) await send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...point})
    await check('!!document.querySelector(".vcp-shell.vcp-full")','用户点击全屏')
    await wait(180)
    const full=await evaluate('(()=>{const el=document.querySelector(".vcp-full");return [document.fullscreenElement===el,el.clientWidth,innerWidth,el.clientHeight,innerHeight]})()')
    console.log('全屏状态',full)
    assert(Math.abs(full[1]-full[2])<=1 && Math.abs(full[3]-full[4])<=1)
    await picture('full',true)
    await click('.vcp-zoom [aria-label="放大"]')
    await check('parseFloat(document.querySelector(".vcp-rendered").style.zoom)>1','全屏放大')
    await click('.vcp-zoom [aria-label="还原缩放"]')
    await check('parseFloat(document.querySelector(".vcp-rendered").style.zoom)===1','还原缩放')
    await click('.vcp-tools [data-action=expand]')
    await check('!document.fullscreenElement && !document.querySelector(".vcp-full")','退出全屏')
    await wait(240)
    await evaluate(`(() => {
      const saved=URL.createObjectURL
      const blobs=new Map()
      URL.createObjectURL=function(b){const key=saved.call(this,b);blobs.set(key,b);return key}
      const click=HTMLAnchorElement.prototype.click
      HTMLAnchorElement.prototype.click=function(){
        if (!this.download.endsWith('.png')) return click.call(this)
        window.exported=blobs.get(this.href)
        URL.createObjectURL=saved
        HTMLAnchorElement.prototype.click=click
      }
    })()`)
    await click('.vcp-tools [data-action=png]')
    await check('window.exported?.type==="image/png"','下载 PNG')
    const report=await evaluate(`(async()=>{
      const bitmap=await createImageBitmap(window.exported)
      const c=document.createElement('canvas')
      c.width=bitmap.width
      c.height=bitmap.height
      const ctx=c.getContext('2d')
      ctx.drawImage(bitmap,0,0)
      bitmap.close()
      const r=folio(".week").getBoundingClientRect()
      const lengths=[...folioAll(".week .bar")].map(b=>{
        const t=b.getBoundingClientRect()
        const bytes=ctx.getImageData(0,Math.round((t.y+t.height/2-r.y)*c.height/r.height),c.width,1).data
        let n=0
        for(let i=0;i<bytes.length;i+=4)if(bytes[i]===39&&bytes[i+1]===129&&bytes[i+2]===116)n++
        return Math.round(n*100/(b.parentElement.clientWidth*c.width/r.width))
      })
      return {lengths,uri:c.toDataURL(),height:c.height,width:c.width}
    })()`)
    if (shots) await writeFile(path.join(shots,'card.png'),Buffer.from(report.uri.split(',')[1],'base64'))
    console.log('✓ PNG 解码尺寸及柱长比',report.width,report.height,report.lengths)
    assert.deepEqual(report.lengths,[50,79,100])
  }
  const snapshot = async (name, inReader) => {
    await check(ready, name)
    if (mixed) {
      await check(`(() => {
        const visible = el => el.offsetWidth > 0
        const reader=${inReader}
        const galleries = [...document.querySelectorAll('[data-chat-flow-kind=assistant-step] [data-align=start]')].filter(visible)
        const images = reader ? [...document.querySelectorAll('[data-reader-image] img')].filter(visible)
          : galleries[0]?.querySelectorAll('[data-variant=tile] img')
        return (reader || galleries.length === 1) && images?.length === 2 &&
          [...images].every(img => img.naturalWidth > 0 && !img.closest('.vcp-message')) &&
          [...document.querySelectorAll('p')].some(p=>visible(p) && p.textContent==='<div id="vcp-root">转义示例</div>') &&
          folioAll('#vcp-root').filter(visible).length === 1
      })()`, name+' 仅成品渲染为卡片，两张图片由当前视图显示')
      console.log('✓',name,'两个附件均已加载，示例代码、转义文本和注释未生成卡片')
    }
    await wait(350)
    const info = await evaluate(`(() => {
      const items = [...folioAll('.week')].filter(el=>el.offsetHeight>0)
      const el=items[0]
      const widths=[...el.querySelectorAll('.bar')].map(b=>Math.round(100*b.getBoundingClientRect().width/b.parentElement.getBoundingClientRect().width))
      return [items.length,!!folioHost(el).closest('[data-reader-body]'),getComputedStyle(el).backgroundColor,widths,
              document.body.innerText.includes('数量翻了一倍'), !!folioHost(el).closest('[data-streaming=true]')]
    })()`)
    assert.deepEqual(info,[1,inReader,'rgb(242, 247, 246)',[50,79,100],true,false])
    console.log('✓',name,'一张卡片，3 根柱子的比例、颜色、后文、终态均正确')
    if (['reader','chat'].includes(name)) await picture(name)
  }
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.failures=[]
    window.folioAll=selector=>{
      const hosts=[...document.querySelectorAll('[data-vcp-card]')]
      const nodes=hosts.flatMap(node=>[...node.shadowRoot?.querySelectorAll(selector)||[]])
      return nodes.length?nodes:[...document.querySelectorAll(selector)]
    }
    window.folio=selector=>folioAll(selector)[0]
    window.folioHost=el=>el?.getRootNode().host||el

    const collect = error=>failures.push(String(error?.message || error).slice(0,180))
    addEventListener('error',event=>collect(event.error||event.message))
    addEventListener('unhandledrejection',event=>collect(event.reason))
    const oldError = console.error
    console.error = (...args)=>{collect(args[0]);oldError(...args)}
  `})
  await send('Page.navigate',{url})
  await check('document.querySelector("[data-composer-input]") && document.body.innerText.includes("本地样例")','本地模拟模型',30000)
  if (cliLink) {
    for (const method of ['HEAD', 'GET']) {
      const loaded = await evaluate(`fetch('/dsh-folio/fonts/GreatVibes-Regular-Subset.woff2', {
        method: '${method}', cache: 'no-store',
      }).then(res => res.ok && res.headers.get('x-folio-bundled') === '1' && res.headers.get('content-type') === 'font/woff2')`)
      assert(loaded, method + ' 内置字体应通过新路由提供')
    }
  }
  if(args.has('--reference')){
    await check('!!document.getElementById("dsh-folio-toggle")','画页入口')
    await fillComposer('@dsh-folio')
    const choice=`Array.from(document.querySelectorAll('[data-trigger-menu] [role=option]')).filter(row=>row.innerText.includes('Folio · 画页'))`
    await check(choice+'.length===1', '只显示一个 Folio 候选项')
    await picture('plugin-mention',true)
    const pick=await evaluate(`(()=>{const r=${choice}[0].getBoundingClientRect();return {x:r.left+24,y:r.top+r.height/2}})()`)
    for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...pick})
    await check(`document.querySelector('[data-composer-input]').innerText.includes('画页')`, '插入引用')
    await send('Input.insertText',{text:' 请用卡片展示每周任务。'})
    await check('!!document.querySelector(\'button[aria-label="发送消息"]:enabled\')','准备模拟发送')
    await click('button[aria-label="发送消息"]')
    await check(ready + ' && !document.querySelector("[data-streaming=true]")','助手卡片完整渲染')
    const sent = `Array.from(document.querySelectorAll('span[title]')).filter(el=>el.title==='@[Folio · 画页](dsh-plugin:dsh-folio)')`
    await check(sent+'.length===1', '原生插件引用')
    assert.equal(await evaluate(sent+"[0].innerText.trim()"),'Folio · 画页')
    await picture('plugin-mention-sent',true)
    assert.deepEqual(await evaluate('window.failures'),[])
    console.log('✓ @dsh-folio 在 DSH 原生列表中只出现一次，发送给模拟模型后显示为画页插件引用')
    return
  }
  if (args.has('--metadata')) {
    await evaluate("Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='继续')?.click()")
    const plugins = "Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='插件'||b.ariaLabel==='插件')"
    await check('!!'+plugins, '打开插件管理器')
    await evaluate(plugins+'.click()')
    const card = 'button[aria-label="Folio · 画页"]'
    await check('!!document.querySelector('+JSON.stringify(card)+')', '插件显示名称')
    assert.equal(await evaluate(`document.querySelectorAll('button[aria-label="dsh-folio"]').length`), 0)
    const icon = 'data:image/svg+xml;base64,' + (await readFile(path.join(pkg,'icon.svg'))).toString('base64')
    await check(`Array.from(document.images).some(img=>img.src===${JSON.stringify(icon)}&&img.naturalWidth>0)`, '画页图标')
    await evaluate('document.querySelector('+JSON.stringify(card)+').scrollIntoView({block:"center"})')
    await picture('plugin-list', true)
    await click(card)
    const toggle = 'button[role="switch"][aria-label="启用 Folio · 画页"]'
    const selected = (selector, value) => `!!document.querySelector('${selector}[aria-checked="${value}"]:enabled:not([aria-disabled="true"])')`
    await check(selected(toggle, true), '画页开关')
    const spec = (await json(path.join(profile,'package.json'))).dependencies['dsh-folio']
    const source = await realpath(linkPath(spec))
    const {version} = await json(path.join(modules, 'dsh-folio', 'package.json'))
    await check(`Array.from(document.querySelectorAll('h3')).some(h=>h.textContent.trim()==='Folio · 画页')`, '详情页标题')
    await tab('版本信息')
    await check(`Array.from(document.querySelectorAll('dd')).some(el=>el.textContent===${JSON.stringify(version)})`, '宿主显示已安装版本')
    // pnpm and DSH can use different slash styles and Windows short names.
    // The recorded source, directory junction and displayed absolute link must
    // all resolve to the same checkout.
    const shown = 'document.querySelector("[data-plugin-source] code")?.textContent'
    await check(shown + '?.startsWith("link:")', '链接安装路径')
    const displayed = await evaluate(shown)
    assert.ok(path.isAbsolute(displayed.slice(5)), '代码来源必须是绝对链接')
    assert.equal(await realpath(linkPath(displayed)), source)
    assert.equal(await realpath(path.join(modules, 'dsh-folio')), source)
    await tab('概述')
    await check(`Array.from(document.images).some(img=>img.alt.includes('小鲸邮局的本周投递卡')&&img.naturalWidth>300)`, '画页详情与预览图')
    for (const item of ['作品、模板、已存期次和星标保存在运行 DSH 的设备上', '不另提供字体包', '快捷回复须核对文字并确认发送']) {
      await check('document.body.innerText.includes(' + JSON.stringify(item) + ')', '中文介绍与隐私说明 ' + item)
    }
    await tab('设置')
    await check(`Array.from(document.querySelectorAll('code')).filter(el=>el.textContent==='dsh-folio').length>=2`, '包名与组件标识')
    const component = 'button[aria-label="启用组件 Folio · 画页"]'
    const running = `document.body.innerText.includes('共 1 个') &&
      document.querySelectorAll('button[aria-label^="启用组件 "]').length===1 &&
      document.querySelector('${component}')?.previousElementSibling?.textContent.trim()==='运行中'`
    await check(running, '画页恰好运行一个组件')
    await check(selected(component, true), '插件组件名称与启用状态')
    await picture('plugin-detail', true)
    // Scope the menu to the plugin detail header: several unrelated “更多”
    // buttons are visible. Inspect uninstall without invoking it.
    const more = toggle + ' + * button[aria-label="更多"][aria-haspopup="menu"]'
    await click(more)
    await check(`document.querySelector('${more}')?.ariaExpanded==='true' &&
      Array.from(document.querySelectorAll('[role="menu"] [role="menuitem"]'))
        .some(el=>el.offsetWidth>0 && el.textContent.trim()==='卸载')`, '画页操作菜单')
    await click(more)
    await check(`document.querySelector('${more}')?.ariaExpanded==='false'`, '关闭操作菜单')
    await click(toggle)
    await check(`${selected(toggle, false)} && document.body.innerText.includes('已关闭') &&
      !document.querySelector('${component}')`, '停用插件并停止组件')
    await click(toggle)
    await check(`${selected(toggle, true)} && ${selected(component, true)} && ${running}`, '重新启用唯一画页组件')
    console.log('✓ DSH 0.4 插件菜单、停用与重新启用')
    assert.deepEqual(await evaluate('window.failures'), [])
    console.log('✓ DSH 插件列表、开关、图标、详情、安装路径、版本与组件名称均符合预期')
    return
  }
  // First-launch onboarding and workspace hydration may replace the editor. Wait for
  // a focused, editable composer and only insert a fixture when it is still empty.
  async function fillComposer(text) {
    for(let round=0; round<12; round++) {
      await wait(220)
      await evaluate("Array.from(document.querySelectorAll('button')).find(x=>x.textContent.trim()==='继续')?.click()")
      const empty=await evaluate(`(()=>{
        const input=document.querySelector('[data-composer-input]')
        if(!input?.isContentEditable||input.innerText.trim())return
        const box=input.getBoundingClientRect()
        if(box.width>0&&box.height>0)return {x:box.left+8,y:box.top+9}
      })()`)
      if(empty){
        for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...empty})
        const focused=await evaluate(`document.activeElement===document.querySelector('[data-composer-input]')`)
        if(focused)await send('Input.insertText',{text})
      }
      await wait(180)
      if(await evaluate('!!document.querySelector(\'button[aria-label="发送消息"]:enabled\')')) break
    }
    await check('!!document.querySelector(\'button[aria-label="发送消息"]:enabled\')','发送按钮')
  }
  async function submit(text) {
    await fillComposer(text)
    await click('button[aria-label="发送消息"]')
  }
  async function press(expression) {
    // A top-layer dialog can still be a DOM child of the conversation.
    // Wheel over its own scrollable pane, never the chat behind the modal.
    const position=`(()=>{
      const el=(${expression})
      if(!el) return
      const dialog=(el.getRootNode().host||el).closest('dialog[open]')
      let port=dialog?null:el.closest('[data-conversation-scroll]')
      if(!port&&!dialog) el.scrollIntoView({block:"nearest",behavior:"instant"})
      const r=el.getBoundingClientRect()
      const x=r.left+r.width/2,y=r.top+r.height/2
      const hit=el.getRootNode().elementFromPoint(x,y)
      if(el.contains(hit)) return {x,y,ready:true}
      if(dialog){
        const parent=node=>node.parentElement||node.getRootNode().host
        for(let pane=parent(el);pane&&pane!==dialog;pane=parent(pane)){
          if(pane.scrollHeight<=pane.clientHeight||!['auto','scroll'].includes(getComputedStyle(pane).overflowY)) continue
          const box=pane.getBoundingClientRect()
          const down=y>box.top+box.height/2
          if(down?pane.scrollTop+pane.clientHeight>=pane.scrollHeight-1:pane.scrollTop<=0) continue
          port=pane
          break
        }
      }
      if(!port) return {x,y}
      const box=port.getBoundingClientRect()
      const composer=dialog?null:document.querySelector('[data-composer-card]')
      const bottom=Math.min(innerHeight,box.bottom,composer?.getBoundingClientRect().top??Infinity)
      const center=(Math.max(0,box.top)+bottom)/2
      return {x,y,top:port.scrollTop,wheel:{x:box.left+box.width/2,y:center,deltaX:0,deltaY:Math.round(y-center)}}
    })()`
    let last
    const deadline=Date.now()+6000
    while(Date.now()<deadline){
      const point=await evaluate(position)
      if(point?.ready && last?.ready && Math.abs(point.x-last.x)<1 && Math.abs(point.y-last.y)<1){
        const {x,y}=point
        for (const type of ['mousePressed','mouseReleased']) await send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x,y})
        return
      }
      if(point?.wheel) await send('Input.dispatchMouseEvent',{type:'mouseWheel',...point.wheel})
      last=point
      await wait(120)
    }
    assert.fail('画页控件应可见且可点击 '+expression+' '+JSON.stringify(last))
  }
  if(translation) {
    await translator.verify({send,check,click,submit,evaluate,picture,ready})
    assert.deepEqual(await evaluate('window.failures'),[])
    return
  }
  if(reuse) {
    const testCase={check,press,submit,send,evaluate,picture,reader,blocksOnly,tab,fillComposer}
    const revisions=async()=> (await readFile(env.FOLIO_REVISION,'utf8').catch(()=> '')).trim().split('\n').filter(Boolean).map(line=>JSON.parse(line))
    let resume
    if(workspace) await (await import('./workspace.mjs')).verifyWorkspace({...testCase,revisions})
    else if(creation) await verifyCreation({...testCase,revisions})
    else if(collection) resume = await verifyCollection({...testCase,sidebar:args.has('--sidebar')}, saved)
    else await verifyReuse(testCase)
    assert.equal(await readFile(env.FOLIO_REUSE,'utf8'),'turn\n','复用、局部创作和作品库操作都不能触发额外对话轮次')
    assert.deepEqual(await evaluate('window.failures'),[])
    if (resume) {
      assert((await lstat(path.join(storage, 'folio.sqlite3'))).isFile())
      assert.equal((await state()).aesthetic, true)
      await send('Storage.clearDataForOrigin', { origin: new URL(url).origin, storageTypes: 'all' })
    }
    return resume
  }
  if(post) {
    await verifyPost({check, click, submit, send, evaluate, picture, reader, tab, screenshots})
    return
  }
  if(compare){
    await submit('做一张上周三天的交付卡片。')
    if(reader) await tab('阅读')
    const buttons='[...document.querySelectorAll(".vcp-tools [data-action=compare]:enabled")]'
    await check(buttons+'.length===1 && folio("h2")?.textContent==="上周交付"','第一张完整卡片')
    await click('.vcp-tools [data-action=compare]')
    await check('!!document.querySelector(".vcp-compare-hint")','先选好基准，再发送下一条消息')
    await submit('做一张本周的交付卡片，调整各天的排列顺序。')
    const complete=buttons+'.length===2 && folioAll("h2")[1]?.textContent==="本周交付"'
    await check(complete,'新的交付卡片生成完毕')
    await check(buttons+'[0].ariaPressed==="true" && '+buttons+'[1].hasAttribute("data-pairing")','跨生成保留基准卡')
    await click('.vcp-compare-hint button')
    await check('!document.querySelector(".vcp-compare-hint")','可取消基准')
    const panel='document.querySelector("dialog.vcp-comparison[open]")'
    const diff='document.querySelector(".fc-report")?.shadowRoot'
    async function verifyComparison(name) {
      await check(complete,name+' 两条独立回复均就绪')
      await press(buttons+'[0]')
      await check('document.querySelector(".vcp-compare-hint")?.innerText.includes("上周交付")',name+' 选择基准卡')
      await check('document.querySelector(".vcp-compare-hint").getBoundingClientRect().bottom<=document.querySelector("[data-composer-card]").getBoundingClientRect().top',name+' 提示不遮挡输入区域')
      await press(buttons+'[1]')
      await check(panel+' && '+diff+'?.querySelector("h2")?.textContent.endsWith("周三交付量减半")',name+' 对比摘要')
      assert.equal(await evaluate(diff+'.querySelector("h2").textContent.includes("合计持平")'),true)
      await picture('comparison',true)
      await press(diff+'.querySelector("[data-diff-row]")')
      await check(panel+'?.dataset.view==="originals"',name+' 定位原卡')
      const values=await evaluate('[...document.querySelectorAll(".fc-card")].map(h=>h.shadowRoot.querySelector("[data-folio-highlight=row]")?.textContent)')
      assert.deepEqual(values,['周一7 项','周一12 项'])
      assert.equal(await evaluate('folioAll("[data-folio-highlight]").length'),0)
      await picture('comparison-originals',true)
      await press('document.querySelectorAll(".fc-card")[1].shadowRoot.querySelector("[data-folio-row]")')
      await check('document.querySelector(".fc-message").textContent.includes("周二 · 11 项 → 13 项")',name+' 从对比卡反向选择周二')
      assert.deepEqual(await evaluate('[...document.querySelectorAll(".fc-card")].map(h=>h.shadowRoot.querySelector("[data-folio-highlight=row]")?.textContent)'),['周二11 项','周二13 项'])
      await click('[data-compare-action=toggle]')
      await check(diff+'?.activeElement?.dataset.diffRow==="1"',name+' 返回差异行')
      await click('[data-compare-action=swap]')
      await check(diff+'?.querySelector("[data-diff-row]")?.textContent.startsWith("周二")',name+' 交换两张卡片')
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
      await check('!'+panel+'&&!document.querySelector(".vcp-compare-hint")',name+' Esc 结束')
      console.log('✓',name,'两条回复按标签对齐、原卡定位、返回、交换、退出')
    }
    if(directory){
      await verifyDirectory(reader ? blocksOnly ? '阅读 block' : '阅读' : '对话', {
        check, press, picture, evaluate, send, buttons, complete, panel, diff, reader, sidebar: args.has('--sidebar'),
        changeView: reader && !blocksOnly ? tab : undefined,
      })
      assert.deepEqual(await evaluate('window.failures'),[])
      return
    }
    if(reader) await verifyComparison(blocksOnly?'阅读 block':'阅读')
    if(!blocksOnly) {
      if(reader) await tab('对话')
      await verifyComparison('对话')
    }
    assert.deepEqual(await evaluate('window.failures'),[])
    return
  }
  if(showcase){
    if(screenshots)await send('Emulation.setDeviceMetricsOverride',{width:1280,height:960,deviceScaleFactor:1,mobile:false})
    async function frame(name,selector){
      await check('!!folio("'+selector+'")&&!folioHost(folio("'+selector+'")).closest("[data-streaming=true]")',name)
      await wait(460)
      await evaluate('folioHost(folio("'+selector+'")).closest(".vcp-shell").scrollIntoView({block:"center",behavior:"instant"})')
      await picture(name)
    }
    await submit('按观测时间画气温变化，11 点缺失的读数留空。')
    if(reader)await tab('阅读')
    await frame('trend','[data-folio-graph]')
    assert.equal(await evaluate('folioAll("[data-folio-point]").length'),8)
    assert.equal(await evaluate('folio("[data-folio-graph] path").getAttribute("d").split("M").length'),3)
    const pos=await evaluate('(()=>{const box=folio("[data-folio-inspect]").getBoundingClientRect();return [box.left,box.width,box.top+box.height/2]})()')
    const point=async ratio=>send('Input.dispatchMouseEvent',{type:'mouseMoved',x:pos[0]+pos[1]*ratio,y:pos[2]})
    await point(.30)
    await check('folio("[data-folio-inspect][data-visible]")?.ariaValueText==="11:00 · 缺失"','缺失值悬浮提示')
    await point(.6)
    await check('folio("[data-folio-inspect]")?.ariaValueText==="14:00 · 18 °C"','按实际时间吸附')
    await picture('inspect')
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1})
    await click('.vcp-shell .vcp-kind')
    await check('!!document.querySelector(".vcp-picker [data-theme]")','打开单卡换肤')
    await picture('picker',true)
    await click('.vcp-picker [data-theme="linear-dark"]')
    await check('getComputedStyle(folio("#vcp-root")).backgroundColor==="rgb(22, 23, 29)"','临时换肤')
    await evaluate('folio("summary").click()')
    await check('folio("details").open&&folioAll("tbody tr").length===9','原始数据')
    if(reader)await tab('对话')
    await check('!!folio("[data-folio-series]")','对话页时间图')
    await submit('按仓库分组比较今天的库存增减。')
    await frame('bars','[data-folio-plot]')
    assert.equal(await evaluate('folioAll("[data-folio-fill]").map(node=>node.style.width).join()'),'75%,25%,37.5%,0%')
    if(reader)await tab('阅读')
    await check('!!folio("[data-folio-fill][data-negative]")',reader?'阅读页负数':'对话页负数')
    await submit('做一个可以修改每页阅读用时的小工具。')
    await check('!!document.querySelector(".vcp-run button")','脚本默认静态')
    assert(!await evaluate('!!document.querySelector(".vcp-frame")'))
    await click('.vcp-run button')
    await check('!!document.querySelector("iframe.vcp-frame")','仅在选择的卡片内运行')
    assert.equal(await evaluate('document.querySelector("iframe.vcp-frame").sandbox.value'),'allow-scripts')
    await click('.vcp-run button')
    await check('!!folio("#one")&&!document.querySelector(".vcp-frame")','恢复静态')
    await frame('local-run','#one')
    await submit('用公式和流程图说明折线的坐标怎样计算。')
    await check('folio(".katex .mfrac")&&folioAll(".mermaid svg .node").length===5','通过真实 DSH 资源路由加载公式和图表')
    await frame('media','.mermaid svg')
    assert.equal(await evaluate('folio(".mermaid svg").textContent.includes("读取数值")'),true)
    if(reader)await tab('对话')
    await check('folioAll(".mermaid svg .node").length===5&&!!folio(".katex")',reader?'切换视图后重建媒体':'对话页图表和公式')
    assert.deepEqual(await evaluate('window.failures'),[])
    console.log('✓ '+(reader?'双视图':'对话视图')+'实测趋势断点、原始表格、正负条形、单卡换肤、脚本授权与撤回、数学公式与流程图')
    return
  }
  const prompt='请把周一至周三的任务完成情况做成一张卡片。'
  if (mixed) {
    await submit('**渲染联测**\n\n~~~html\n<div id="vcp-root">用户原文</div>\n~~~\n\n'+prompt)
    await check('document.querySelector(".dum-message strong")?.textContent==="渲染联测" && document.querySelector(".dum-message")?.textContent.includes("用户原文")','用户 Markdown 与代码示例')
  } else await submit(prompt)
  if (mixed && blocksOnly) {
    await tab('阅读')
    await verifyReaderOwnership({evaluate, check, click, ready, advance:i=>writeFile(env.FOLIO_MIXED,String(i))})
  } else if (mixed) {
    // Better Display may have selected its own view on the first turn.
    // Test the stock DSH wrap/copy controls in Chat before checking Reader.
    if (reader) await tab('对话')
    // Capture writes inside this disposable page. Never read or overwrite
    // the system clipboard. Store live references to detect a remount.
    await evaluate(`(()=>{
      window.copies=[]
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copies.push(text)}})
      window.findCode=text=>[...document.querySelectorAll('.md-code-block')]
        .find(el=>el.offsetWidth && el.querySelector('pre')?.textContent===text)
    })()`)
    const samples=['<div id="vcp-root">代码示例</div>','-old\n+new']
    for(const [i,code] of samples.entries()) {
      const current='window.findCode('+JSON.stringify(code)+')'
      await check('!!'+current+'?.querySelector("button[aria-pressed]")','原生换行按钮 '+i)
      assert.equal(await evaluate('!!document.querySelector(".vcp-message")'),i===1)
      await evaluate('window.code'+i+'='+current+';window.code'+i+'.querySelector("button[aria-pressed]").click()')
      await check('window.code'+i+'.dataset.codeWrap==="false"','关闭第 '+(i+1)+' 个代码块的自动换行')
      await writeFile(env.FOLIO_MIXED,String(i+1))
    }
    await check('!!document.querySelector("[data-chat-flow-kind=assistant-step] [data-variant=tile] img") && !!document.querySelector("[data-folio-mount] .vcp-message:not([data-streaming])")','图文混排完成')
    for(const [i,code] of samples.entries()) {
      assert.equal(await evaluate('window.code'+i+'===window.findCode('+JSON.stringify(code)+') && window.code'+i+'.dataset.codeWrap==="false"'),true,'DSH 代码块在卡片到达和终态时均不重建')
      await evaluate('window.code'+i+'.querySelector("[data-code-block-banner] button:not([aria-pressed])").click()')
    }
    assert.deepEqual(await evaluate('window.copies'),samples)
    await evaluate('delete navigator.clipboard')
    console.log('✓ 卡片前后的 DSH 代码块保留原生控件、换行状态与复制原文')
  }
  if (reader) await tab('阅读')
  await check('document.body.innerText.includes("数量翻了一倍") && !folioHost(folio(".week"))?.closest("[data-streaming=true]")','生成结束')
  await wait(400)
  if (reader) await snapshot('reader',true)
  if (!blocksOnly) {
    if (reader) await tab('对话')
    await snapshot('chat',false)
    if (mixed) await verifyOwnership({ evaluate, check, click, ready })
  }
  if (reader) await tab('阅读')
  {
    const toggle='#dsh-folio-panel [role=switch][aria-label="渲染 HTML"]'
    await click('#dsh-folio-toggle')
    await check('!!document.querySelector("#dsh-folio-panel")','设置')
    await click(toggle)
    await check('!folio(".week") && !!document.querySelector("#dsh-folio-panel")','关闭渲染并保留页面')
    await click(toggle)
    await snapshot('toggle',reader)
    await click('#dsh-folio-toggle')
  }
  await send('Page.reload',{ignoreCache:true})
  await wait(1100)
  if (reader) await tab('阅读')
  await snapshot('history',reader)
  if (studio) await verifyToolbar()
  {
    await click('#dsh-folio-toggle')
    await picture('panel')
    await click('#dsh-folio-panel .vcp-browse')
    const preview='document.querySelector(".aes-preview")?.shadowRoot'
    await check(preview+'?.querySelectorAll("[data-folio-fill]").length===3','自由设计示例')
    assert.equal(await evaluate('document.querySelector(".aes-detail h2").textContent'),'自由设计')
    assert.equal(await evaluate('document.querySelectorAll(".aes-grid .aes-op-btn").length'),0)
    assert.equal(await evaluate('document.querySelector(".aes-state").textContent'),'尚未开启美学注入')
    if (screenshots) {
      await send('Emulation.setDeviceMetricsOverride',{width:1280,height:954,deviceScaleFactor:1,mobile:false})
      await picture('styles')
      await send('Emulation.clearDeviceMetricsOverride')
    }
    if (studio) {
      const choices = await evaluate('[...document.querySelectorAll(".aes-list [data-slug]")].map(b=>b.dataset.slug)')
      assert(choices.length>=19)
      const old = await state()
      await click('.aes-head [aria-label="新建风格"]')
      await check('!!document.querySelector(".aes-modal .aes-ta")','新建风格')
      await evaluate('document.querySelector(".aes-modal .aes-ta").value="用偏绿的配色写工作记录"')
      await click('.aes-modal .aes-ta + button')
      await check('document.querySelector(".aes-modal [role=status]")?.innerText.match(/已生成草稿|生成失败/)','模拟风格生成')
      const draft=await evaluate('document.querySelector(".aes-modal [role=status]").innerText')
      assert(draft.includes('已生成草稿'),draft)
      assert.equal(await evaluate('document.querySelector(".aes-modal-body input").value'),'薄荷文稿')
      assert.equal(await evaluate('document.querySelector("[data-setting=size]").value'),'26')
      await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))')
      assert.equal(await evaluate('document.querySelectorAll(".aes-modal").length'),0)
      console.log('✓ DSH 风格草稿生成与取消')
      for(const slug of ['porcelain-data','apple-minimal','notion-doc','linear-dark','bento-grid','finance-terminal','nordic-magazine']){
        await click('.aes-list [data-slug="'+slug+'"]')
        assert.equal(await evaluate('document.querySelector(".aes-preview").dataset.slug'),slug)
        assert.equal(await evaluate('document.querySelectorAll(".aes-preview .aes-lines b").length'),3)
      }
      await click('.aes-samples button:last-child')
      assert.equal(await evaluate('document.querySelector(".aes-preview").dataset.mode'),'article')
      assert.deepEqual(await state(),old)
      await click('.aes-list [data-slug="linear-dark"]')
      await click('.aes-samples button:first-of-type')
      await click('.aes-footbar .aes-btn-primary')
      await check('document.querySelector(".aes-footbar .aes-btn-primary").textContent==="已应用"','应用风格')
      assert.equal((await state()).style,'linear-dark')
      assert.equal((await state()).aesthetic,true)
      await click('.aes-head [aria-label="关闭"]')
      await submit('再做一张，使用已经选好的卡片风格。')
      await check('folioAll(".week").length===2 && !folioHost(folio(".week"))?.closest("[data-streaming=true]")','第二张样例')
      const probe=(await readFile(env.VCP_STYLE_PROBE,'utf8')).trim().split('\n').map(line=>JSON.parse(line))
      console.log('模型请求中的风格状态',probe)
      assert(probe.at(-1).protocol && probe.at(-1).styled)
      assert(!probe[0].styled && !probe[0].free)
      assert(!probe.at(-1).free && !probe.at(-1).forced)
      await check('document.querySelectorAll(".vcp-tools").length===2','第二张卡片完成')
      await check('getComputedStyle(folio(\'[data-vcp-style="linear-dark"]\')).backgroundColor==="rgb(22, 23, 29)"','选定的样式随消息保存')
      await click('#dsh-folio-toggle')
      await click('#dsh-folio-panel .vcp-browse')
      await check('document.querySelector(".aes-preview")?.dataset.slug==="linear-dark"','保留选中风格')
      await click('.aes-list [data-slug="wire-news"]')
      assert.equal((await state()).style,'linear-dark')
      await click('.aes-footbar .aes-btn:first-of-type')
      await click('.aes-footbar .aes-btn-primary')
      await check('document.querySelector(".aes-state").innerText.includes("自由设计")','切回自由设计')
      assert.equal((await state()).style,'')
      const previewRoot=preview+'?.querySelector("#vcp-root")'
      const modes=[[2,'service','.incident ol time'],[3,'article','.essay article svg'],[1,'report','.whale-post [data-folio-fill]']]
      for(const [key,name,selector] of modes) {
        await click('.aes-samples button:nth-of-type('+key+')')
        await check(preview+'?.querySelector('+JSON.stringify(selector)+')!=null','不同内容独立排版 '+name)
        assert.equal(await evaluate('document.querySelector(".aes-preview").dataset.mode'),name)
        assert.equal(await evaluate(previewRoot+'.hasAttribute("data-vcp-style")'),false)
        assert.equal(await evaluate(preview+'.querySelector("[data-folio-layer=theme]").textContent'),'')
        await picture(name==='report'?'post-studio':'free-'+name)
      }
      for(const width of [320,390,680,810,1200]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:760,deviceScaleFactor:1,mobile:false})
        for(const [key,name,selector] of modes){
          await click('.aes-samples button:nth-of-type('+key+')')
          await check(preview+'?.querySelector('+JSON.stringify(selector)+')!=null',name+' '+width)
          const dims=await evaluate('(()=>{const r='+previewRoot+';return [r.clientWidth,r.scrollWidth,...[...document.querySelectorAll(".aes-panel,.aes-detail,.aes-preview,.aes-head,.aes-footbar,.aes-preview-head")].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)]})()')
          assert(dims[0]>0 && dims[1]<=dims[0]+1 && dims.length===2,JSON.stringify({width,name,dims}))
          if(width===390)await picture(name==='report'?'post-studio-narrow':'narrow-'+name,name!=='report')
        }
      }
      await send('Emulation.clearDeviceMetricsOverride')
      assert.equal((await state()).style,'')
      await click('.aes-list [data-slug="bento-grid"]')
      await click('.aes-head [aria-label="字体管理"]')
      await check('!!document.querySelector(".aes-font-entry")','字体列表')
      await evaluate('(()=>{const e=document.querySelector(".aes-fontlist input");e.value="文楷";e.dispatchEvent(new Event("input",{bubbles:true}))})()')
      await check('document.querySelector(".aes-fontlist")?.innerText.includes("LXGWWenKaiGBLite-Regular-Subset.woff2")','按中文名查找内置文楷')
      await click('.aes-font-entry[title="LXGWWenKaiGBLite-Regular-Subset.woff2"]')
      await check('document.querySelector(".aes-fonts textarea")?.style.fontFamily.includes("FolioSample")','实际加载文楷并预览')
      await click('.aes-head [aria-label="返回风格库"]')
      await click('.aes-list [data-slug="apple-minimal"]')
      await click('[title="复制此风格并编辑"]')
      await check('!!document.querySelector(".aes-modal .aes-input")','副本')
      assert.deepEqual(await evaluate('[...document.querySelectorAll(".aes-appearance [data-setting]")].map(el=>el.value)'),['apple-minimal','sans','soft','25','28','22'])
      await evaluate('(()=>{const el=document.querySelector("[data-setting=radius]");el.value=16;el.dispatchEvent(new Event("input",{bubbles:true}));el.scrollIntoView({block:"center"});el.closest(".aes-modal-body").scrollTop-=19})()')
      const draftNode='document.getElementById("vcp-draft-preview")'
      await check('getComputedStyle('+draftNode+').borderRadius==="16px"','编辑圆角实时预览')
      assert.equal(await evaluate('getComputedStyle(document.querySelector("#vcp-preview")).borderRadius'),'22px')
      await click('.aes-draft .aes-samples button:last-child')
      await check(draftNode+'.dataset.mode==="article"','编辑器文字预览')
      await click('.aes-draft .aes-samples button:first-child')
      await check(draftNode+'.dataset.mode==="report"','编辑器数据预览')
      await picture('editor',true)
      await click('.aes-sw-color')
      await check('!!document.querySelector(".aes-picker")','调色器')
      await click('.aes-picker-swatch')
      await click('.aes-picker-ok')
      assert.equal(await evaluate('!!document.querySelector(".aes-picker")'),false)
      await check('getComputedStyle('+draftNode+').getPropertyValue("--vcp-paper")==="#F7F2EB"','编辑调色即时预览')
      const draftCSS=await evaluate('document.querySelector(".aes-draft style").textContent')
      assert.equal((await state()).style,'')
      for(const width of [320,390,810,850,1200]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:760,deviceScaleFactor:1,mobile:false})
        await wait(75)
        if(width<850) await click('.aes-toggle-preview')
        await check(draftNode+'.offsetWidth>0','小屏预览')
        const overflow=await evaluate('[...document.querySelectorAll(".aes-modal-panel,.aes-editor,.aes-modal-foot,.aes-draft,.aes-draft .aes-preview,.aes-draft .aes-samples")].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth])')
        assert.deepEqual(overflow,[],'编辑器宽度 '+width+' '+JSON.stringify(overflow))
        if(width===390)await picture('draft-narrow',true)
        if(width<850) await click('.aes-toggle-preview')
        await check('document.querySelector(".aes-modal-body").offsetWidth>0','返回编辑')
        assert.equal(await evaluate('document.querySelector("[data-setting=radius]").value'),'16')
      }
      await send('Emulation.clearDeviceMetricsOverride')
      const searchFont = name => evaluate(`(()=>{const box=document.querySelector(".aes-modal .aes-fontcat-search");box.value=${JSON.stringify(name)};box.dispatchEvent(new Event("input",{bubbles:true}))})()`)
      await searchFont('宋体')
      await check('[...document.querySelectorAll(".aes-modal .aes-fontcat-menu-item")].some(e=>e.offsetHeight&&e.innerText==="宋体 · SimSun")','按中文名查找 Windows 宋体')
      await searchFont('黑体')
      await check('[...document.querySelectorAll(".aes-fontcat-menu-item")].some(e=>e.offsetHeight&&e.innerText.includes("NotoSansCJKsc-"))','按中文名查找内置黑体')
      await click('.aes-modal .aes-fontcat-menu-item')
      await check('!!document.querySelector(".aes-modal .aes-chip-x")','添加字体')
      await click('.aes-modal .aes-chip-x')
      await check('!document.querySelector(".aes-modal .aes-chip")','移除字体')
      await click('.aes-modal .aes-field-label')
      await click('.aes-modal .aes-btn-primary')
      await check('!!document.querySelector(".aes-style[aria-pressed=true] small")','个人副本')
      assert.equal((await state()).style,'')
      assert((await evaluate('document.querySelector(".aes-detail h2").innerText')).includes('副本'))
      assert.deepEqual(await evaluate('(()=>{const e=document.querySelector(".aes-preview");const s=getComputedStyle(e);return [e.dataset.layout,s.getPropertyValue("--vcp-radius"),s.getPropertyValue("--vcp-paper")]})()'),['apple-minimal','16px','#F7F2EB'])
      assert.equal(await evaluate('document.querySelector(".aes-detail style").textContent'),draftCSS.replaceAll('#vcp-draft-preview','#vcp-preview'))
      console.log('✓ 草稿实时预览、窄屏切换和保存后的全部样式一致')
      const actualWidth=await evaluate('innerWidth')
      const failures=[]
      for(const width of [320,390,680,810,1200]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:760,deviceScaleFactor:1,mobile:false})
        await wait(130)
        const issues=await evaluate('[...document.querySelectorAll(".aes-panel,.aes-sidebar,.aes-detail,.aes-preview,.aes-head,.aes-footbar,.aes-kicker,.aes-lines,.aes-lead,.aes-report")].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth])')
        if(issues.length)failures.push({width,issues})
        if(width===390)await picture('narrow',true)
      }
      await send('Emulation.clearDeviceMetricsOverride')
      assert.equal(await evaluate('innerWidth'),actualWidth)
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]})
      await click('.aes-list [data-slug="linear-dark"]')
      await picture('dark',true)
      await send('Emulation.setEmulatedMedia',{features:[]})
      await click('.aes-list [data-slug="porcelain-data"]')
      assert.deepEqual(failures,[])
      console.log('✓ 六种新风格、文字预览、确认应用、三种自由设计预览、字体检索、保存个人副本与五种窗口宽度')
    }
    if (!studio) await click('.aes-list [data-slug="porcelain-data"]')
    const before = await evaluate('document.querySelectorAll(".aes-grid .aes-op-btn").length')
    assert(before>=2)
    await click('[title="复制此风格并编辑"]')
    await check('!!document.querySelector(".aes-modal .aes-title")','模板副本')
    assert.equal(await evaluate('document.querySelector(".aes-modal .aes-title").textContent'),'复制美学风格')
    await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))')
    await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))')
    assert.equal(await evaluate('!!document.getElementById("dsh-folio-aes-viewer")'),false)
    console.log('✓ 通过 DSH RPC 打开风格库和内置风格副本，退出时不写文件')
  }
  if (studio) {
    await submit('把三天完成的任务数作比较。')
    await check('document.querySelectorAll(".vcp-tools").length===3','第三张卡片完成')
    const probe=(await readFile(env.VCP_STYLE_PROBE,'utf8')).trim().split('\n').map(line=>JSON.parse(line))
    assert.equal(probe.at(-1).free,true)
    assert.equal(probe.at(-1).active,true)
    assert.equal(probe.at(-1).forced,false)
    assert.equal(probe.at(-1).styled,false)
    await check('folioAll(".week [data-folio-fill]").length===3','自写样式保留原生图形')
    assert.equal(await evaluate('getComputedStyle(folio(".week [data-folio-fill]")).backgroundColor'),'rgb(164, 60, 34)')
    assert.equal(await evaluate('folioAll(".week")[2].getRootNode().querySelector("[data-folio-layer=theme]").textContent'),'')
    await check('!folioHost(folio(".week [data-folio-fill]")).closest("[data-streaming=true]")','数据卡生成结束')
    await evaluate('folioHost(folio(".week [data-folio-fill]")).scrollIntoView({block:"center",behavior:"instant"})')
    await picture('free-message',true)
    const palette='[...folioAll(".week")].map(el=>getComputedStyle(el).backgroundColor)'
    const expected=['rgb(242, 247, 246)','rgb(22, 23, 29)','rgb(255, 250, 242)']
    await check(palette+'.join() === '+JSON.stringify(expected.join()),'读取卡片风格')
    assert.deepEqual(await evaluate(palette),expected)
    await evaluate('document.querySelectorAll(".vcp-kind")[2].click()')
    await check('!!document.querySelector(".vcp-picker [data-personal]")','新保存的个人风格出现在单卡菜单')
    await click('.vcp-picker [data-personal="apple-minimal-copy"]')
    await check('document.querySelectorAll(".vcp-kind")[2].innerText.includes("副本")','历史卡片套用个人副本')
    assert.equal(await evaluate('getComputedStyle(folioAll("#vcp-root")[2]).getPropertyValue("--vcp-radius")'),'16px')
    assert.equal((await state()).style,'')
    await evaluate('document.querySelectorAll(".vcp-kind")[2].click()')
    await click('.vcp-picker button')
    await check(palette+'.join() === '+JSON.stringify(expected.join()),'切回原始样式')
    console.log('✓ 保存的个人风格可在历史消息上试用，保留默认偏好')
    if(reader&&!blocksOnly) {
      await tab('对话')
      await check('document.querySelectorAll(".vcp-tools").length===3','对话页三张卡片')
      await check(palette+'.join() === '+JSON.stringify(expected.join()),'读取卡片风格')
      assert.deepEqual(await evaluate(palette),expected)
      await tab('阅读')
    }
    await send('Page.reload',{ignoreCache:true})
    if(reader)await tab('阅读')
    await check('document.querySelectorAll(".vcp-tools").length===3','重启后三张卡片')
    await check(palette+'.join() === '+JSON.stringify(expected.join()),'读取卡片风格')
    assert.deepEqual(await evaluate(palette),expected)
    await submit('请整理一份故障处置记录，说明服务是否已经恢复。')
    await check('document.querySelectorAll(".vcp-tools").length===4 && folioAll(".incident ol time").length===3 && !folioHost(folio(".incident")).closest("[data-streaming=true]")','自由设计的状态时间线')
    await submit('请把这篇随笔排成一页，保留原来的文字。')
    const originals='folioAll(".essay article svg").length===1 && folioAll(".incident ol time").length===3 && folioAll(".week [data-folio-fill]").length===3'
    await check('document.querySelectorAll(".vcp-tools").length===5 && '+originals,'随笔、状态与数据同时呈现')
    await check('!!folio(".essay article p+p")&&!folioHost(folio(".essay")).closest("[data-streaming=true]")','随笔生成结束')
    await evaluate('folioHost(folio(".essay")).scrollIntoView({block:"center",behavior:"instant"})')
    await picture('free-content',true)
    if(reader) {
      await tab('对话')
      await check(originals,'对话中的三种原创布局')
      await tab('阅读')
      await check(originals,'阅读中的三种原创布局')
    }
    const probes=(await readFile(env.VCP_STYLE_PROBE,'utf8')).trim().split('\n').map(line=>JSON.parse(line))
    assert(probes.slice(-3).every(x=>x.protocol&&x.active&&x.free&&!x.styled&&!x.forced))
    assert.equal((await state()).style,'')
    console.log('✓ 自由设计提示进入模拟请求，'+(reader?'双视图':'对话视图')+'保留旧卡、手选预设及三种自写排版')
  }
  if (actions) {
    // Mixed replies can change height while code highlighting and image
    // loading finish. Recheck the hit target after scrolling, before pressing.
    const followup="[...folioAll('.week .followup')].at(-1)"
    const pressFollowup = async () => {
      await evaluate(followup+".scrollIntoView({block:'center',behavior:'instant'})")
      await press(followup)
    }
    const pending = 'document.querySelector(".vcp-confirm p")?.textContent==="查看后续任务"'
    const confirm = 'document.querySelector(".vcp-confirm button:last-child")'
    const cancel = 'document.querySelector(".vcp-confirm button:first-child")'
    await evaluate("folio('.week .followup').click()")
    await wait(260)
    assert(!await evaluate("document.body.innerText.includes('查看后续任务')"))
    await pressFollowup()
    await check(pending, '快捷回复展示待发内容')
    await evaluate(confirm + '.click()')
    await wait(300)
    assert.ok(await evaluate(pending), '脚本点击不能确认发送')
    await press(cancel)
    await check('!document.querySelector(".vcp-confirm")', '取消待发')
    assert.equal(await evaluate("folioAll('.week .followup').length"), 1)
    await pressFollowup()
    await check(pending, '二次触发仍须确认')
    await press(confirm)
    await check("!document.querySelector('.vcp-confirm') && document.body.innerText.includes('查看后续任务')",'确认后发出一条模拟回复')
    await check("folioAll('.week .followup').length===2",'第二张卡片')
    await wait(1500)
    await evaluate('document.querySelector("[data-composer-input]").focus()')
    await send('Input.insertText',{text:'保留这份草稿'})
    await wait(200)
    await pressFollowup()
    await check(pending, '草稿存在时也显示快捷回复预览')
    await press(confirm)
    await check('!!document.querySelector(".vcp-confirm [role=alert]")', '草稿存在时拒绝代发')
    await press(cancel)
    assert.equal(await evaluate("folioAll('.week .followup').length"), 2)
    assert.equal(await evaluate('document.querySelector("[data-composer-input]").innerText.trim()'),'保留这份草稿')
    console.log('✓ '+(reader?'阅读页':'对话页')+'按钮须手动确认发送，取消或已有草稿时不覆盖也不代发')
  }
  assert.deepEqual(await evaluate('window.failures'),[])
}

let host
try {
  await prepare()
  host = await startWeb(dsh, cwd, env)
  const run = saved => withChrome(cdp => withPage(cdp, page => test(host.url, page, saved)))
  const saved = await run()
  if (collection && !reader) {
    assert.ok(saved, '首个浏览器必须写入完整作品库')
    // The first browser profile has been removed. Start a second server process
    // on the same DSH home and open its new login URL in a fresh browser.
    await host.stop()
    host = await startWeb(dsh, cwd, env)
    assert.equal(await run(saved), undefined)
    console.log('FOLIO_SHARED_LIBRARY_PASS=4')
    console.log('✓ DSH 对话 解除关联、取消删除及彻底删除副本，原期次、星标和新会话草稿保持原样')
  }
} finally {
  await host?.stop()
  translator?.close()
  await removeFixture(root)
}
