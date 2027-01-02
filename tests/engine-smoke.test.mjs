// Exercise the actual render contract in Chrome. DOMParser, shadow scopes,
// native form state and the CSS cascade are not emulated.
import test from 'node:test'
import assert from 'node:assert/strict'
import {freshOrigin,server} from './browser/serve.mjs'
import {withChrome,withPage} from './browser/chrome.mjs'
import {setTimeout as delay} from 'node:timers/promises'

async function exercise() {
  const {mount,staticCard,describeCard,bindCard}=await import('/dsh-folio/vendor/folio-render.js')
  const catalog=await import('/dsh-folio/vendor/vcp-themes.js')
  const checks=[]
  const ok=(condition,label)=>{if (!condition)checks.push(label)}
  let snapshot
  const host=document.body.appendChild(document.createElement('div'))
  const runtime={call:async()=>({installed:{},aliasMap:{}}),reply:()=>false}
  const surface=mount(host,runtime,s=>snapshot=s)
  const get=s=>host.shadowRoot.querySelector(s)
  const show=async (source,streaming=false,page=false,override='')=>{
    surface.update({source,page,streaming,catalog,override})
    await surface.settle()
    if(snapshot?.failure)throw Error(snapshot.failure)
    return get('#vcp-root')
  }
  const start='<div id="vcp-root" style="background:#0a2540;font-family:NotoSansCJKsc-Regular-Subset,serif"><h3 style="color:#fff">欢迎</h3><details open><summary>记录</summary><input value="初始"></details>'
  const first=await show(start,true)
  const input=get('input')
  input.value='我的输入'
  get('details').open=false
  for(const tail of ['<p>第一段','<p>第一段</p><p>第二段开始','<p>第一段</p><p>第二段开始还在写…</p>','<p>第一段</p><p>第二段开始还在写…</p><div class="foot">尾巴子块</div></div>']){
    ok(await show(start+tail,!tail.endsWith('</div>'))===first,'stream keeps the root '+tail.length)
  }
  ok(get('.foot')?.textContent==='尾巴子块','the last fragment is present')
  ok(input===get('input')&&input.value==='我的输入'&&!get('details').open,'preserve changed native controls')
  ok(!document.getElementById('vcp-root')&&host.shadowRoot.getElementById('vcp-root')===first,'local IDs')
  const other=await show('<div id="vcp-root">另一张卡内容</div>')
  ok(!first.isConnected&&other.textContent==='另一张卡内容','rewrites replace the old tree')
  await show('<!DOCTYPE html><html><head><title>循环小球动画</title><style>body { background:#111 }canvas{border:2px solid #fff}</style></head><body><canvas width="480" height="320"></canvas><script>window.evil=true</script></body></html>',false,true)
  ok(get('canvas')?.width===480&&getComputedStyle(get('canvas')).borderTopWidth==='2px','page canvas')
  ok(!get('script')&&!window.evil&&snapshot.title==='循环小球动画','scripts inactive and page title preserved')
  ok(getComputedStyle(get('.vcp-page-host')).backgroundColor==='rgb(17, 17, 17)','body style '+get('[data-folio-layer=author]').textContent+getComputedStyle(get('.vcp-page-host')).backgroundColor)
  await show('<html><body><canvas></canvas><script>let x=1;',false,true)
  ok(!!get('canvas')&&!get('script'),'interrupted pages')
  await show('<pre class="language-mermaid"><code>flowchart TD\nA[请求] --> B{渲染}\nB -->|是| C[图表]</code></pre>')
  ok(!!get('div.mermaid svg')&&get('.mermaid').textContent.includes('请求'),'Mermaid code block')
  await show('<div id="vcp-root"><iframe src="https://example.invalid/sample" allowfullscreen></iframe><iframe src="javascript:alert(1)"></iframe><iframe srcdoc="wrong"></iframe></div>')
  ok(host.shadowRoot.querySelectorAll('iframe').length===1&&get('iframe')?.sandbox.value===''&&get('iframe').allowFullscreen,'media frames isolated')
  const guarded=await show('<div id="vcp-root"><style>#vcp-root{border-radius:25px}:host{display:none!important} .local{font-size:26px}</style><a href="javascript:alert(1)" onclick="alert(1)">普通</a><button onclick="input(&quot;收录&quot;)">收录</button><i class="local" data-folio-reply="不会触发" onclick="input(&quot;不会发送&quot;)">测试</i></div>')
  ok(!guarded.querySelector('[onclick],[href]')&&get('button')?.dataset.folioReply==='收录'&&!get('.local').hasAttribute('data-folio-reply'),'only fixed replies survive')
  ok(getComputedStyle(guarded).borderRadius==='25px'&&getComputedStyle(host).display==='block'&&getComputedStyle(get('.local')).fontSize==='26px','author styles stay local')
  const bars='<div id="vcp-root"><div data-folio-bars="次">'+['-5','0','15',''].map((v,i)=>'<span data-value="'+v+'">'+i+'</span>').join('')+'</div></div>'
  await show(bars)
  ok(snapshot.theme==='青瓷蓝'&&snapshot.themeState==='ready','bare charts retain the default theme')
  const widths=()=>[...host.shadowRoot.querySelectorAll('[data-folio-fill]')].map(el=>[el.style.left,el.style.width].join('/')).join(',')
  ok(widths()==='0%/25%,25%/0%,25%/75%,25%/0%','signed magnitude and zero baseline '+widths())
  ok(get('[data-folio-value][aria-label]')?.textContent==='—','missing is not zero')
  const before=get('[data-folio-axis]')
  await show(bars,false,false,'linear-dark')
  ok(get('[data-folio-axis]')===before&&snapshot.theme==='Linear 暗色','theme change preserves DOM')
  const noTheme=()=>!snapshot.theme&&!get('[data-folio-layer=theme]').textContent
  for (const decoration of ['<style>#vcp-root{color:#154371}</style>','<p style="font-size:16px">原始数据</p>']) {
    const source=bars.replace('<div data-folio-bars',decoration+'<div data-folio-bars')
    for (const streaming of [true,false]){
      await show(source,streaming)
      ok(noTheme()&&get('[data-folio-fill]'),'custom chart keeps authored CSS '+decoration)
    }
    await show(source.replace('id="vcp-root"','id="vcp-root" data-vcp-style="auto"'))
    ok(snapshot.theme==='青瓷蓝','an explicit fallback still wins')
  }
  const inline=bars.replace('id="vcp-root"','id="vcp-root" STYLE = "--vcp-accent:#795128"').replace('data-folio-bars','data-folio-trend')
  await show(inline)
  ok(noTheme()&&getComputedStyle(get('[data-folio-point]')).backgroundColor==='rgb(121, 81, 40)','inline trend colour')
  await show(inline,false,false,'linear-dark')
  ok(snapshot.theme==='Linear 暗色','personal layout may be temporarily themed')
  await show(inline)
  ok(noTheme()&&get('[data-folio-graph]'),'no implicit fallback after restoring source')
  await show(bars.replace('-5','2').replace('data-folio-bars','data-total="10" data-folio-bars'))
  ok(widths().startsWith('0%/20%,0%/0%,0%/100%')&&get('[data-folio-scale]')?.textContent.includes('超出目标'),'target caps, raw values retained')
  await show('<div data-folio-trend="项"><span data-x="0" data-value="7">甲</span><span>乙</span><span data-x="2" data-value="14">丙</span></div>')
  ok(!get('[data-folio-graph]') && get('[data-folio-readings]')?.open &&
    get('[data-folio-values]')?.textContent === '甲7 项乙缺失丙14 项', 'an omitted reading cannot invent a missing time coordinate')
  await show('<div data-folio-bars="项"><span>只有标签</span><span>没有数值</span></div>')
  ok(!get('[data-folio-plot]') && get('[data-folio-bars]')?.textContent === '只有标签没有数值', 'unmarked content stays intact')
  for(const [html,slug] of [
    ['<progress value="2" max="5"></progress>','porcelain-data'],
    ['<div data-vcp-grid><p>分栏</p><p>状态</p></div>','bento-grid'],
    ['<table><tr><td data-vcp-number>5</td><td data-vcp-number>7</td></tr></table>','finance-terminal'],
    ['<table><tr><td>笔记</td></tr></table>','notion-doc'],
    ['<time>10:00</time><time>10:20</time>','linear-dark'],
    ['<p data-vcp-metric>24</p>','apple-minimal'],
    ['<kbd>Q</kbd>','dsh-web'],
    ['<article><p>正文</p></article>','nordic-magazine'],
    ['<ul><li>清单</li></ul>','notion-doc'],
    ['<p>继续还是暂停</p>','editorial-minimal'],
  ]){
    await show('<div id="vcp-root" data-vcp-style="auto">'+html+'</div>')
    ok(snapshot.theme===catalog.builtins[slug].label,'structural fallback '+slug+' found '+snapshot.theme)
  }
  await show('<div id="vcp-root" data-vcp-style="青瓷蓝"><h2>直接点名</h2></div>')
  ok(snapshot.theme==='青瓷蓝'&&getComputedStyle(get('#vcp-root')).backgroundColor==='rgb(247, 242, 235)','explicit style by name')
  await show('<div id="vcp-root"><p>无标识的卡片</p></div>')
  ok(!snapshot.theme&&snapshot.themeState==='none'&&!getComputedStyle(get('#vcp-root')).getPropertyValue('--vcp-accent'),'unmarked card keeps original styles')
  const unmapped='<div id="vcp-root" data-vcp-style="unknown-theme">测试</div>'
  surface.update({source:unmapped,page:false,streaming:false,override:''})
  await surface.settle()
  ok(snapshot.themeState==='unavailable'&&!snapshot.theme,'missing catalog is retryable')
  await show(unmapped)
  ok(snapshot.themeState==='unknown'&&!snapshot.theme,'unknown preset is distinct from a missing catalog')
  surface.update({source:unmapped,page:false,streaming:false,override:'',catalog,personal:{label:'未匹配风格',css:'p{color:red}'}})
  await surface.settle()
  ok(snapshot.themeState==='ready'&&snapshot.theme==='未匹配风格','user names cannot masquerade as a failed load')
  const linked = '<div id="vcp-root" data-folio-issue="12"><h2 data-folio-bind="issue">未知期号</h2>'+
    '<div data-folio-bars="件" data-folio-metric="数量" data-folio-key="first" data-folio-aggregate="sum">'+
    '<span data-value="2.00" data-previous="1.9">甲</span><span data-value="" data-previous="9">乙</span></div>'+
    '<div data-folio-trend="％" data-folio-metric="比例" data-folio-aggregate="sum">'+
    '<span data-value="27" data-previous="22">甲</span><span data-value="18">乙</span></div>'+
    '<b data-folio-bind="sum" data-folio-for="first">旧总量</b>'+
    '<i data-folio-bind="delta" data-folio-for="first"></i>'+
    '<output data-folio-bind="value" data-folio-for="first" data-folio-item="甲">旧值</output>'+
    '<em data-folio-bind="item-change" data-folio-for="比例" data-folio-item="甲"></em>'+
    '<p data-folio-bind="sum" data-folio-for="比例">不可相加</p>'+
    '<span id="ambiguous" data-folio-bind="max">未选图</span>'+
    '<span id="unknown" data-folio-bind="constructor" data-folio-for="first">普通文字</span>'+
    '<div id="nonleaf" data-folio-bind="sum" data-folio-for="first"><strong>保留层级</strong></div></div>'
  await show(linked)
  ok(get('h2').textContent==='第 12 期' && get('b[data-folio-bind]').textContent==='2' && get('[data-folio-bind="delta"]').textContent==='+0.1',
    'visible issue, total, and paired decimal change share the same raw data')
  ok(get('output').textContent==='2.00' && get('em').textContent==='比上期多 5 个百分点',
    'row identity, raw precision and percentage points')
  ok(get('p').textContent==='不可相加' && get('#ambiguous').textContent==='未选图' &&
    get('#unknown').textContent==='普通文字' && get('#nonleaf strong').textContent==='保留层级',
    'reject invalid totals, ambiguous charts, inherited object names and non-leaves')
  const summary=describeCard(linked,false)
  ok(summary.title==='第 12 期' && summary.charts.length===2 &&
    summary.charts[0].rows[1].value===null && summary.charts[0].rows[1].previous===9,
    'directory and editor observe the same issue and missing values')
  const conflict=staticCard(linked.replace('data-folio-metric="比例"','data-folio-key="first"'),false)
  ok(conflict.querySelector('b').textContent==='旧总量' && bindCard(conflict).size===1,
    'a repeated chart key cannot bind a conclusion by DOM position')
  const material=staticCard('<div id="vcp-root"><style>#vcp-root .archived{display:none}</style>'+
    '<section class="archived"><div data-folio-bars="封"><span data-value="98">旧报价</span></div></section>'+
    '<b style="visibility:hidden">隐藏备注</b><div aria-hidden="true">私人草稿</div>'+
    '<svg aria-hidden="true"><path d="M0 0L2 2"/></svg>'+
    '<div data-folio-bars="封" data-folio-aggregate="sum"><span data-value="5">本期</span></div>'+
    '<output data-folio-bind="sum">待计算</output></div>',false,true)
  ok(!/旧报价|隐藏备注|私人草稿/.test(material.textContent) && material.querySelector('svg path') &&
    material.querySelector('output').textContent==='5','hidden panels are removed before quote and template binding')
  const clean=staticCard('<div id="vcp-root"><style>.sky{color:red}.drop{background:url(https://example.invalid/private)}</style>'+
    '<div style="background:url(https://example.invalid/cover)"><img src="https://example.invalid/photo"></div>'+
    '<svg><defs><linearGradient id="ink"></linearGradient></defs><path fill="url(#ink)" d="M0 0L2 2"/></svg>'+
    '<textarea>输入值</textarea><button onclick="input(&quot;发送文字&quot;)">操作</button><iframe src="https://example.invalid"></iframe></div>',false)
  ok(!/example\.invalid|输入值|发送文字|data-folio-reply|iframe/.test(clean.outerHTML) &&
    clean.querySelector('path')?.getAttribute('fill')==='url(#ink)' && clean.querySelector('style').textContent.includes('.sky'),
    'static source removes external references and actions, retaining local vector paint and safe CSS')
  await show('<html><head><style>html > body{background:#abc}.body{color:#123} :root [data-body]{font-size:23px} @media (min-width:1px){body .local{line-height:30px}}</style></head><body><b class="body local" data-body>文档</b></body></html>',false,true)
  const inner=getComputedStyle(get('.body'))
  ok(getComputedStyle(get('#vcp-root')).backgroundColor==='rgb(170, 187, 204)'&&inner.color==='rgb(17, 34, 51)'&&inner.fontSize==='23px'&&inner.lineHeight==='30px','class names, attributes and nested rules survive whole-page scoping')
  await show('<html><head><style>html,body{background:#123} canvas{border:',true,true)
  ok(getComputedStyle(get('#vcp-root')).backgroundColor==='rgb(17, 34, 51)','partial page stylesheet stays scoped')
  surface.destroy()
  ok(!host.shadowRoot.firstChild,'clean teardown')
  return checks
}

test('isolated surface, streaming, controls, safe pages, diagrams and signed charts', async () => {
  const url = (await freshOrigin())+'/__delay?ms=0'
  try {
    await withChrome(cdp=>withPage(cdp,async({send,evaluate})=>{
      await send('Page.navigate',{url})
      for(let i=0;i<80;i++){
        await delay(20)
        if(await evaluate('document.readyState==="complete"&&location.href==='+JSON.stringify(url)))break
      }
      assert.deepEqual(await evaluate('('+exercise.toString()+')()'),[])
    }))
  }finally {server.close();server.closeAllConnections()}
})
