// Build a portable reference from the same examples tested by CATALOG.
// No script, external fonts, local DSH files or model requests in the result.
import assert from 'node:assert/strict'
import {mkdir, readFile,writeFile} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {builtins,themeCss} from '../../assets/vendor/vcp-themes.js'
import {screenshotDirectory,withChrome,withPage} from './chrome.mjs'

const root=new URL('../../',import.meta.url)
const shots=process.argv.includes('--screenshots') && await screenshotDirectory()
const gallery=new URL('dist/dsh-folio-cards.html',root)
const groups={
  '数据与状态':['porcelain-data','finance-terminal','linear-dark','bento-grid'],
  '文档与决策':['notion-doc','dsh-web','editorial-minimal','wire-news'],
  '产品与阅读':['apple-minimal','warm-minimal','nordic-magazine','header-framing','ink-letter','wabi-sabi'],
  '生活与创意':['maiden-diary','pop-flat','brutalism','cyberpunk-neon','y2k-glass'],
}
const names=Object.keys(groups)
const slugs=Object.values(groups).flat()
assert.deepEqual(slugs.toSorted(),Object.keys(builtins).sort())
const featured=['apple-minimal','linear-dark','nordic-magazine','notion-doc','bento-grid','finance-terminal']
const order=[...new Set([...featured,...slugs])]
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const css=[]
const cards=[]
for (const [i,slug] of order.entries()) {
  const md=await readFile(new URL('styles/'+slug+'.md',root),'utf8')
  const html=/```html\n([\s\S]+?)\n```/.exec(md)?.[1]
  const purpose=/^> - 适用场景：(.+)$/m.exec(md)?.[1]
  assert(html?.startsWith(`<div id="vcp-root" data-vcp-style="${slug}">`) && purpose,slug)
  const id='vcp-msg-'+i
  const v=builtins[slug]
  const group=names.findIndex(key=>groups[key].includes(slug))+1
  css.push(themeCss(slug,id))
  cards.push(`<article data-group="${group}">
  <header><b>${escape(v.label)}</b><span>${[v.accent,v.secondary,v.paper].map(c=>`<i style="background:${c}"></i>`).join('')}</span></header>
  <div class="purpose">${escape(purpose)}</div>
  ${html.replaceAll('vcp-root',id)}
  <details class="source"><summary>查看源码 <code>${slug}</code></summary><pre>${escape(html)}</pre></details>
</article>`)
}

const tabs=['全部',...names].map((label,i)=>`<input type="radio" id="g${i}" name="group" ${i?'':'checked'}>
<label for="g${i}">${label} <span>${i?groups[label].length:slugs.length}</span></label>`)
const page=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
<title>Folio · 画页风格图鉴</title>
<style>
body{margin:0;background:#fafafa;color:#202123;font:15px/1.6 system-ui,sans-serif}
main{width:min(94%,1360px);margin:0 auto;padding:30px 0 52px}
h1{font-size:28px;font-weight:650;letter-spacing:-.025em;margin:0;display:flex;align-items:center;gap:12px}
h1 span{color:#345e51;font:600 15px/1.5 ui-monospace,monospace;border:1px solid #c3d9d0;border-radius:7px;padding:2px 8px}
nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:19px 0 26px}
nav input{position:absolute;opacity:0;width:1px;height:1px}
nav label{cursor:pointer;font-size:14px;font-weight:500;border-radius:9px;padding:6px 13px;background:#efefef;color:#46484b}
nav label span{opacity:.82;font-size:12px;margin-left:3px;font-variant-numeric:tabular-nums}
nav input:checked+label{background:#214a40;color:#fff}
nav input:focus-visible+label,summary:focus-visible{outline:3px solid #5681df;outline-offset:3px}
.board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 30px}
article{min-width:0;display:flex;flex-direction:column}
article>header{display:flex;align-items:center;justify-content:space-between;font-size:16px}
article>header i{box-sizing:border-box;display:inline-block;width:15px;height:15px;border:1px solid #0001;border-radius:50%;margin-left:3px}
.purpose{font-size:13px;color:#575c62;margin:3px 0 14px}
.source{margin-top:auto;padding:13px 0 17px;border-bottom:1px solid #ddd}
.source summary{cursor:pointer;font-size:13px;color:#405a53;min-height:22px}
.source code{float:right;font:12px/22px ui-monospace,monospace;color:#666a70}
.source pre{max-height:350px;overflow:auto;user-select:all;margin-bottom:0;padding:15px;border-radius:9px;background:#19242a;color:#ebf6f8;font:13px/1.6 ui-monospace,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
footer{margin-top:24px;color:#575c62;font-size:13px}
${names.map((name,i)=>`nav:has(#g${i+1}:checked)~.board article:not([data-group="${i+1}"]){display:none}`).join('\n')}
@media(max-width:1100px){.board{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:750px){main{width:90%}.board{display:block}article{margin-top:23px}nav label{padding:6px 10px;font-size:13px}}
${css.join('\n')}
</style></head><body><main>
<h1><span>Folio</span>卡片风格图鉴</h1>
<nav aria-label="按阅读任务筛选">${tabs.join('\n')}</nav>
<div class="board">${cards.join('\n')}</div>
<footer>19 套预设仅供参考和兜底，示例内容均为虚构。展开“查看源码”可复制示例。在 DSH 输入框旁打开“画页”，进入风格库，可启用自由设计或手动指定风格。</footer>
</main></body></html>`
await mkdir(new URL('dist/',root),{recursive:true})
await writeFile(gallery,page)
console.log(fileURLToPath(gallery))
if (shots) {
  await withChrome(cdp=>withPage(cdp,async ({send,evaluate})=>{
    const resize=width=>send('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:false})
    await resize(1440)
    await send('Page.navigate',{url:gallery.href})
    for(let i=0;i<60;i++){
      if(await evaluate('document.readyState==="complete" && !!document.querySelector("footer")')) break
      await delay(50)
    }
    assert.equal(await evaluate('document.querySelectorAll("article").length'),slugs.length)
    await evaluate('document.fonts.ready.then(()=>true)')
    const height=await evaluate('Math.ceil(document.querySelector("article:nth-child(7)").getBoundingClientRect().top)')
    const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1440,height,scale:1}})
    await writeFile(path.join(shots,'gallery.png'),Buffer.from(data,'base64'))
    for(const width of [1440,755,375,300]) {
      await resize(width)
      assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),String(width))
      for(const [i,name] of names.entries()){
        const n=await evaluate(`document.querySelector('[for=g${i+1}]').click();document.querySelectorAll('article').length-[...document.querySelectorAll('article')].filter(el=>!el.offsetHeight).length`)
        assert.equal(n,groups[name].length)
      }
      await evaluate(`document.getElementById('g0').click();document.querySelector('.source').open=true`)
      assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'))
      await evaluate(`document.querySelector('.source').open=false`)
    }
    console.log('✓ 图鉴四组筛选、源码和四种宽度')
  }))
}
