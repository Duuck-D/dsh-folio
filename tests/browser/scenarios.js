/* global CARD_PLAIN, React, ReactDOM, __H, __boot, __health, __scrollTo, __wait, fakeCtx, registrations, renderMessage, renderReadingMessage, verdict */
// These tests mount the registered component, so hooks and load races run as in DSH.
function vendorFiles() {
  return performance.getEntriesByType('resource').filter(r=>r.name.includes('/dsh-folio/vendor/'))
    .map(r=>({name:new URL(r.name).pathname.split('/').pop(), bytes:r.decodedBodySize}))
}
async function until(check, timeout=3500) {
  const start = performance.now()
  while (!check()) {
    if (performance.now()-start >= timeout) throw new Error('等待超时 ' + String(check))
    await __wait(25)
  }
}
async function idle(off) {
  await __boot()
  renderMessage(off ? CARD_PLAIN : '普通文本\n\n' + '\x60\x60\x60js\nx = a<b\n\x60\x60\x60','settled')
  await __wait(600)
  const resources = vendorFiles()
  const text = document.getElementById('mount').textContent
  return verdict({
    '无渲染资源请求': resources.length === 0,
    '关闭时没有接管消息': document.getElementById('dsh-folio-toggle').dataset.active===String(!off) &&
      !document.querySelector('[data-folio-mount]'),
    '原文未被截断': off ? text===CARD_PLAIN : text.endsWith('x = a<b\n\x60\x60\x60'),
    '不写入浏览器偏好，也不采用旧的渲染开关': off ? localStorage.length===1 && localStorage.getItem('dsh.dsh-folio.render')==='1' : !localStorage.length,
  },{resources,text})
}

async function duplicates() {
  await __boot()
  const messages = [0,1,2].map(i=>React.createElement(__H.captured, {key:i,
    node:{id:'node'+i,data:{blocks:[{kind:'text',text:CARD_PLAIN}],status:'settled'}}}))
  document.getElementById('scroller').scrollTop=2900
  __H.reactRoot=ReactDOM.createRoot(document.getElementById('mount'))
  __H.reactRoot.render(React.createElement(React.Fragment,null,messages))
  await __wait(800)
  const cards=__health().cards
  const ids=cards.map(c=>c.id)
  const resources=vendorFiles()
  return verdict({
    '相同内容有三个独立的作用域': ids.length===3 && new Set(ids).size===3,
    '仅发起一次引擎请求': resources.filter(r=>r.name==='folio-render.js').length===1,
    '普通卡无需公式、图表或色板引擎': resources.length===1,
    '样式正确': cards.every(c=>c.bg==='rgb(10, 100, 10)'),
  },{ids,resources})
}

async function late() {
  await __boot()
  renderMessage('历史占位','settled')
  await __wait(100)
  renderMessage(CARD_PLAIN,'settled')
  await __wait(650)
  return verdict({'同一条已完成消息补到正文后可加载卡片':__health().cardCount===1},__health())
}

async function styleIsolation() {
  await __boot()
  const probe=document.createElement('span')
  probe.className='outside'
  probe.textContent='outer'
  document.body.appendChild(probe)
  const before=getComputedStyle(probe).color
  const card='<div id="vcp-root" style="--mark-color:#102030"><style>.outside{color:var(--mark-color,#aa2200)} .outside b {font-size:22px}</style><p class="outside"><b>inner</b></p></div>'
  renderMessage(card,'settled')
  await __wait(700)
  const inner=folio('.outside')
  const outside=getComputedStyle(probe).color
  const inside=inner && getComputedStyle(inner).color
  return verdict({
    '卡片类名不污染宿主':outside===before,
    '行内 CSS 变量名保留':inside==='rgb(16, 32, 48)',
    '局部样式表有效':inner && getComputedStyle(inner.querySelector('b')).fontSize==='22px',
  },{before,outside,inside})
}
var additionalScenarios = { IDLE:()=>idle(false), OFF:()=>idle(true), DUP:duplicates, LATE:late, STYLE:styleIsolation }
for (const name of ['REPLYCONFIRM','SESSIONPROFILE','VAULTCLIENTS']) {
  additionalScenarios[name] = async () => (await import('/h/permissions.mjs'))[name]()
}

async function settings() {
  const button = () => document.getElementById('dsh-folio-toggle')
  if(!button()){
    const root = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    root.render(React.createElement(registrations.get('conversation.input.left').comp))
  }
  await until(button)
  button().click()
  return name => document.querySelector('[role=switch][aria-label="'+name+'"]')
}
async function reader() {
  await __boot()
  const key='dsh-better-display.block'
  const {desc}=registrations.get(key)
  const owner = {source:'assistant',streaming:false,block:{kind:'text',text:CARD_PLAIN}}
  const passes = [{source:'user'}, {source:'tool'}, {block:{kind:'reasoning',text:CARD_PLAIN}},
    {block:{kind:'text',text:'正文\n~~~html\n'+CARD_PLAIN+'\n~~~'}},
    {block:{kind:'text',text:'只是说明 <div id="vcp-root"> 特殊格式'}},
    {block:{kind:'text',text:'普通回答'}}, {block:null}, {liveText:true}, {presentation:{liveText:true}},
    {block:{kind:'text',text:'导语\n'+CARD_PLAIN+'\n结语'}},
    ...['```html\n'+CARD_PLAIN+'\n```','<!doctype html>\n<html>\n'+CARD_PLAIN+'\n</html>',
      '表格\n|列|值|\n|---|---|\n|甲|3|','<div id="vcp-root">未结束'].map(text=>({block:{kind:'text',text}}))]
  const passthrough=passes.every(p=>desc.select({...owner,...p})===null)
  const matched=desc.select(owner)
  __scrollTo(2900)
  const mount=document.getElementById('mount')
  renderReadingMessage('导语\n'+CARD_PLAIN+'\n结语','settled')
  await until(()=>folio('.t',mount))
  const once=mount.querySelectorAll('[data-reader-text] [data-folio-mount] [data-vcp-card]').length===1 && mount.innerText.includes('导语') && mount.innerText.includes('结语')
  const sw=await settings()
  const rendered=()=>sw('渲染 HTML')
  rendered().click()
  await __wait(80)
  const off=!__H.captured && !registrations.has(key) && rendered().ariaChecked==='false' &&
    mount.textContent==='导语\n'+CARD_PLAIN+'\n结语' && !folio('.t',mount)
  rendered().click()
  await __wait(350)
  const on=!!__H.captured && registrations.has(key) && rendered().ariaChecked==='true' && !!folio('.t',mount)
  __H.reactRoot.unmount()
  __H.dispose()
  // React commits the unmounted popover on the next microtask.
  await until(()=>registrations.size===0 && !rendered())
  return verdict({
    '保留独立卡片入口': !!matched && matched.length===1 && !registrations.has('conversation.chat.node'),
    '不接管阅读正文或混排消息':passthrough,
    '前后文字和单张卡片':once,
    '关闭时注销阅读入口':off,
    '再次打开无需重新加载':on,
    '卸载时释放注册并关闭面板':registrations.size===0 && !rendered(),
  },{once,off,on})
}

async function readerFlow() {
  await __boot()
  const h=React.createElement, checks={}
  const mount=document.getElementById('mount')
  const anchor=()=>mount.querySelector('[data-folio-mount]')
  const prefix=[{kind:'text',text:'先前的一段'},{kind:'reasoning',text:CARD_PLAIN},{kind:'image'}]
  const image=h('div',{'data-slot':'dsh-better-display.block','data-plugin':'dsh-better-display'},
    h('button',{id:'original-image'},'图片'))
  const head=h('pre',{key:'head'},h('code',null,CARD_PLAIN))
  const card='<div id="vcp-root"><input value="初始"><details><summary>更多</summary>说明</details></div>'
  const text='~~~html\n'+CARD_PLAIN+'\n~~~\n\n'+card+'\n\n正文\n\n'+CARD_PLAIN
  const draw=async(shown,status='running',motion=true)=>{
    const n=text.indexOf(card)
    const words=shown.slice(0,card.length).match(/.{1,6}/g)||[]
    const parts=motion?words.map((word,i)=>h('span',{key:i,'data-reader-word':'','data-source-start':n+i*6},word)):[shown.slice(0,card.length)]
    const children=[head,'\n',...parts,shown.slice(card.length)]
    renderReadingMessage(text,status,{prefix,before:[image],start:2,shown:n+shown.length,children})
    await __wait(55)
  }
  await draw(card.slice(0,10))
  const code=mount.querySelector('code'), original=mount.querySelector('#original-image')
  checks['只收到标签开头时保留字面文本']=!anchor()&&mount.textContent.includes(card.slice(0,10))
  await draw(card.slice(0,-6))
  await until(()=>folio('input'))
  const saved=anchor(), control=folio('input')
  control.value='保留'
  folio('details').open=true
  checks['逐字动画只挂在词节点外侧']=!!saved&&!saved.closest('[data-reader-word]')&&
    !mount.querySelector('[data-reader-word] [data-folio-mount]')&&mount.querySelector('[data-reader-word]').textContent===''
  await draw(card,'settled')
  checks['显示进度落后时仍按流式处理']=!!saved.querySelector('[data-streaming]')&&folio('input')===control
  const all=card+'\n\n正文\n\n'+CARD_PLAIN
  await draw(all,'settled')
  await until(()=>folio('.t'))
  await draw(all,'settled',false)
  checks['动效转为普通文字后保留两卡、输入、展开项和先前图片']=anchor()===saved&&folio('input')===control&&
    control.value==='保留'&&folio('details').open&&original===mount.querySelector('#original-image')&&
    code===mount.querySelector('code')&&code.textContent===CARD_PLAIN&&folioAll('#vcp-root').length===2&&
    !mount.querySelector('[data-streaming]')&&mount.innerText.includes('正文')
  renderReadingMessage(card,'settled',{visible:false})
  await until(()=>!saved.isConnected)
  checks['回收阅读行移除预览及消息订阅']=!anchor()&&!folio('input')&&!__H.readerListeners.size
  renderReadingMessage(card,'settled')
  await until(()=>folio('input'))
  checks['重新展开不会沿用已卸载的输入']=folio('input').value==='初始'&&!folio('details').open
  __H.reactRoot.unmount()
  return verdict(checks)
}

async function readerGuard() {
  await __boot()
  const h=React.createElement, checks={}
  const mount=document.getElementById('mount')
  const view=async(text,options={},status='settled')=>{
    renderReadingMessage(text,status,options)
    await __wait(60)
  }
  const marked=()=>mount.querySelector('[data-folio-mount]')
  const source='原文\n'+CARD_PLAIN
  const translated='译后的普通正文\n'+CARD_PLAIN
  await view(source,{transform:'final',children:[translated]})
  await until(()=>folio('.t'))
  checks['翻译后的正文保留，未改动的卡片仍显示']=mount.innerText.includes('译后的普通正文')&&!mount.innerText.includes('原文')
  const changed=translated.replace('probe-card','translated-card')
  await view(source,{transform:'final',children:[changed]})
  checks['翻译改动 HTML 时不渲染替换内容']=!marked()&&mount.textContent===changed
  const unfinished=CARD_PLAIN.slice(0,-6)
  await view(unfinished,{},'running')
  await until(()=>folio('.t'))
  await view(unfinished,{},'interrupted')
  checks['中断未闭合卡片还原源码']=!marked()&&mount.textContent===unfinished
  await view(unfinished,{transform:'live'},'interrupted')
  checks['译文仍在更新也不能恢复被中断的临时预览']=!marked()&&mount.textContent===unfinished
  for(const [label,opts] of [
    ['第三方提供方',{owner:'custom-reader'}],['思考块',{kind:'reasoning'}],
    ['来源错位',{start:1}],['来源缺少分块',{prefix:[{kind:'image'}]}],
    ['不能作为卡片的代码',{children:h('pre',null,h('code',null,source))}],
    ['不能作为卡片的引用',{children:h('blockquote',null,source)}],
    ['不能作为卡片的转义示例',{children:h('p',null,source)}],
    ['嵌套交互元素',{children:h('span',{'data-reader-word':'','data-source-start':'0'},h('button',null,source))}],
  ]){
    await view(source)
    await until(()=>folio('.t'))
    await view(source,opts)
    checks[label+'保留内容且不留旧卡']=!marked()&&!folio('.t')&&mount.textContent===source
  }
  await view(source)
  await until(()=>folio('.t'))
  __H.dispose()
  await until(()=>!marked())
  checks['卸载恢复完整的阅读正文并释放订阅']=mount.textContent===source&&!__H.readerListeners.size
  __H.reactRoot.unmount()
  return verdict(checks)
}

async function readerSiblings() {
  await __boot()
  const h=React.createElement, checks={}, mount=document.getElementById('mount')
  const style='<div id="vcp-root"><style>\n  .aa{}\n\n  .bb{color:#099}\n</style></div>'
  const opaque='<div id="vcp-root"><style>\n\n    .aa{}\n</style></div>'
  const parts=['<div id="vcp-root"><style>\n  .aa{}','\n',h('p',{key:'s'},'.bb{color:#099}\n</style></div>')]
  const code=h('pre',{key:'code'},h('code',null,'.aa{}'))
  const body=['<div id="vcp-root"><style>','\n',code,'\n','</style></div>']
  const view=async(text,children)=>{
    renderReadingMessage(text,'settled',{children})
    await __wait(110)
  }
  await view([style,opaque,CARD_PLAIN].join('\n\n'),[...parts,'\n',...body,'\n',CARD_PLAIN])
  await until(()=>folioAll('#vcp-root').length===2)
  const native=mount.querySelector('pre code')
  checks['代码控件将中间块分开时仅前后两卡挂载']=native.textContent==='.aa{}'&&
    !native.closest('[data-folio-mount]')&&!!folio('.t')
  mount.querySelector('[data-action=source]').click()
  await until(()=>mount.querySelector('.vcp-source'))
  checks['段首被折叠的空格沿用原始卡片源码']=mount.querySelector('.vcp-source').textContent===style
  mount.querySelector('[data-action=source]').click()
  await view([CARD_PLAIN,CARD_PLAIN,style].join('\n\n'),[CARD_PLAIN,'\n',code,'\n',...parts])
  checks['同文卡片缺少一份时不猜位置，后面的独立卡仍可见']=!folio('.t')&&
    folioAll('#vcp-root').length===1&&mount.querySelector('pre code')===native
  await view([CARD_PLAIN,style].join('\n\n'),[...parts,'\n',CARD_PLAIN])
  checks['显示顺序与原文不符时不挂载']=!mount.querySelector('[data-folio-mount]')
  const form='<div id="vcp-root"><input value="初始"></div>'
  const tail='<div id="vcp-root"><b class="last">末卡</b></div>'
  const changed=CARD_PLAIN.replace('probe-card','edited-card')
  const display=async(original,shown)=>{
    renderReadingMessage(original.join('\n\n'),'settled',{transform:'final',children:[shown.join('\n\n')]})
    await __wait(110)
  }
  const original=[form,CARD_PLAIN,tail]
  await display(original,original)
  await until(()=>folio('input')&&folio('.last')&&folio('.t'))
  const field=folio('input'),last=folio('.last')
  field.value='保留'
  await display(original,[form,changed,tail])
  checks['译文只改写中间卡时保留前后卡与输入']=field===folio('input')&&last===folio('.last')&&
    field.value==='保留'&&folioAll('#vcp-root').length===2&&!folio('.t')&&mount.textContent.includes('edited-card')
  await display(original,original)
  checks['取消改写后只恢复中间卡']=field===folio('input')&&last===folio('.last')&&field.value==='保留'&&
    !!folio('.t')&&folioAll('#vcp-root').length===3
  await display([form,CARD_PLAIN],[changed,form])
  checks['译文错位不能把第一张卡移到第二张的位置']=!mount.querySelector('[data-folio-mount]')
  await display([form,form,tail],[changed,form,tail])
  checks['同文卡有一张被改写时只挂载位置明确的末卡']=!folio('input')&&!!folio('.last')&&
    mount.querySelectorAll('[data-folio-mount]').length===1
  const indent=n=>'<div id="vcp-root">\n'+' '.repeat(n)+'<b class="line">正文</b>\n</div>'
  await display([indent(1),indent(2),tail],[indent(1),indent(3),tail])
  checks['相似卡中仅一张被改缩进，前后卡仍按原位显示']=folioAll('.line').length===1&&
    !!folio('.last')&&mount.textContent.includes(indent(3))
  await display([indent(2),indent(2),tail],[indent(0),indent(2),tail])
  checks['同文卡的缩进被改动时不猜位置，独立末卡仍可见']=!folio('.line')&&!!folio('.last')&&
    mount.textContent.includes(indent(0))&&mount.textContent.includes(indent(2))
  __H.reactRoot.unmount()
  return verdict(checks)
}
async function readerFrame() {
  await __boot()
  const h=React.createElement, mount=document.getElementById('mount')
  const card='<div id="vcp-root"><h2>运行次数</h2><script>parent.postMessage({readerProbe:true},"*")</script></div>'
  let runs=0
  const count=e=>{if(e.data?.readerProbe)runs++}
  window.addEventListener('message',count)
  const show=async (multi,content='译文第二段')=>{
    const paragraphs=[h('p',{key:'intro'},'导语'),'\n']
    if(multi)paragraphs.push(h('p',{key:'extra'},content),'\n')
    renderReadingMessage('导语\n\n'+card,'settled',{transform:'final',children:[...paragraphs,card]})
    await __wait(120)
  }
  await show(false)
  await until(()=>mount.querySelector('.vcp-run button'))
  mount.querySelector('.vcp-run button').click()
  await until(()=>runs===1)
  const frame=mount.querySelector('iframe'), peer=frame.contentWindow
  await show(true)
  const extra=mount.querySelector('p+p')
  const ordered=!!extra&&(extra.compareDocumentPosition(frame)&Node.DOCUMENT_POSITION_FOLLOWING)!==0
  await show(false)
  await __wait(220)
  const stable=frame===mount.querySelector('iframe')&&frame.contentWindow===peer
  const markdown=mount.querySelector('.fixture_markdown')
  Object.defineProperty(markdown,'moveBefore',{value:undefined,configurable:true})
  const summary=h('strong',null,'32')
  await show(true,['三天共完成 ',summary,' 项'])
  const inserted=mount.querySelector('p+p')
  const follows=!!inserted && inserted.innerHTML==='三天共完成 <strong>32</strong> 项' &&
    !!(inserted.compareDocumentPosition(frame)&Node.DOCUMENT_POSITION_FOLLOWING)
  await show(false)
  await show(true,h('button',null,'宿主按钮'))
  const control=mount.querySelector('p button')
  const untouched=!!control && !!(frame.compareDocumentPosition(control)&Node.DOCUMENT_POSITION_FOLLOWING)
  await show(false)
  const legacy=frame===mount.querySelector('iframe')&&frame.contentWindow===peer&&runs===1
  delete markdown.moveBefore
  mount.querySelector('[data-folio-mount]').remove()
  await until(()=>mount.querySelector('.vcp-run button'))
  const cleared=!mount.querySelector('iframe')&&runs===1
  window.removeEventListener('message',count)
  __H.reactRoot.unmount()
  return verdict({'译文重排后卡片仍在正文后面':ordered,'单次授权不因相邻译文增减而重复执行':stable&&runs===1,
    '缺少原位移动时新增的译文仍在交互卡前':follows,'不挪动含宿主控件的段落':untouched,
    '不支持原位移动时原有脚本不重跑':legacy,'宿主移除挂载点后不沿用单次授权':cleared},{runs,stable})
}

// The Reader tracks an entire answer, even when it contains many lazy cards.
// Its sticky lanes publish their measured sizes, including wrapped summaries.
async function readerMobile() {
  const meta = document.head.appendChild(document.createElement('meta'))
  meta.name = 'viewport'
  meta.content = 'width=device-width, initial-scale=1'
  await __boot()
  const port = document.querySelector('#scroller')
  port.style.overflowAnchor = 'none'
  port.lastElementChild.style.height = '100px'
  const checks = {}, positions = {}
  const cards = Array.from({length:32}, (_,i) =>
    '<div id="vcp-root" style="height:490px"><h2>卡位 '+(i+1)+'</h2></div>')
  __H.reactRoot = ReactDOM.createRoot(document.querySelector('#mount'))
  renderReadingMessage(cards.join('\n\n'), 'settled')
  const list = () => [...port.querySelectorAll('.vcp-row')]
  await until(() => list().length === cards.length)
  const rows = list(), target = rows[15], last = rows.at(-1)
  const body = target.closest('[data-reader-body]')
  body.setAttribute('data-reader-anchor', '')
  body.style.cssText = '--reader-toolbar-height:40px;--reader-status-height:40px;--reader-summary-height:52px'
  for (const row of rows) row.parentElement.style.paddingBottom = '64px'
  const lanes = document.body.appendChild(document.createElement('div'))
  lanes.style.cssText='position:fixed;inset:0 0 auto;height:133px;z-index:10'
  const top = row => row.getBoundingClientRect().top
  const place = row => {port.scrollTop += top(row)-158}
  const hit = row => {
    const button = row.querySelector('[data-action=source]')
    if (!button) return false
    const r = button.getBoundingClientRect()
    return button.contains(document.elementFromPoint(r.left+r.width/2, r.top+r.height/2))
  }
  await __wait(130)
  checks['触屏窄视口按需加载'] = innerWidth===375 && matchMedia('(pointer:coarse)').matches && !folio('h2')
  place(target)
  positions.start=top(target)
  await until(() => folio('h2',target))
  await __wait(180)
  positions.cold=top(target)
  checks['上方占位批量展开后仍读到同一张卡']=Math.abs(positions.cold-positions.start)<2 && hit(target)

  // Reproduce a layout change above a card without resizing the target.
  place(target)
  await until(()=>folio('h2',rows[14]))
  await __wait(90)
  const resize = (i,h) => {folio('#vcp-root', rows[i]).style.height=h+'px'}
  const before=top(target)
  resize(14,650)
  await __wait(100)
  positions.reflow=top(target)
  checks['同一回答上方的卡片增高时补足位移']=Math.abs(positions.reflow-before)<2
  const untouched=port.scrollTop
  resize(16,630)
  await __wait(100)
  checks['不为下方卡片移动阅读页']=port.scrollTop===untouched
  const selection = getSelection()
  selection.selectAllChildren(target.querySelector('.vcp-kind'))
  resize(14,630)
  await __wait(100)
  checks['选中阅读页文字时不干预滚动']=!selection.isCollapsed && port.scrollTop===untouched
  selection.removeAllRanges()

  // While DSH collapses the desktop sidebar the port briefly has the
  // phone's width minus the still-open panel. Only the final reflow counts.
  place(target)
  await __wait(100)
  const width=port.style.width, previous=port.scrollTop, y=top(target)
  await new Promise(resolve=>requestAnimationFrame(()=>{
    port.style.width='108px'
    resize(14,860)
    requestAnimationFrame(()=>{
      positions.squeeze=port.scrollTop-previous
      port.style.width=width
      resize(14,670)
      resolve()
    })
  }))
  await __wait(170)
  positions.column=top(target)
  checks['不按侧栏收起时的临时窄列修正滚动']=Math.abs(positions.squeeze)<2
  checks['列宽稳定后只计入上方卡片实际增高']=Math.abs(positions.column-y)<2 &&
    Math.abs(port.scrollTop-previous-40)<2

  // Ordinary width changes need their correction before the next paint.
  await new Promise(resolve=>requestAnimationFrame(()=>{
    port.style.width='328px'
    resize(14,830)
    requestAnimationFrame(()=>{
      positions.rotation=top(target)
      port.style.width=width
      resize(14,670)
      resolve()
    })
  }))
  await __wait(150)
  checks['正常旋转时下一帧即可读到同一位置']=Math.abs(positions.rotation-y)<2 && Math.abs(top(target)-y)<2

  // DSH gives the horizontal scrollbar a non-zero thickness. Toggling it
  // inside a resize delivery would resize the row again in the same cycle.
  const style = document.head.appendChild(document.createElement('style'))
  style.textContent = '.vcp-surface::-webkit-scrollbar{width:6px;height:6px}'
  const surface = target.querySelector('[data-vcp-card]')
  const wide = folio('h2',target)
  wide.style.width = '790px'
  resize(15,510)
  await until(()=>surface.hasAttribute('data-folio-wide'))
  surface.scrollLeft=60
  checks['超宽内容只横向滚动卡内区域']=surface.scrollLeft>0 && port.scrollWidth===port.clientWidth
  wide.style.width=''
  resize(15,490)
  await until(()=>!surface.hasAttribute('data-folio-wide'))
  checks['恢复窄内容后移除卡内滚动条']=surface.scrollWidth<=surface.clientWidth+1
  style.remove()

  document.querySelector('#dsh-folio-toggle').click()
  await until(()=>document.querySelector('[data-action=directory]'))
  document.querySelector('[data-action=directory]').click()
  const item=()=>[...document.querySelectorAll('.fd-item')].find(n=>n.ariaLabel==='卡位 16')
  await until(item)
  item().querySelector('[data-dir=source]').click()
  await until(()=>target.hasAttribute('data-folio-origin') && top(target)>=133 && hit(target))
  positions.jump=top(target)
  checks['原文操作栏避开阅读页三层吸顶区']=positions.jump>=133 && positions.jump<175 && hit(target)
  port.dispatchEvent(new Event('touchstart',{bubbles:true}))
  port.scrollTop+=96
  const manual=port.scrollTop
  resize(15,530)
  await __wait(700)
  checks['手指接管后不再拉回原文']=Math.abs(port.scrollTop-manual)<2
  document.querySelector('.vcp-return .vcp-quiet').click()
  await until(()=>!document.querySelector('.vcp-return'))

  place(last)
  await until(()=>folio('h2',last))
  await __wait(180)
  place(last)
  const shell=last.querySelector('.vcp-shell'), oldHeight=last.offsetHeight
  positions.beforeFull=top(last)
  shell.requestFullscreen=()=>Promise.reject(new Error('use fallback'))
  shell.querySelector('[data-action=expand]').click()
  await until(()=>shell.classList.contains('vcp-full'))
  checks['全屏降级时保留原卡占位']=Math.abs(last.offsetHeight-oldHeight)<2
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  await until(()=>!shell.classList.contains('vcp-full'))
  await __wait(120)
  positions.back=top(last)
  checks['退出末张全屏不丢失工具栏']=Math.abs(positions.beforeFull-positions.back)<2 && hit(last)
  place(last)
  const source = shell.querySelector('[data-action=source]')
  source.click()
  await until(()=>shell.querySelector('.vcp-source'))
  positions.source=top(last)
  source.click()
  await until(()=>!shell.querySelector('.vcp-source'))
  await __wait(100)
  positions.preview=top(last)
  checks['末张长卡切换短源码后回到原位']=Math.abs(positions.beforeFull-positions.source)<2 &&
    Math.abs(positions.beforeFull-positions.preview)<2 && hit(last)

  // The source may have been opened while the preview was in the top layer.
  shell.querySelector('[data-action=expand]').click()
  await until(()=>shell.classList.contains('vcp-full'))
  source.click()
  await until(()=>shell.querySelector('.vcp-source'))
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  await until(()=>!shell.classList.contains('vcp-full'))
  await __wait(120)
  positions.inlineSource=top(last)
  source.click()
  await until(()=>!shell.querySelector('.vcp-source'))
  await __wait(100)
  positions.inlinePreview=top(last)
  checks['在全屏里打开源码再退出仍保留原卡位']=Math.abs(positions.beforeFull-positions.inlineSource)<2 &&
    Math.abs(positions.beforeFull-positions.inlinePreview)<2 && hit(last)

  // An earlier card in the same answer can grow while comparison is suspended.
  const traceAndReturn=async height=>{
    if (!item()) {
      document.querySelector('#dsh-folio-toggle').click()
      await until(()=>document.querySelector('[data-action=directory]'))
      document.querySelector('[data-action=directory]').click()
      await until(item)
    }
    item().querySelector('[data-dir=compare]').click()
    await until(()=>document.querySelector('.fd-base'))
    document.querySelector('[data-dir=compare]').click()
    const dialog=()=>document.querySelector('.vcp-comparison[open]')
    await until(dialog)
    document.querySelector('[data-compare-action=source-a]').click()
    await until(()=>target.hasAttribute('data-folio-origin') && folio('#vcp-root',target))
    await __wait(130)
    resize(15,height)
    await __wait(130)
    document.querySelector('.vcp-return button').click()
    await until(dialog)
    document.querySelector('[data-compare-action=close]').click()
    await until(()=>!document.querySelector('.vcp-comparison'))
    await __wait(150)
  }
  positions.beforeTrace=top(last)
  await traceAndReturn(725)
  positions.returned=top(last)
  checks['对比回溯期间前文变高仍返回原卡']=Math.abs(positions.beforeTrace-positions.returned)<2
  // A full screen of prose between cards has no visible Folio row.
  const prose=document.createElement('p')
  prose.textContent='正文段落。'.repeat(480)
  last.parentElement.before(prose)
  port.scrollTop+=top(prose)+800
  await __wait(120)
  positions.prose=top(prose)
  const inText=top(prose)<0 && prose.getBoundingClientRect().bottom>innerHeight
  await traceAndReturn(940)
  positions.proseBack=top(prose)
  checks['两张卡之间整屏正文也能返回原段落']=inText && Math.abs(positions.proseBack-positions.prose)<2
  prose.remove()
  // The Reader already adjusts scrollTop when a previous answer changes.
  // A large collapse inside the current answer, however, still needs us.
  port.lastElementChild.style.height='2200px'
  await until(()=>folio('#vcp-root',rows[30]))
  place(last)
  await __wait(100)
  const here=top(last)
  resize(30,1620)
  await __wait(120)
  resize(30,490)
  await __wait(120)
  positions.collapse=top(last)
  checks['当前回答收缩超过一屏仍保留阅读位置']=Math.abs(positions.collapse-here)<2
  port.scrollTop+=body.getBoundingClientRect().bottom+80
  await __wait(120)
  const end=body.getBoundingClientRect().bottom
  resize(30,220)
  port.scrollTop-=270
  await __wait(120)
  positions.previous=body.getBoundingClientRect().bottom
  checks['上一轮回答收缩不重复补偿宿主位移']=Math.abs(positions.previous-end)<2
  checks['未移动外层页面或改变宿主滚动策略']=scrollY===0 && port.style.overflowAnchor==='none'
  __H.reactRoot.unmount()
  return verdict(checks,positions)
}

async function readerLandscape() {
  const meta = document.head.appendChild(document.createElement('meta'))
  meta.name = 'viewport'
  meta.content = 'width=device-width, initial-scale=1'
  await __boot()
  const port = document.querySelector('#scroller')
  port.style.cssText='position:fixed;inset:76px 0 0;height:auto;border:0;overflow-anchor:none'
  const overlay = (tag,css) => {
    const el=document.body.appendChild(document.createElement(tag))
    el.style.cssText='position:fixed;z-index:10;'+css
    return el
  }
  // The DSH composer and follow button float above the transcript. At 360px
  // high just 22px remain between the sticky summary and the composer.
  overlay('div','inset:0 0 auto;height:208px')
  const composer=overlay('div','inset:auto 16px 30px;height:100px')
  composer.setAttribute('data-composer-card','')
  const follow=overlay('button','right:32px;bottom:145px;width:35px;height:35px')
  const hit=(el,dy=0)=>{
    const r=el.getBoundingClientRect()
    return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2+dy))
  }
  const html='<div id="vcp-root" style="height:480px"><h2>横屏阅读</h2></div>'
  renderReadingMessage(html,'settled')
  await until(()=>folio('h2'))
  const row=port.querySelector('.vcp-row')
  row.closest('[data-reader-body]').style.cssText='margin:0 32px;--reader-toolbar-height:40px;--reader-status-height:40px;--reader-summary-height:52px'
  document.querySelector('#dsh-folio-toggle').click()
  await until(()=>document.querySelector('[data-action=directory]'))
  document.querySelector('[data-action=directory]').click()
  await until(()=>document.querySelector('[data-dir=source]'))
  document.querySelector('[data-dir=source]').click()
  await until(()=>row.hasAttribute('data-folio-origin') && document.querySelector('.vcp-return'))
  await __wait(180)
  const controls=[...row.querySelectorAll('.vcp-bar button')]
  const buttons=[...document.querySelectorAll('.vcp-return button')]
  const covered=controls.filter(el=>!hit(el)).map(el=>el.dataset.action||el.className)
  const checks={
    '横屏原文的风格、复用和七个工具均可点按':controls.length===9 && !covered.length,
    '横屏工具图标上沿与下沿均可点按':controls.every(el=>hit(el,-8)&&hit(el,8)),
    '横屏返回和关闭控件可点按':buttons.length===2 && buttons.every(el=>hit(el)),
    '不遮挡宿主回到底部按钮和输入区':hit(follow) && hit(composer),
    '卡片与阅读页没有横向溢出':port.scrollWidth===port.clientWidth && row.scrollWidth<=row.clientWidth+1,
  }
  buttons.at(-1).click()
  await until(()=>!document.querySelector('.vcp-return'))
  __H.reactRoot.unmount()
  return verdict(checks,{covered,viewport:[innerWidth,innerHeight]})
}
// Kept for a future adapter test pass. Never register these in the active
// page runner, including when a fixture URL is opened directly.
const pausedReaderScenarios = {
  READER:reader, READERFLOW:readerFlow, READERGUARD:readerGuard, READERSIBLINGS:readerSiblings,
  READERFRAME:readerFrame, READERMOBILE:readerMobile, READERLANDSCAPE:readerLandscape,
}

function scriptHost(audience = () => ({blocked:false,libraryId:'library-a'})) {
  fakeCtx.connection={rpc:{call:async (_,method,payload)=>{
    if(method==='get-state')return {value:{render:true,aesthetic:false}}
    if(method==='set-state')return {value:payload}
    if(method==='reuse-access')return {value:await audience(payload.sessionId)}
    if(method==='vault-read')return {value:{entries:[],revision:0}}
    throw Error('Unexpected method: '+method)
  }}}
}

async function trust() {
  const ordinary={blocked:false,libraryId:'library-a'}
  let policy=()=>ordinary
  scriptHost(id=>id==='test-chat'?policy():{blocked:true})
  localStorage.setItem('dsh.dsh-folio.trusted','1')
  await __boot()
  const card='<div id="vcp-root"><div style="height:240px">脚本示例</div><script>try{parent.__unsafe="changed"}catch(e){input("隔离生效")}</script></div>'
  const mount=document.getElementById('mount')
  renderMessage(card,'settled')
  await until(()=>mount.querySelector('[data-vcp-card]'))
  const inert=!mount.querySelector('script,iframe')&&!folio('script,iframe') && !window.__unsafe
  const sw=await settings()
  renderMessage(card,'running')
  await __wait(120)
  sw('可信模式').click()
  await __wait(100)
  const pending=!mount.querySelector('iframe')
  renderMessage(card,'interrupted')
  await __wait(100)
  const interrupted=!mount.querySelector('iframe')
  renderMessage(card,'settled')
  await until(()=>mount.innerText.includes('隔离生效'))
  const frame=mount.querySelector('iframe')
  const sandbox=frame.getAttribute('sandbox')
  await until(()=>frame.offsetHeight>=240)
  const height=frame.offsetHeight
  window.postMessage({vcp:'size',height:1962},'*')
  await __wait(80)
  const size=frame.offsetHeight===height
  const confirmation=mount.innerText.includes('确认发送')
  mount.querySelector('.vcp-run button').click()
  await until(()=>folio('#vcp-root'))
  const paused=folio('#vcp-root')
  document.activeElement?.blur()
  __scrollTo(0)
  await __wait(1150)
  __scrollTo(2900)
  await __wait(200)
  const pausedOffscreen=paused.isConnected&&!mount.querySelector('iframe')&&mount.innerText.includes('仅运行此卡')
  const rpc=fakeCtx.connection.rpc
  delete fakeCtx.connection.rpc
  renderMessage(card.replace('脚本示例','主机不可达'),'settled')
  await until(()=>folio('#vcp-root')?.innerText.includes('主机不可达'))
  await __wait(100)
  const offline=!mount.querySelector('iframe')
  fakeCtx.connection.rpc=rpc
  // Hold a fresh host check. No script may inherit the previous card's
  // approval, including while the new audience has not been determined.
  let resolve
  policy=()=>new Promise(done=>{resolve=done})
  renderMessage(card.replace('脚本示例','核验中'),'settled')
  await until(()=>resolve&&folio('#vcp-root')?.innerText.includes('核验中'))
  const waiting=!mount.querySelector('iframe')
  resolve({blocked:true})
  await __wait(130)
  const denied=!mount.querySelector('iframe')
  mount.querySelector('.vcp-run button').click()
  await until(()=>mount.querySelector('iframe'))
  const local=mount.innerText.includes('停止运行')
  mount.querySelector('.vcp-run button').click()
  await until(()=>folio('#vcp-root')?.innerText.includes('核验中'))
  mount.querySelector('[data-action=refresh]').click()
  await __wait(120)
  const stopped=!mount.querySelector('iframe') && mount.innerText.includes('仅运行此卡')
  sw('可信模式').click()
  await until(()=>!mount.querySelector('iframe')&&folio('#vcp-root')?.innerText.includes('核验中'))
  return verdict({
    '主机不可达时不继承页面授权':offline,
    '默认脚本关闭，不能通过本地存储预先授权':inert,
    '流式脚本不执行':pending,
    '中断不执行':interrupted,
    '完成后在没有同源权限的沙箱运行':sandbox==='allow-scripts' && !window.__unsafe,
    '消息按来源校验并自适应高度':size && height>=240,
    '发送需要单独确认':confirmation,
    '核验中与主机判定为受限时不继承页面授权':waiting&&denied,
    '受限会话保留单卡明确授权':local,
    '可信模式下手动停止后离屏再返回仍不运行':pausedOffscreen,
    '停止后局部刷新不会重新运行脚本':stopped,
    '关闭可信模式恢复静态显示':folio('#vcp-root')?.innerText.includes('核验中') && !mount.querySelector('script'),
  },{height,sandbox})
}

async function media() {
  window.mermaid=Object.freeze({id:'host-diagrams'})
  window.katex=Object.freeze({id:'host-math'})
  await __boot()
  const mount=document.getElementById('mount')
  const prices='<p class="prices">Q1 营收 $12.4M，Q2 增至 $18.9M</p><table><tr><td>$19</td><td>$49</td></tr>'+
    '<svg><text>$10 - $20 $$x$$</text></svg><code>$n$</code>'
  renderMessage('<div id="vcp-root">'+prices+'</div>','settled')
  await until(()=>folio('.prices',mount))
  const noMath=!vendorFiles().some(f=>f.name==='folio-math.js')&&!document.querySelector('[data-folio-math]')
  const graph='<pre><code class="language-mermaid">graph LR\nA-->B\nclick A "https://example.org/guide"</code></pre>'
  const explicit='<p class="explicit">$$\\text{price $x$}$$ 和 \\(\\text{price $y$}\\)</p>'
  const text='<div id="vcp-root">'+prices+explicit+graph+'</div>'
  const inline='<div id="vcp-root"><p class="inline">原价 $19，现价 $9，公式 $x^2$</p><p class="tight">$19，折后$x$</p>'+graph+'</div>'
  renderMessage(text+'\n'+inline,'settled')
  await until(()=>folioAll('svg[id^="mermaid"]',mount).length===2 && folioAll('.katex',mount).length===4,12000)
  const ids=[...folioAll('svg[id^="mermaid"]',mount)].map(el=>el.id)
  await until(()=>mount.querySelectorAll('[data-folio-risk]').length===2)
  const links=folioAll('.mermaid svg a',mount)
  const renderer=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/folio-render.js')).name)
  const host=document.createElement('div')
  const preview=renderer.mount(host,{},()=>{},{readOnly:true,collect(){}})
  preview.update({source:text,page:false,streaming:false,override:''})
  await preview.settle()
  const svg=host.shadowRoot.querySelector('.mermaid svg')
  const readOnly=!!svg?.querySelector('path')&&[...svg.querySelectorAll('a')].every(a=>
    !a.hasAttribute('href')&&!a.hasAttribute('xlink:href')&&!a.hasAttribute('target'))
  preview.destroy()
  const names=vendorFiles().map(file=>file.name)
  const diagramFiles=vendorFiles().filter(f=>/^folio-(?:diagrams|[A-Za-z0-9]{8})\.js$/.test(f.name))
  const diagramBytes=diagramFiles.reduce((n,v)=>n+v.bytes,0)
  return verdict({
    '流程图按需加载且模块不重复':diagramBytes>100000 && diagramBytes<800000&&diagramFiles.length<=4&&diagramFiles.length===new Set(diagramFiles.map(f=>f.name)).size,
    '宿主全局库保持原样':window.mermaid?.id==='host-diagrams'&&window.katex?.id==='host-math'&&window.renderMathInElement===undefined,
    '双图各自有 SVG id':new Set(ids).size===2,
    '双卡公式渲染':folioAll('.katex',mount).length===4,
    '行间和显式行内公式内部的美元符保持原样':folioAll('.explicit annotation',mount).map(el=>el.textContent).join('|')==='\\text{price $x$}|\\text{price $y$}',
    '金额、跨单元格、SVG 和代码不触发公式加载':noMath,
    '同卡混排仅渲染公式':folio('.prices',mount).textContent==='Q1 营收 $12.4M，Q2 增至 $18.9M'&&
      folio('svg text',mount).textContent==='$10 - $20 $$x$$'&&folio('.inline .katex',mount)?.textContent.includes('x')&&
      folio('.inline',mount).textContent.startsWith('原价 $19，现价 $9，公式 ')&&
      folio('.tight',mount).textContent.startsWith('$19，折后')&&folio('.tight .katex',mount)?.textContent.includes('x'),
    '图表外链使用新窗口并提示':links.length===2&&links.every(a=>a.getAttribute('href')==='https://example.org/guide'&&
      a.getAttribute('target')==='_blank'&&a.getAttribute('rel')==='noopener noreferrer')&&mount.textContent.includes('点击外部链接'),
    '只读图表保留绘图并移除链接':readOnly,
    '每个依赖请求一次':['folio-diagrams.js','folio-math.js'].every(n=>names.filter(k=>k===n).length===1),
  },{ids,names,diagramBytes})
}

async function retry() {
  await __boot()
  await fetch('/__fail-engine-once')
  const mount=document.getElementById('mount')
  renderMessage(CARD_PLAIN,'settled')
  await until(()=>mount.querySelector('details'))
  const preserved=mount.querySelector('pre').textContent===CARD_PLAIN
  mount.querySelector('button').click()
  await until(()=>folio('.t',mount))
  return verdict({'失败保留源代码':preserved,'重试后只显示一张卡片':folioAll('.t',mount).length===1}, {resources:vendorFiles()})
}

async function stream() {
  await __boot()
  const mount=document.getElementById('mount')
  const open='<div id="vcp-root"><style>#vcp-root .n{color:#128345}</style><span class="n">1</span>'
  renderMessage(open,'running')
  await until(()=>folio('.n',mount))
  const id=mount.querySelector('[data-vcp-card]').dataset.vcpCard
  const samples=['<span class="n">','<span class="n">2</span>','<span class="n">2</span></div>']
  const ids=[]
  for (const extra of samples) {
    renderMessage(open+extra,'running')
    await __wait(70)
    ids.push(mount.querySelector('[data-vcp-card]')?.dataset.vcpCard)
  }
  renderMessage(open+samples.at(-1)+'\n后文','settled')
  await until(()=>mount.innerText.includes('后文'))
  ids.push(mount.querySelector('[data-vcp-card]')?.dataset.vcpCard)
  const visible=mount.innerText+folio('#vcp-root').innerText
  const color=getComputedStyle(folio('.n',mount)).color
  renderMessage(CARD_PLAIN,'settled')
  await until(()=>folio('.t',mount))
  return verdict({
    '从流式到结束 id 稳定':ids.every(i=>i===id),
    '没有样式文本泄漏':visible.includes('12') && !visible.includes('color'),
    '样式在流式结束后仍有效':color==='rgb(18, 131, 69)',
    '重写消息清除旧内容':!folio('.n',mount) && !mount.innerText.includes('后文'),
  },{id,ids,visible,color})
}
async function page() {
  await __boot()
  const mount=document.getElementById('mount')
  const before=getComputedStyle(document.body).backgroundColor
  const source='<!DOCTYPE html><html><head><style>body{background:#eeddcc} h2{color:#543210}</style></head><body><h2>整页标题</h2><script>window.__oops=1</script></body></html>'
  const samples=[source,source.replace('<body>','<body>\n'+CARD_PLAIN+'\n'),
    '```html\n'+CARD_PLAIN+'\n```', '<div class="demo">原样</div>', CARD_PLAIN.slice(0,-6)]
  const checks={}
  for(const [i,text] of samples.entries()){
    renderMessage(text,'settled')
    await until(()=>mount.textContent===text)
    checks['按原文展示 '+i]=!folio('#vcp-root')&&!mount.querySelector('iframe,script,.vcp-tools')
  }
  return verdict({...checks,
    '宿主背景保留':before===getComputedStyle(document.body).backgroundColor,
    '未加载画页渲染资源':vendorFiles().length===0,
    '脚本没有在宿主中执行':!window.__oops,
  })
}
Object.assign(additionalScenarios,{TRUST:trust,MEDIA:media,RETRY:retry,STREAM:stream,PAGE:page})

async function download() {
  await __boot()
  let blob, filename
  const oldURL=URL.createObjectURL
  URL.createObjectURL=function(b){blob=b;return oldURL.call(this,b)}
  HTMLAnchorElement.prototype.click=function(){filename=this.download}
  const html='<div id="vcp-root"><h1>我的卡片</h1><p class="sample">本地内容</p><script>parent.testSent=true</script><style>.sample{color:rgb(103, 55, 27)}</style></div><style>.sample{color:pink!important}</style><script>parent.outside=true</script>'
  renderMessage(html,'settled')
  const card=()=>folio('.sample')
  await until(card)
  document.querySelector('#mount [data-action=html]').click()
  await until(()=>blob && filename)
  const text=await blob.text()
  const iframe=document.body.appendChild(document.createElement('iframe'))
  iframe.srcdoc=text
  await until(()=>iframe.contentDocument.querySelector('.sample'))
  const item=iframe.contentDocument.querySelector('.sample')
  const color=iframe.contentWindow.getComputedStyle(item).color
  const originalName=filename
  renderMessage('<div id="vcp-root"><h1>NUL.本期: 报告</h1></div>','settled')
  await until(()=>folio('h1')?.textContent==='NUL.本期: 报告')
  document.querySelector('#mount [data-action=html]').click()
  await until(()=>filename!==originalName)
  const exported=new DOMParser().parseFromString(await blob.text(),'text/html')
  return verdict({
    '静态单卡附带画页代码许可及适用范围':hasCodeNotice(iframe.contentDocument) && hasCodeNotice(exported),
    '文件名来自标题':originalName==='我的卡片.html',
    'Windows 文件名避开设备名，文档标题及卡片内容保留原文':filename==='_NUL.本期 报告.html'&&exported.title==='NUL.本期: 报告'&&exported.querySelector('h1')?.textContent===exported.title,
    '下载的 HTML 独立打开有内容':item.innerText==='本地内容',
    '导出保留内部样式，根外样式和脚本不属于卡片':color==='rgb(103, 55, 27)'&&!text.includes('pink!important')&&!text.includes('parent.outside'),
    '未授权脚本不随文件导出':!text.includes('testSent') && !window.testSent,
  },{filename,color})
}
async function updateMedia() {
  await __boot()
  const mount=document.getElementById('mount')
  function show(a,b) {
    renderMessage('<div id="vcp-root"><p>$$'+a+'^2$$</p><div class="mermaid">graph LR\n'+a+'-->'+b+'</div></div>','settled')
  }
  show('a','b')
  await until(()=>folio('.katex',mount) && folio('.mermaid svg',mount),8000)
  show('c','d')
  await until(()=>folio('.katex',mount)?.textContent.includes('c') && folioAll('.mermaid svg .node',mount).length===2,8000)
  const math=folio('.katex',mount)?.textContent
  const diagram=[...folioAll('.mermaid svg .node',mount)].map(el=>el.textContent.trim()).join('')
  renderMessage(CARD_PLAIN,'settled')
  await __wait(250)
  return verdict({
    '修改已完成回答后公式更新':math?.includes('c'),
    '修改已完成回答后图表更新':diagram==='cd',
    '替换媒体卡无异常':!!folio('.t',mount),
  },{math,diagram:diagram?.slice(-42),tail:mount.innerText.slice(0,70)})
}
async function svgIds() {
  await __boot()
  const mount=document.getElementById('mount')
  const card=color=>'<div id="vcp-root"><svg width="100" height="60" viewBox="0 0 100 60"><defs><linearGradient id="shade"><stop offset="0" stop-color="'+color+'"/></linearGradient></defs><rect width="100" height="60" fill="url(#shade)" stroke-width="0"/></svg></div>'
  renderMessage(card('red')+'\n'+card('blue'),'settled')
  await until(()=>folioAll('rect',mount).length===2)
  const ids=[...folioAll('linearGradient',mount)].map(el=>el.id)
  const refs=[...folioAll('rect',mount)].map(el=>el.getAttribute('fill'))
  return verdict({
    '同名渐变仅作用于所在卡片':ids.length===2&&folioAll('rect').every((r,i)=>r.getRootNode().getElementById('shade').querySelector('stop').getAttribute('stop-color')===['red','blue'][i]),
    '引用指向本卡图形资源':ids.every((id,i)=>refs[i]==='url(#'+id+')')
  },{ids,refs})
}
Object.assign(additionalScenarios,{DOWNLOAD:download,UPDATE:updateMedia,SVG:svgIds})

// Intercept downloads only in this disposable tab. Decode the real PNG and inspect pixels;
// a Blob with a PNG filename alone does not prove that the card was rendered.
function captureFiles(){
  const files=[]
  const blobs=new Map()
  const original=URL.createObjectURL
  URL.createObjectURL=function(b){
    const href=original.call(this,b)
    blobs.set(href,b)
    return href
  }
  HTMLAnchorElement.prototype.click=function(){ files.push({filename:this.download,blob:blobs.get(this.href)}) }
  return files
}
async function pixels(blob){
  const bitmap=await createImageBitmap(blob)
  const canvas=document.createElement('canvas')
  canvas.width=bitmap.width
  canvas.height=bitmap.height
  const c=canvas.getContext('2d', { willReadFrequently: true })
  c.drawImage(bitmap,0,0)
  bitmap.close()
  return {
    width: canvas.width,
    height: canvas.height,
    read: (x, y) => [...c.getImageData(x, y, 1, 1).data].join(','),
    rows: height => c.getImageData(0, 0, canvas.width, Math.ceil(height)).data,
  }
}

// Inspect all pixels of the first card. Different font metrics move the sea
// below a fixed half-height crop, and sparse sampling can miss thin waves.
function whaleArtwork(image, height = image.height) {
  const data = image.rows(height)
  let whale = 0, moon = 0, waves = 0, opaque = 0
  let moonLeft = image.width, moonRight = -1
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] !== 255) continue
    opaque++
    const rgb = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]
    if (rgb === 0x77dcff) whale++
    if (rgb === 0xffe69d) {
      moon++
      const x = (i / 4) % image.width
      moonLeft = Math.min(moonLeft, x)
      moonRight = Math.max(moonRight, x)
    }
    if (rgb === 0x60c6da) waves++
  }
  // Each solid fill should cover at least one row's worth of opaque pixels.
  const visible = Math.min(whale, moon, waves) >= image.width
  const moonX = moon ? (moonLeft + moonRight + 1) / 2 : null
  return { whale, moon, moonX, waves, opaque, visible }
}

async function tools() {
  await __boot()
  const files=captureFiles()
  let copied
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{copied=text}}})
  const sample='<div id="vcp-root" style="height:100px;background:#166552"><h2 style="margin:0">静态卡</h2><script>parent.__shouldNever=true</script></div>'
  const mount=document.querySelector('#mount')
  renderMessage(sample+'\n'+CARD_PLAIN,'settled')
  await until(()=>mount.querySelectorAll('[data-vcp-card]').length===2)
  const one=mount.querySelector('.vcp-shell')
  const two=mount.querySelectorAll('.vcp-shell')[1]
  const click=id=>one.querySelector('[data-action='+id+']').click()
  const old=one.querySelector('[data-vcp-card]')
  const sibling=two.querySelector('[data-vcp-card]')
  const all=one.querySelectorAll('.vcp-tools button').length===7
  // The standard card fixture hides the toolbar outside the message area.
  // Make both the anchor and its descendants focusable as in the Web client.
  const toolbar=document.getElementById('fixture-tools')
  toolbar.hidden=false
  toolbar.style='position:fixed;bottom:12px;left:12px'
  await settings()
  const anchor=document.getElementById('dsh-folio-toggle')
  await until(()=>document.getElementById('dsh-folio-panel'))
  const panel=document.getElementById('dsh-folio-panel')
  const focusIn=panel.contains(document.activeElement)
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const bounds=anchor.getBoundingClientRect
  let calls=0
  anchor.getBoundingClientRect=function(){calls++;return bounds.call(this)}
  // Opening and fetching the library count can both trigger a resize.
  // Wait for those measurements to finish before counting scroll work.
  for(let i=0,quiet=0;i<24&&quiet<3;i++){
    const before=calls
    await frame()
    quiet=calls===before?quiet+1:0
  }
  calls=0
  panel.dispatchEvent(new Event('scroll'))
  await frame()
  const local=calls===0
  for(let i=0;i<6;i++)window.dispatchEvent(new Event('scroll'))
  await frame()
  delete anchor.getBoundingClientRect
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  await until(()=>!panel.isConnected)
  const returned=document.activeElement===anchor
  toolbar.hidden=true
  toolbar.removeAttribute('style')
  click('source')
  await until(()=>one.querySelector('.vcp-source'))
  const raw=one.querySelector('.vcp-source').textContent===sample && !one.querySelector('script') && !window.__shouldNever
  const disabled=one.querySelector('[data-action=png]').disabled
  click('copy')
  await until(()=>one.querySelector('.vcp-status').textContent==='源码已复制')
  click('source')
  await until(()=>!one.querySelector('.vcp-source'))
  const restored=old===one.querySelector('[data-vcp-card]') && !old.closest('[hidden]')
  click('refresh')
  await until(()=>old!==one.querySelector('[data-vcp-card]') && !!folio('h2',one))
  const retained=sibling===two.querySelector('[data-vcp-card]')
  // Exercise the fallback in environments that cannot grant OS fullscreen.
  one.requestFullscreen=()=>Promise.reject(new Error('not supported'))
  click('expand')
  await until(()=>one.classList.contains('vcp-full'))
  const full=one.getBoundingClientRect().width>=innerWidth-2 && one.getBoundingClientRect().height>=innerHeight-2
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  await until(()=>!one.classList.contains('vcp-full'))
  const back=!one.hasAttribute('popover') && folio('h2',one).textContent==='静态卡'
  click('png')
  await until(()=>files.length||/失败|请下载|重试/.test(one.querySelector('.vcp-status').textContent),11000)
  if(!files.length) throw Error('PNG '+one.querySelector('.vcp-status').textContent)
  const file=files[0]
  const img=await pixels(file.blob)
  return verdict({
    '两张卡片独立操作':all&&retained,
    '浮层移入焦点，Esc 后返回触发按钮':focusIn&&returned,
    '浮层内滚动不测锚点，外部连滚每帧只测一次':local&&calls===1,
    '查看的是真实源文，源码不执行':raw&&disabled,
    '剪贴板文本与原文一致':copied===sample,
    '从源码返回保留原渲染节点':restored,
    '全屏降级与 Esc 返回':full&&back,
    'PNG 标题、格式与高度，不含操作栏':file.filename==='静态卡.png'&&file.blob.type==='image/png'&&img.height===200,
    '导出像素匹配卡片背景':img.read(60,160)==='22,101,82,255',
  },{width:img.width,height:img.height,pixel:img.read(60,160),full,back,raw,copied,focusIn,returned,local,calls})
}

async function sandboxSnapshots(sample,files) {
  const {frameDocument,save}=await import('/dsh-folio/vendor/folio-export.js')
  const host=document.createElement('div')
  const frame=document.createElement('iframe')
  const controller=new AbortController()
  const before=files.length
  let inputs=0,hidden=0,decodes=0,phase=''
  const observe=event=>{
    if(event.source!==frame.contentWindow)return
    if(event.data?.vcp==='input')inputs++
    if(event.data?.phase)phase=event.data.phase
    if(event.data==='hidden'){
      hidden++
      if(hidden===1)frame.contentWindow.postMessage('show','*')
      if(hidden===3){
        host.remove()
        controller.abort()
      }
    }
    if(event.data==='decode')decodes++
  }
  window.addEventListener('message',observe)
  frame.sandbox='allow-scripts'
  // Signal that the bridge actually received the request with no viewport.
  // The first capture succeeds on retry. The next fails both attempts.
  frame.srcdoc=frameDocument(sample+`<script>
    function layout(phase){
      document.body.style.display=phase==='hide'?'none':'flow-root'
      document.body.style.width=phase==='wide'?'26000px':'auto'
      const width=document.body.offsetWidth
      if(phase==='hide'?width===0:phase==='wide'?width===26000:width>0)
        parent.postMessage({phase},'*')
    }
    addEventListener('message',event=>{
      if(event.source!==parent)return
      if(typeof event.data==='string')layout(event.data)
      if(event.data?.vcp==='snapshot'&&!document.body.offsetWidth)parent.postMessage('hidden','*')
    })
    layout('hide')
    let attempts=0
    const decode=HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode=function(){
      parent.postMessage('decode','*')
      if(++attempts===2)return decode.call(this)
      return Promise.reject(new DOMException('private diagnostic','EncodingError'))
    }
  </script>`, '')
  host.append(frame)
  document.body.append(host)
  const shot=()=>save(host,'png','测试',controller.signal).then(()=>'',error=>error.message)
  const layout=async next=>{
    frame.contentWindow.postMessage(next,'*')
    await until(()=>phase===next)
  }
  try {
    await until(()=>inputs===1&&phase==='hide')
    const result=await shot()
    if(result)throw Error(result)
    const image=await pixels(files[before].blob)
    const failed=await shot()
    await until(()=>decodes>=4)
    await layout('wide')
    const oversized=await shot()
    await layout('hide')
    const unavailable=await shot()
    const closed=await shot()
    return {
      '沙箱无尺寸后恢复，单次重试保留原像素，脚本输入仅一次':image.read(30,30)==='175,48,203,255'&&inputs===1,
      '连续解码失败只重试一次，不转发文档异常':failed==='交互卡片绘制失败，请重试'&&decodes===4,
      '尺寸超限不进入解码重试':oversized==='交互卡片截图失败，请下载 HTML'&&decodes===4,
      '持续无尺寸停止等待并提示重试':unavailable==='交互卡片尚未显示，请重试',
      '截图中关闭停止任务且失败均无下载':closed==='交互卡片已关闭'&&files.length===before+1,
    }
  } finally {
    controller.abort()
    host.remove()
    window.removeEventListener('message',observe)
  }
}

async function scriptExport() {
  scriptHost()
  await __boot()
  const files=captureFiles()
  const sample='<div id="vcp-root"><canvas width="100" height="70"></canvas><script>const c=document.querySelector("canvas").getContext("2d");c.fillStyle="#af30cb";c.fillRect(0,0,100,70);input("已画图")</script></div>'
  const mount=document.querySelector('#mount')
  const sw=await settings()
  sw('可信模式').click()
  renderMessage(sample,'settled')
  await until(()=>mount.textContent.includes('已画图'))
  const frame=mount.querySelector('iframe')
  const click=id=>mount.querySelector('[data-action='+id+']').click()
  click('source')
  await until(()=>mount.querySelector('.vcp-source'))
  click('source')
  await until(()=>!mount.querySelector('.vcp-source'))
  const retained=mount.querySelector('iframe')===frame
  click('html')
  await until(()=>files.length)
  const html=await files[0].blob.text()
  const doc=new DOMParser().parseFromString(html,'text/html')
  const sandbox=doc.querySelector('iframe')?.getAttribute('sandbox')
  await until(()=>!mount.querySelector('[data-action=png]').disabled)
  click('png')
  await until(()=>files.length===2||/失败|请下载|重试/.test(mount.querySelector('.vcp-status').textContent),15000)
  if(files.length!==2)throw Error('交互 PNG '+mount.querySelector('.vcp-status').textContent)
  const img=await pixels(files[1].blob)
  click('refresh')
  await until(()=>mount.querySelector('iframe')!==frame && mount.textContent.includes('已画图'))
  const reloaded=mount.querySelector('iframe').sandbox.value==='allow-scripts'
  sw('可信模式').click()
  await until(()=>!mount.querySelector('iframe'))
  const snapshots=await sandboxSnapshots(sample,files)
  return verdict({
    ...snapshots,
    '源码切换不重置交互卡':retained,
    '交互导出附带画页代码许可及适用范围':hasCodeNotice(doc),
    '交互卡片文件保持独立沙箱':sandbox==='allow-scripts'&&!doc.querySelector('script'),
    'PNG 能解码且包含沙箱 canvas 像素':img.read(30,30)==='175,48,203,255',
    '局部重载后继续遵循可信模式开关':reloaded&&!mount.querySelector('script,iframe')&&!folio('script,iframe'),
  },{width:img.width,height:img.height,pixel:img.read(30,30),sandbox})
}
Object.assign(additionalScenarios,{TOOLS:tools,SCRIPTEXPORT:scriptExport})

// Real theme module, no chat preferences used to recolor old messages.
async function themes() {
  scriptHost()
  await __boot()
  const files=captureFiles()
  const mount=document.querySelector('#mount')
  const model=(slug,content='<h2>三日简报</h2><p>本期完成 32 项。</p>')=>'<div id="vcp-root" data-vcp-style="'+slug+'">'+content+'</div>'
  const card=slug=>folio('[data-vcp-style="'+slug+'"]')
  const render=()=>renderMessage([model('porcelain-data'),model('linear-dark'),
    model('unknown'),model('apple-minimal','<style>#vcp-root{background:#805533}</style><h2>自定颜色</h2>')].join('\n'),'settled')
  render()
  await until(()=>mount.querySelectorAll('[data-vcp-card]').length===4)
  await __wait(150)
  const paper=card('porcelain-data')
  const linear=card('linear-dark')
  const unknown=card('unknown')
  const apple=card('apple-minimal')
  const css=getComputedStyle(paper)
  const bg=css.backgroundColor, accent=css.getPropertyValue('--vcp-accent').trim()
  const dark=getComputedStyle(linear).backgroundColor
  const override=getComputedStyle(apple).backgroundColor
  const label=shellOf(paper).querySelector('.vcp-kind').textContent
  const clear=unknown.querySelector('h2').textContent==='三日简报'&&!getComputedStyle(unknown).getPropertyValue('--vcp-paper')
  const heading=getComputedStyle(paper.querySelector('h2')).fontSize
  shellOf(paper).querySelector('[data-action=html]').click()
  await until(()=>files.length)
  const file=await files[0].blob.text()
  const frame=document.createElement('iframe')
  frame.srcdoc=file
  document.body.append(frame)
  await until(()=>frame.contentDocument?.querySelector('[data-vcp-style]'))
  const offline=frame.contentWindow.getComputedStyle(frame.contentDocument.querySelector('[data-vcp-style]')).backgroundColor
  const once=vendorFiles().filter(f=>f.name==='vcp-themes.js').length===1
  const stable=!getComputedStyle(document.body).getPropertyValue('--vcp-accent')
  const sw=await settings()
  sw('可信模式').click()
  renderMessage(model('linear-dark','<script>input(getComputedStyle(document.getElementById("vcp-root")).backgroundColor)</script>'),'settled')
  await until(()=>mount.querySelector('.vcp-confirm'))
  const isolated=mount.querySelector('.vcp-confirm').textContent.includes('rgb(22, 23, 29)')
  return verdict({
    '卡片声明应用目录色板':bg==='rgb(247, 242, 235)'&&accent==='#334EAC',
    '保留标题层次和当前风格':label==='青瓷蓝'&&heading==='23px',
    '不同风格共存且不影响宿主':dark==='rgb(22, 23, 29)'&&stable,
    '显式 CSS 优先':override==='rgb(128, 85, 51)',
    '未知风格仍可阅读':clear,
    '导出自包含基础样式':offline===bg&&!file.includes('vcp-themes.js'),
    '模块只加载一次':once,
    '沙箱沿用所选风格':isolated
  },{bg,accent,dark,override,heading,label,offline,isolated,once})
}

async function restoreSaved() {
  localStorage.removeItem('dsh.dsh-folio.render')
  localStorage.removeItem('dsh.dsh-folio.aesthetic')
  const writes=[]
  fakeCtx.connection={rpc:{call:async (ns,method,payload)=>{
    if(method==='set-state')writes.push(payload)
    return {value:{render:true,aesthetic:true,preferredStyle:'wire-news',styleLabel:'编辑部红',swatches:['#222222']}}
  }}}
  await __boot()
  const sw=await settings()
  await until(()=>sw('美学注入').getAttribute('aria-checked')==='true')
  const restored=writes.length===0&&document.querySelector('.vcp-browse').textContent.includes('编辑部红')
  sw('可信模式').click()
  await until(()=>document.querySelector('.vcp-alert'))
  const isolated=writes.length===0
  sw('渲染 HTML').click()
  await until(()=>writes.length===1)
  const off=sw('可信模式').disabled&&sw('可信模式').ariaChecked==='false'&&!writes[0].aesthetic&&!writes[0].render
  return verdict({'新浏览器读取主机偏好，不覆盖已有状态':restored,'可信模式仅存在页面中':isolated,'关闭 HTML 时重置依赖项':off},{writes})
}
async function draftCancel() {
  const {builtins}=await import('/dsh-folio/vendor/vcp-themes.js')
  const visual=builtins['linear-dark']
  const jobs=[],cancelled=[]
  fakeCtx.connection={rpc:{call:async (ns,method,payload,signal)=>{
    if(method==='list-styles')return {value:{styles:[{slug:'linear-dark',name:visual.label,visual}]}}
    if(method==='list-fonts')return {value:{aliasMap:{},installed:{}}}
    if(method==='ai-generate')return new Promise(resolve=>jobs.push({payload,signal,resolve}))
    if(method==='cancel-draft'){cancelled.push(payload.requestId);return {value:true}}
    return {value:{render:true,aesthetic:false}}
  }}}
  await __boot()
  await settings()
  await until(()=>document.querySelector('.vcp-browse'))
  document.querySelector('.vcp-browse').click()
  await until(()=>document.querySelector('.aes-new'))
  document.querySelector('.aes-new').click()
  await until(()=>document.querySelector('.aes-modal[open] .aes-ta'))
  const editor=document.querySelector('.aes-modal[open]')
  const field=editor.querySelector('.aes-fields input')
  field.value='保留的名字'
  field.dispatchEvent(new Event('input',{bubbles:true}))
  const idea=editor.querySelector('.aes-ta')
  const button=editor.querySelector('.aes-ta + button')
  idea.value='深蓝色的信封'
  const start=async count=>{
    button.click()
    await until(()=>jobs.length===count&&button.textContent==='停止生成'&&!button.matches(':disabled'))
  }
  const finish=(index,name)=>jobs[index].resolve({value:{slug:'test',name,desc:'',tags:'',scene:'',colors:[],
    fonts:{title:[],subtitle:[],body:[],deco:[]},appearance:{}}})
  const stopped=i=>jobs[i].signal.aborted&&cancelled[i]===jobs[i].payload.requestId
  await start(1)
  button.click()
  await until(()=>button.textContent==='生成草稿'&&cancelled.length===1)
  const checks={}
  checks['停止时同时取消传输和宿主请求，保留编辑内容']=stopped(0)&&field.value==='保留的名字'&&!idea.disabled
  await start(2)
  finish(0,'迟到的结果')
  await __wait(50)
  checks['迟到的结果不能覆盖新请求']=jobs[0].payload.requestId!==jobs[1].payload.requestId&&
    button.textContent==='停止生成'&&field.value==='保留的名字'
  finish(1,'新风格')
  await until(()=>field.value==='新风格'&&button.textContent==='生成草稿')
  await start(3)
  editor.querySelector('[aria-label="关闭编辑器"]').click()
  await until(()=>!editor.isConnected&&cancelled.length===2)
  finish(2,'已关闭')
  await __wait(50)
  checks['关闭编辑器只停止进行中的生成']=jobs[2].signal.aborted&&cancelled[1]===jobs[2].payload.requestId&&
    !jobs[1].signal.aborted&&!!document.querySelector('.aes-view[open]')
  return verdict(checks)
}
Object.assign(additionalScenarios,{DRAFTCANCEL:draftCancel})

async function fontKeys() {
  const {builtins}=await import('/dsh-folio/vendor/vcp-themes.js')
  const visual=builtins['linear-dark']
  fakeCtx.connection={rpc:{call:async (ns,method)=>{
    if(method==='list-styles') return {value:{styles:[{slug:'linear-dark',name:visual.label,visual}]}}
    if(method==='list-fonts') return {value:{aliasMap:{},installed:{}}}
    return {value:{render:true,aesthetic:false}}
  }}}
  await __boot()
  await settings()
  await until(()=>document.querySelector('.vcp-browse'))
  document.querySelector('.vcp-browse').click()
  await until(()=>document.querySelector('.aes-new'))
  document.querySelector('.aes-new').click()
  const editor=()=>document.querySelector('.aes-modal[open]')
  await until(()=>editor()?.querySelector('.aes-fontcat-search'))
  const name=editor().querySelector('.aes-fields input')
  const box=editor().querySelector('[aria-label="搜索标题字体"]')
  const enter=(input,value)=>{
    input.value=value
    input.dispatchEvent(new Event('input',{bubbles:true}))
  }
  const key=(key,isComposing=false)=>!box.dispatchEvent(new KeyboardEvent('keydown',{key,isComposing,bubbles:true,cancelable:true}))
  const active=()=>document.getElementById(box.getAttribute('aria-activedescendant'))
  const expanded=()=>box.getAttribute('aria-expanded')==='true'
  enter(name,'待保存的配色')
  box.focus()
  try {
    await until(expanded)
  } catch (error) {
    throw Error(error.message + ' ' + JSON.stringify({
      visible:document.visibilityState, focused:document.hasFocus(), inputActive:document.activeElement===box,
    }))
  }
  const checks={}
  checks['字体搜索框关联列表']=box.role==='combobox'&&document.getElementById(box.getAttribute('aria-controls'))?.role==='listbox'
  checks['输入法组字时不接管按键']=!key('Escape',true)&&!key('ArrowDown',true)&&expanded()
  enter(box,'宋体')
  await until(()=>editor().querySelectorAll('[role=option]').length===3)
  key('ArrowDown')
  await until(()=>active()?.textContent.includes('Songti SC'))
  key('ArrowDown')
  await until(()=>active()?.textContent.includes('SimSun'))
  key('ArrowUp')
  await until(()=>active()?.textContent.includes('Songti SC'))
  checks['高亮时焦点留在输入框']=document.activeElement===box&&active().getAttribute('aria-selected')==='true'
  key('Enter')
  await until(()=>!expanded())
  checks['按回车只添加高亮字体']=document.activeElement===box&&editor().querySelectorAll('.aes-chip').length===1&&
    editor().querySelector('.aes-chip')?.textContent==='Songti SC'
  key('ArrowDown')
  await until(expanded)
  enter(box,'未匹配的搜索')
  await until(()=>editor().querySelector('.aes-fontcat-menu')?.textContent.includes('没有匹配'))
  checks['首次 Escape 阻止原生关闭']=key('Escape')
  await until(()=>!expanded())
  checks['只收起菜单，保留未保存的编辑和焦点']=document.activeElement===box&&box.isConnected&&box.value===''&&
    !box.hasAttribute('aria-controls')&&!box.hasAttribute('aria-activedescendant')&&name.value==='待保存的配色'
  key('Escape')
  await until(()=>!editor())
  checks['再次 Escape 只关闭风格编辑器']=!!document.querySelector('.aes-view[open]')
  return verdict(checks)
}
Object.assign(additionalScenarios,{THEMES:themes,RESTORE:restoreSaved,FONTKEYS:fontKeys})

// Use the executable examples in the shipped Markdown rather than copies.
async function catalogExamples() {
  await __boot()
  const {version}=await (await fetch('/plugin/package.json')).json()
  const {builtins}=await import('/dsh-folio/vendor/vcp-themes.js?v='+encodeURIComponent(version))
  const mount=document.getElementById('mount')
  const tags=Object.keys(builtins)
  const samples=await Promise.all(tags.map(async slug=>{
    const md=await (await fetch('/plugin/styles/'+slug+'.md')).text()
    const html=/```html\n([\s\S]+?)\n```/.exec(md)?.[1]
    if (!html) throw Error('缺示例 '+slug)
    return html
  }))
  // Keep all cards inside the observation window.
  const scroller=document.getElementById('scroller')
  scroller.style.height='18000px'
  const errors=[]
  renderMessage(samples.join('\n\n'),'done')
  await until(()=>folioAll('[data-vcp-style]',mount).length===tags.length,6000)
  const cards=[...folioAll('[data-vcp-style]',mount)]
  await document.fonts.ready
  for(const width of [680,320,268]){
    mount.style.width=width+'px'
    await __wait(75)
    cards.forEach((card,i)=>{
      const slug=tags[i]
      const theme=builtins[slug]
      const css=getComputedStyle(card)
      const label=shellOf(card).querySelector('.vcp-kind').textContent
      const h2=card.querySelector('h2')
      const head=h2&&getComputedStyle(h2)
      const reasons=[]
      if(!(card.dataset.vcpStyle===slug && label===theme.label))reasons.push('label '+label)
      if(css.getPropertyValue('--vcp-paper').trim()!==theme.paper)reasons.push('paper')
      if(!head || head.fontSize!==theme.size+'px')reasons.push('heading '+head?.fontSize)
      if(theme.face==='serif'&& !head?.fontFamily.includes('Songti'))reasons.push('serif')
      if(card.scrollWidth>card.clientWidth+1 || card.offsetWidth>width+1 || !card.offsetHeight)reasons.push('width '+card.scrollWidth+'/'+card.clientWidth)
      if(reasons.length) errors.push({slug,width,reasons})
    })
  }
  const grid=folio('[data-vcp-style="bento-grid"] [data-vcp-grid]',mount)
  const oneColumn=getComputedStyle(grid).gridTemplateColumns.split(' ').length===1
  const track=folio('[data-vcp-style="porcelain-data"] [data-vcp-track]',mount)
  const ratio=track.firstElementChild.getBoundingClientRect().width/track.getBoundingClientRect().width
  return verdict({'19 个示例逐份实测':cards.length===19,'三档宽度、标题层次与真实色板':!errors.length,
    '窄屏分栏与数据比例':oneColumn&&Math.abs(ratio-.5)<.01,
    '根标识互不冲突':new Set(cards.map(c=>c.getRootNode().host.dataset.vcpCard)).size===tags.length},
    {errors,oneColumn,ratio})
}

async function textRules() {
  await __boot()
  const mount=document.getElementById('mount')
  const text=`<div id="vcp-root" data-vcp-style="nordic-magazine">
  <style>#vcp-root{--sample-color:#286642}#vcp-root :is(.result,.fine){font:italic 600 24px/1.4 Georgia,serif;color:var(--sample-color)}
  #vcp-root .example{background-color:#fff;--mark-color:red}</style>
  <h2>标题</h2><div class="result">强调</div><p class="example" style="background-color:#102030;--mark-color:blue">行内样式</p>
  <details open><summary>已展开</summary><input disabled checked type="checkbox"><input readonly value="样例"></details></div>`
  renderMessage(text,'done')
  await until(()=>folio('.result',mount))
  await __wait(120)
  const title=getComputedStyle(folio('h2',mount))
  const result=getComputedStyle(folio('.result',mount))
  const example=getComputedStyle(folio('.example',mount))
  const form=folio('details')
  return verdict({'卡片自带 CSS 保留主题宋体':title.fontFamily.includes('Songti'),
    '逗号选择器与字体简写':result.fontSize==='24px'&&result.fontFamily.includes('Georgia')&&result.fontWeight==='600',
    '文字样式不会误提升背景和变量':example.backgroundColor==='rgb(16, 32, 48)'&&example.getPropertyValue('--mark-color').trim()==='blue',
    '原生控件布尔属性':form.open&&form.querySelector('input').disabled&&form.querySelector('input').checked&&form.querySelector('input:last-child').readOnly},
    {title:title.fontFamily,result:result.fontSize,example:example.backgroundColor})
}

async function mediaExport() {
  await __boot()
  const files=captureFiles()
  const mount=document.getElementById('mount')
  mount.style.width='500px'
  const tile=document.createElement('canvas')
  tile.width=tile.height=4
  const jpeg=tile.toDataURL('image/jpeg')
  const source='<div id="vcp-root" data-vcp-style="notion-doc"><h2 style="display:grid;justify-items:end;-webkit-text-fill-color:rgb(10,20,30)">计算过程</h2><p>$$a^2+b^2=c^2$$</p><pre><code class="language-mermaid">graph LR\nA[Start]-->B[End]</code></pre><img src="'+jpeg+'"></div>'
  renderMessage(source,'done')
  await until(()=>folio('.vcp-mermaid-toolbar',mount)&&folio('.katex',mount),11000)
  const trigger=async name=>{
    const count=files.length
    const btn=mount.querySelector('[data-action='+name+']')
    await until(()=>!btn.disabled)
    btn.click()
    const status=mount.querySelector('.vcp-status')
    await until(()=>files.length>count || /失败|重试|过长|请下载/.test(status.textContent),12000)
    if(files.length===count)throw Error(status.textContent)
    return files.at(-1).blob
  }
  const doc=await (await trigger('html')).text()
  const iframe=document.createElement('iframe')
  iframe.srcdoc=doc
  document.body.append(iframe)
  await until(()=>iframe.contentDocument?.querySelector('.mermaid svg'))
  const offline=iframe.contentDocument
  await folio('img',mount).decode()
  const reads=window.getComputedStyle
  const serialize=XMLSerializer.prototype.serializeToString
  let png,snapshot='',svgPseudo=0
  try {
    window.getComputedStyle=(node,pseudo)=>{
      if(node instanceof SVGElement && pseudo)svgPseudo++
      return reads(node,pseudo)
    }
    XMLSerializer.prototype.serializeToString=function(node){
      const xml=serialize.call(this,node)
      if(xml.includes('vcp-root'))snapshot=xml
      return xml
    }
    png=await trigger('png')
  } finally {
    window.getComputedStyle=reads
    XMLSerializer.prototype.serializeToString=serialize
  }
  // Chromium may serialize justify-items and align-items as place-items.
  const heading=new DOMParser().parseFromString(snapshot,'application/xhtml+xml').querySelector('h2')?.style
  const bitmap=await createImageBitmap(png)
  const canvas=document.createElement('canvas')
  canvas.width=bitmap.width
  canvas.height=bitmap.height
  const c=canvas.getContext('2d')
  c.drawImage(bitmap,0,0)
  bitmap.close()
  const root=folio('[data-vcp-style]',mount).getBoundingClientRect()
  const counts=['.katex','.mermaid svg'].map(selector=>{
    const target=folio(selector,mount).getBoundingClientRect()
    const data=c.getImageData(Math.round((target.x-root.x)*2),Math.round((target.y-root.y)*2),Math.round(target.width*2),Math.round(target.height*2)).data
    let painted=0
    for(let i=0;i<data.length;i+=4) if (Math.min(data[i],data[i+1],data[i+2])<170&&data[i+3]>120)painted++
    return painted
  })
  const toolbar=!!folio('.vcp-mermaid-toolbar',mount)
  renderMessage('<div id="vcp-root"><p class="prices">$12 到 $23</p><table><tr><td>$19</td><td>$49</td></tr></table></div>','done')
  await until(()=>folio('.prices',mount))
  const prices=await (await trigger('html')).text()
  return verdict({
    '金额不嵌入此前使用的公式字体':prices.includes('$12 到 $23')&&!prices.includes('FolioKaTeX_')&&!prices.includes('data:font/woff2'),
    '导出公式附字体与样式许可':hasFontNotice(offline) && offline.querySelector('[data-folio-licenses]').textContent.includes('Khan Academy'),
    '下载保留公式、图表和内嵌字体':!!offline.querySelector('.katex')&&!!offline.querySelector('.mermaid svg')&&/data:font\/woff2;base64,/.test(doc),
    '去除无效下载控件且原图工具保留':!doc.includes('vcp-mermaid-toolbar')&&toolbar,
    'PNG 复用本地 JPEG':snapshot.includes(jpeg),
    'PNG 保留文字填充和网格对齐':heading?.justifyItems==='end'&&heading.webkitTextFillColor==='rgb(10, 20, 30)',
    'SVG 子图形不读取伪元素样式':svgPseudo===0,
    'PNG 公式与图表区域均有实际像素':counts.every(n=>n>60)&&canvas.width===1000,
  },{counts,svgPseudo,justify:heading?.justifyItems,fill:heading?.webkitTextFillColor,xml:snapshot.length,size:png.size,dimensions:[canvas.width,canvas.height]})
}
Object.assign(additionalScenarios,{CATALOG:catalogExamples,MEDIAEXPORT:mediaExport,TYPES:textRules})

async function preferences(privateWindow) {
  // A profile can be opened on a different port, with stale settings cached in this tab.
  localStorage.setItem('dsh.dsh-folio.render','0')
  localStorage.setItem('dsh.dsh-folio.aesthetic','0')
  if(privateWindow) Object.defineProperty(window,'localStorage',{get(){throw Error('storage disabled')}})
  let current={render:true,aesthetic:true,preferredStyle:''}
  const writes=[]
  let fail=false,writing=false,parallel=false
  fakeCtx.connection={rpc:{async call(ns,method,payload){
    if(method==='set-state'){
      if(writing)parallel=true
      writing=true
      writes.push(payload)
      await __wait(60)
      writing=false
      if(fail)throw Error('write failed')
      current={...current,...payload}
    }
    return {value:{...current}}
  }}}
  await __boot()
  const sw=await settings()
  const enabled=()=>sw('美学注入').ariaChecked==='true'
  await until(enabled)
  const restored=!writes.length&&sw('渲染 HTML').ariaChecked==='true'
  const click=()=>sw('美学注入').click()
  click()
  click()
  click()
  await until(()=>writes.length===3&&!writing)
  const last=!enabled()&&!current.aesthetic
  fail=true
  click()
  await until(()=>!document.querySelector('.vcp-pref-problem').hidden)
  const rollback=!enabled()&&!current.aesthetic
  return verdict({'浏览器旧值不覆盖主机':restored,'快速操作顺序提交':!parallel&&last,
    '失败时显示提示并恢复已保存状态':rollback},{writes,privateWindow})
}
Object.assign(additionalScenarios,{PREFS:()=>preferences(false),PRIVATEWINDOW:()=>preferences(true)})

async function themeRetry() {
  await __boot()
  await fetch('/__fail-themes-once')
  const mount=document.getElementById('mount')
  renderMessage('<div id="vcp-root" data-vcp-style="y2k-glass"><h2>卡片内容</h2></div>','settled')
  await until(()=>folio('h2',mount)&&mount.querySelector('.vcp-kind')?.textContent==='风格加载失败')
  const kept=folio('h2',mount).textContent==='卡片内容'
  mount.querySelector('[data-action=refresh]').click()
  await until(()=>mount.querySelector('.vcp-kind')?.textContent==='透光玻璃')
  const accent=getComputedStyle(folio('[data-vcp-style]',mount)).getPropertyValue('--vcp-accent')
  renderMessage('<div id="vcp-root" data-vcp-style="unknown-theme"><style>h2{color:#123456}</style><h2>作者样式</h2></div>','settled')
  await until(()=>mount.querySelector('.vcp-kind')?.textContent==='未匹配风格')
  const unknown=getComputedStyle(folio('h2',mount)).color==='rgb(18, 52, 86)'
  return verdict({'样式文件加载失败仍能阅读':kept,'单卡重试恢复带数字的风格':accent==='#8621C0',
    '目录已加载但没有对应预设时保留作者样式':unknown}, {accent})
}
Object.assign(additionalScenarios,{THEMERETRY:themeRetry})

// These acceptance checks use only the public DSH slot, DOM and exported files.
async function localCard(){
  await __boot()
  const sample='<div id="vcp-root"><h2>自选运行</h2><script>input("待确认");input("替换文字")</script></div>'
  renderMessage([sample,sample].join('\n'),'done')
  await until(()=>folioAll('h2').length===2)
  const [first,second]=document.querySelectorAll('.vcp-shell')
  first.querySelector('.vcp-run button').click()
  await until(()=>first.querySelector('.vcp-confirm'))
  const individual=first.querySelector('iframe').sandbox.value==='allow-scripts'&&!second.querySelector('iframe')&&
    first.querySelector('.vcp-confirm p').innerText==='待确认'
  const sw=await settings()
  const local=sw('可信模式').ariaChecked==='false'
  first.querySelector('.vcp-run button').click()
  await until(()=>folioAll('h2').length===2)
  const restored=!document.querySelector('.vcp-confirm,.vcp-frame')
  first.querySelector('.vcp-run button').click()
  await until(()=>first.querySelector('iframe'))
  renderMessage([sample.replaceAll('自选运行','新内容'),sample].join('\n'),'done')
  await until(()=>folio('h2',first)?.innerText==='新内容')
  return verdict({'单卡运行与待确认文字锁定':individual,'不提升其他卡权限':local,'随时停止':restored,
    '改写后不沿用上一次授权':!document.querySelector('.vcp-frame,.vcp-confirm')})
}
async function charts(){
  await __boot()
  const source='<div id="vcp-root" data-vcp-style="auto"><h2>本周净变动</h2><div data-folio-bars="件">'+
    ['-10','0.00','20','40',''].map((n,i)=>'<span data-value="'+n+'">周'+'一二三四五'[i]+'</span>').join('')+
    '</div><details open><summary>说明</summary>原始记录</details></div>'
  const mount=document.getElementById('mount')
  renderMessage(source+'\n'+source,'done')
  await until(()=>folioAll('[data-folio-fill]').length===10)
  const [first,second]=mount.querySelectorAll('.vcp-shell')
  const node=folio('#vcp-root',first)
  const colors=()=>[first,second].map(shell=>getComputedStyle(folio('#vcp-root',shell)).backgroundColor)
  const before=colors()
  const widths=[]
  for(const w of [680,320,268]){
    mount.style.width=w+'px'
    await __wait(50)
    widths.push(folioAll('[data-folio-fill]',first).map(bar=>Math.round(bar.offsetWidth/bar.parentElement.offsetWidth*100)))
    if(first.scrollWidth>first.clientWidth+1||node.scrollWidth>node.offsetWidth+1)widths.push('overflow')
  }
  const text=folioAll('[data-folio-value]',first).map(el=>el.innerText)
  const control=folio('details',first)
  control.open=false
  first.querySelector('.vcp-kind').click()
  await until(()=>document.querySelector('[data-theme="linear-dark"]'))
  document.querySelector('.vcp-picker [data-theme="linear-dark"]').click()
  await until(()=>colors()[0]!==before[0])
  const changed=colors()
  const stable=node===folio('#vcp-root',first)&&control===folio('details',first)&&!control.open
  first.querySelector('[data-action=source]').click()
  await until(()=>first.querySelector('.vcp-source'))
  const raw=first.querySelector('.vcp-source').textContent===source
  first.querySelector('[data-action=source]').click()
  first.querySelector('.vcp-kind').click()
  await until(()=>document.querySelector('.vcp-picker button'))
  document.querySelector('.vcp-picker button').click()
  await until(()=>colors()[0]===before[0])
  return verdict({'符号、精度和缺值':text.join()===['-10 件','0.00 件','20 件','40 件','—'].join(),
    '窄屏与宽屏比例一致':widths.every(arr=>arr.join?.()==='20,0,40,80,0'),
    '仅局部换肤':before[0]==='rgb(247, 242, 235)'&&changed[0]==='rgb(22, 23, 29)'&&changed[1]===before[1],
    '控件与原文不重置':stable&&raw,'可恢复原始样式':colors().join()===before.join()},{text,widths,before,changed})
}
async function inertContent(){
  await __boot()
  const card='<div id="vcp-root"><style>:host{display:none!important}.vcp-shell{color:red}#vcp-root{background:#fed}</style>'+
    '<details open ontoggle="window.bad=true"><summary>说明</summary>正常</details>'+
    '<form action="/blocked"><input autofocus name="example" value="未修改"><button formaction="/blocked">提交</button></form>'+
    '<script>window.bad=true</script><a href="javascript:void(0)" onclick="window.bad=true">跳转</a></div>'
  renderMessage(card,'settled')
  await until(()=>folio('a'))
  const root=folio('#vcp-root')
  const form=folio('form')
  const submitted=form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))
  const inside=getComputedStyle(root).backgroundColor
  return verdict({'静态页无脚本事件':!window.bad&&!root.querySelector('script,[onclick],[ontoggle],[autofocus],[formaction],[action],[href]'),
    '表单提交已阻止':!submitted,'卡内样式有边界':inside==='rgb(255, 238, 221)'&&root.offsetHeight>0&&getComputedStyle(shellOf(root)).color!=='rgb(255, 0, 0)'})
}
async function lifecycle(){
  await __boot()
  renderMessage(CARD_PLAIN,'settled')
  await until(()=>folio('.t'))
  const row=document.querySelector('.vcp-row')
  const first=row.offsetHeight
  __scrollTo(0)
  await until(()=>!folio('.t'))
  const placeholder=row.offsetHeight
  __scrollTo(2900)
  await until(()=>folio('.t'))
  renderMessage('<div id="vcp-root"><input value="初始"></div>','settled')
  await until(()=>folio('input'))
  const input=folio('input')
  input.value='保留我的输入'
  __scrollTo(0)
  await __wait(1200)
  return verdict({'远端卡片释放后保留高度':placeholder===first&&first>50,
    '有表单的历史卡保留修改':input.isConnected&&folio('input').value==='保留我的输入'},{first,placeholder})
}
Object.assign(additionalScenarios,{LOCAL:localCard,CHART:charts,INERT:inertContent,LIFECYCLE:lifecycle})

async function trend(){
  await __boot()
  const files=captureFiles()
  const mount=document.querySelector('#mount')
  const sample=(times=[0,2,3,5,8],values=['-4','2.0','','8','5'])=>'<div id="vcp-root"><h2>日间温度</h2><div data-folio-trend="°C">'+
    times.map((x,i)=>'<span data-value="'+values[i]+'" data-x="'+x+'">'+(8+x)+':00</span>').join('')+'</div></div>'
  renderMessage(sample(),'settled')
  await until(()=>folio('[data-folio-graph] path'))
  const path=folio('[data-folio-graph] path').getAttribute('d')
  const probe=folio('[data-folio-inspect]')
  const step=key=>probe.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
  probe.focus()
  step('Home')
  step('ArrowRight')
  const precise=probe.ariaValueText==='10:00 · 2.0 °C'&&probe.ariaValueNow==='2'
  step('ArrowRight')
  const gap=probe.ariaValueText==='11:00 · 缺失'&&folio('[data-folio-mark]').hidden
  step('End')
  const end=probe.ariaValueText==='16:00 · 5 °C'&&probe.ariaValueNow==='5'
  step('Escape')
  const keyboard=precise&&gap&&end&&!probe.hasAttribute('data-visible')
  const readings=folio('[data-folio-values]').textContent
  const range=folioAll('[data-folio-tick]').map(e=>e.textContent)
  const rows=[]
  for(const w of [680,320,268]){
    mount.style.width=w+'px'
    await __wait(50)
    const graph=folio('[data-folio-graph]').getBoundingClientRect()
    const point=folioAll('[data-folio-point]')[1].getBoundingClientRect()
    rows.push([Math.round((point.x+point.width/2-graph.left)*100/graph.width),Math.round((point.y+point.height/2-graph.top)*100/graph.height),mount.scrollWidth<=w+1])
  }
  const rect=probe.getBoundingClientRect()
  probe.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',isPrimary:true,clientX:rect.left+rect.width*.64}))
  const touch=probe.ariaValueNow==='4'&&probe.hasAttribute('data-visible')
  mount.querySelector('[data-action=html]').click()
  await until(()=>files.length>0)
  const saved=new DOMParser().parseFromString(await files[0].blob.text(),'text/html')
  const matches=saved.querySelector('[data-folio-graph] path')?.getAttribute('d')===path&&saved.querySelectorAll('table tr').length===5
  await until(()=>!mount.querySelector('[data-action=png]').disabled)
  mount.querySelector('[data-action=png]').click()
  await until(()=>files.length>1)
  const img=await pixels(files[1].blob)
  const first=folio('[data-folio-graph]').getBoundingClientRect()
  const card=folio('#vcp-root').getBoundingClientRect()
  const pixel=img.read(Math.round(2*(first.left-card.left+first.width*.125)),Math.round(2*(first.top-card.top+first.height*.75)))
  renderMessage(sample([0,1,1,1,4]),'settled')
  await until(()=>folio('[data-folio-readings]')?.open)
  const fallback=!folio('[data-folio-graph]')&&folioAll('[data-folio-values] tr').length===5
  renderMessage(sample([0,1,2],['7','7','7']),'settled')
  await until(()=>folio('[data-folio-graph] path'))
  const flat=folio('[data-folio-graph] path').getAttribute('d')
  return verdict({'缺值处断线、负值刻度':path.split('M').length===3&&range.includes('0')&&range.includes('-4'),
    '键盘逐点查看，保留精度和缺口':keyboard,
    '触控按实际不等距时间吸附，导出移除游标':touch&&!saved.querySelector('[data-folio-inspect]'),
    '原始数据可核对':readings.includes('2.0 °C')&&readings.includes('缺失'),
    '实际时间间距与三档宽度':rows.every(r=>r.join()==='25,50,true'),
    'HTML 保留路径与表格':matches,'PNG 折线像素准确':pixel==='51,78,172,255',
    '坐标不合法时只提供原始表格':fallback,'常量序列位于同一高度':flat.match(/ 75\.000/g)?.length===3},
    {path,readings,range,rows,pixel,flat})
}
Object.assign(additionalScenarios,{TREND:trend})

// Compare authored and generated disclosures with their initial state.
// A plain row serves as a control for the real observer.
async function recycleTrends() {
  await __boot()
  const graph = '<div data-folio-trend="项"><span data-value="7">周一</span><span data-value="14">周二</span></div>'
  const fallback = '<div data-folio-trend="项"><span data-value="7">周一</span></div>'
  const cards = [
    graph, graph + graph, graph + '<input type="checkbox"><textarea></textarea>',
    '<details open data-folio-readings="chart"><summary>备注</summary>作者的内容</details>', fallback,
    '<details><summary>关闭</summary>甲</details><details open><summary>展开</summary>乙</details>',
    '<p>仅预览</p><script>void 0</script>',
    '<details><summary>键盘焦点</summary>丙</details>',
  ].map(body => '<div id="vcp-root">' + body + '</div>')
  document.getElementById('scroller').style.height = '1100px'
  renderMessage([...cards, CARD_PLAIN].join('\n'), 'settled')
  await until(() => folioAll('[data-folio-inspect]').length === 4 && folio('details[open] table') && folio('.t'))
  const [idle, mixed, edited, author, fallbackRow, original, preview, focused, control] = document.querySelectorAll('.vcp-row')
  await until(() => folio('p', preview) && preview.querySelector('.vcp-run') && folio('summary', focused))
  const untouched = folio('details', original)
  const dormant = folio('p', preview)
  const summary = folio('summary', focused)
  summary.focus({preventScroll:true})
  const first = folio('#vcp-root', idle)
  const opened = folioAll('details', mixed)[1]
  const note = folio('details', author)
  const data = folio('details', fallbackRow)
  const box = folio('input', edited)
  const text = folio('textarea', edited)
  opened.open = true
  note.open = data.open = false
  box.checked = true
  text.value = '记录进度'
  const height = idle.offsetHeight
  const focusState = () => ({
    page: document.hasFocus(), visible: document.visibilityState, connected: summary.isConnected,
    host: focused.contains(document.activeElement), target: summary.getRootNode().activeElement === summary,
  })
  const before = focusState()
  // In an inactive window the focused shadow host remains the active element
  // even though :focus-within no longer matches. Keep real DOM focus intact.
  const matches = focused.matches
  focused.matches = selector => selector !== ':focus-within' && matches.call(focused, selector)
  try {
    __scrollTo(0)
    await until(() => !folio('.t', control))
  } finally {
    delete focused.matches
  }
  const away = focusState()
  const released = !idle.querySelector('[data-vcp-card]') && !first.isConnected
  const placeholder = idle.offsetHeight
  const recycled = !untouched.isConnected && !dormant.isConnected
  __scrollTo(2900)
  await until(() => folio('[data-folio-inspect]', idle) && folio('.t', control) && folio('p', preview) && folio('details', original))
  const cursor = folio('[data-folio-inspect]', idle)
  cursor.dispatchEvent(new KeyboardEvent('keydown', {key:'Home', bubbles:true}))
  return verdict({
    '收起的趋势图离屏后卸载并保留高度': released && height > 50 && height === placeholder,
    '回到视口重建图表、原始数据和键盘读数': first !== folio('#vcp-root', idle) &&
      folioAll('tbody tr', idle).length === 2 && cursor.ariaValueText === '周一 · 7 项',
    '未操作的折叠区和静态脚本预览离屏可回收且恢复默认状态': recycled &&
      folioAll('details', original).map(el=>el.open).join() === 'false,true' && !preview.querySelector('iframe'),
    '失去窗口焦点样式时离屏仍保留焦点节点': before.host && before.target && away.host && away.target,
    '离屏保留键盘焦点': summary.isConnected && summary.matches(':focus'),
    '同卡任一表格已展开就保持挂载': opened.isConnected && opened.open,
    '用户收起的手写折叠区和默认展开的备用表格保持原状':
      note.isConnected && !note.open && data.isConnected && !data.open,
    '含趋势图的表单保留勾选和文字': box.isConnected && box.checked && text.isConnected && text.value === '记录进度',
  }, {released, height, placeholder, before, away, after:focusState()})
}

async function chartGaps() {
  await __boot()
  const files = captureFiles()
  const rows = '<span data-x="0" data-value="7">周一</span><span data-x="1">周二</span>' +
    '<span data-x="2" data-value="14">周三</span><span data-x="6" data-value="">周四</span>' +
    '<span data-x="8" data-value="0.00">周五</span>'
  const bars = '<div data-folio-bars="项">' + rows + '</div>'
  const graph = '<div data-folio-trend="项">' + rows + '</div>'
  const start = '<div id="vcp-root">' + bars
  const source = start + graph + '</div>'
  renderMessage(start, 'running')
  await until(() => folio('[data-folio-bars]'))
  renderMessage(source, 'settled')
  await until(() => folio('[data-folio-trend]') && !document.querySelector('[data-action=html]').disabled)
  const values = folioAll('[data-folio-value]').map(el => el.textContent)
  const widths = folioAll('[data-folio-fill]').map(el => el.style.width)
  const table = folioAll('[data-folio-values] td').map(el => el.textContent)
  const path = folio('[data-folio-graph] path')?.getAttribute('d')
  const positions = folioAll('[data-folio-point]').map(el => el.style.left)
  const cursor = folio('[data-folio-inspect]')
  for (const key of ['Home','ArrowRight']) cursor?.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles:true}))
  const gap = cursor?.ariaValueText === '周二 · 缺失' && folio('[data-folio-mark]').hidden &&
    folio('[data-folio-rule]').style.left === '12.5%'
  const hints = folioAll('[data-folio-scale]').map(el => el.textContent)
  document.querySelector('[data-action=html]').click()
  await until(() => files.length)
  const saved = new DOMParser().parseFromString(await files[0].blob.text(), 'text/html')
  document.querySelector('[data-action=source]').click()
  await until(() => document.querySelector('.vcp-source'))
  const unchanged = document.querySelector('.vcp-source').textContent === source
  document.querySelector('[data-action=source]').click()
  renderMessage('<div id="vcp-root">' + bars.replace('data-x="1"', 'data-x="1" data-value=""') +
    '<div data-folio-bars="项"><span data-value="1">甲</span><span><input value="乙"></span></div>' +
    '<div data-folio-bars="项"><span data-value="2">甲</span><span role="button">操作</span></div>' +
    '<div data-folio-trend="项"><span data-value="2">甲</span><button>展开</button></div></div>', 'settled')
  await until(() => folio('button') && !folio('[data-folio-inspect]'))
  return verdict({
    '漏写属性与空值都留空，零值保留精度和共用刻度':
      values.join() === '7 项,—,14 项,—,0.00 项' && widths.join() === '50%,0%,100%,0%,0%',
    '趋势不跨缺口，保留时间间距与键盘读数': gap && path.match(/[ML]/g).join('') === 'MMM' &&
      positions.join() === '0%,25%,100%',
    '表格保留每个时间点': table.join() === '7 项,缺失,14 项,缺失,0.00 项',
    '仅对漏写属性的行给出提示': hints.length === 2 && hints.every(s => s.includes('周二') && !s.includes('周四')) &&
      !folio('[data-folio-scale]'),
    '原文不变，导出保留缺口、读数与提示': unchanged && saved.querySelectorAll('[data-folio-values] td').length === 5 &&
      saved.querySelector('[data-folio-graph] path')?.getAttribute('d') === path && saved.querySelectorAll('[data-folio-scale]').length === 2,
    '自定义结构和嵌套表单不被替换': folio('input')?.value === '乙' && folio('button')?.textContent === '展开' &&
      folio('[role=button]')?.textContent === '操作',
  }, {values, widths, table, path, positions, hints})
}
Object.assign(additionalScenarios, {RECYCLE:recycleTrends, CHARTGAPS:chartGaps})

// Exercise independent lazy bundles with every SVG family loaded at once.
async function diagramFamilies(){
  await __boot()
  const graphs=[
    'flowchart LR\n  A[读取] --> B[排版]',
    'sequenceDiagram\n  Alice->>Bob: 确认',
    'classDiagram\n  Book <|-- Manual',
    'stateDiagram-v2\n  [*] --> Reading',
    'gantt\n  dateFormat YYYY-MM-DD\n  section 一\n  阅读 :a1, 2026-01-01, 2d',
    'pie title 口味\n  "鲜" : 20\n  "浓" : 80',
    'mindmap\n  root((书架))\n    历史\n    地理',
    'timeline\n    2025 : 开始\n    2026 : 完成',
    'block-beta\n  columns 2\n  A B'
  ]
  const html='<div id="vcp-root">'+graphs.map((text,i)=>'<div class="mermaid" data-case="'+i+'">'+text.replaceAll('<','&lt;')+'</div>').join('')+'<div class="mermaid" data-case="invalid">无法识别的图</div></div>'
  renderMessage(html,'settled')
  await until(()=>document.querySelector('.vcp-warning'),13000)
  const ids=folioAll('.mermaid svg').map(svg=>svg.id)
  const missing=graphs.filter((_,i)=>!folio('[data-case="'+i+'"] svg'))
  const names=vendorFiles().map(f=>f.name)
  return verdict({
    '九种图表并发渲染，互不阻塞':!missing.length&&new Set(ids).size===graphs.length,
    '无效图只保留本图原文并提示':folio('[data-case=invalid]').innerText==='无法识别的图'&&document.querySelector('.vcp-warning').innerText.includes('图表'),
    '同一依赖仅下载一次且没有公式模块':new Set(names).size===names.length&&!names.includes('folio-math.js')
  },{ids,names,missing})
}

function hasFontNotice(doc) {
  const notices=doc.querySelectorAll('details[data-folio-licenses]')
  return notices.length===1 && /SIL OPEN FONT LICENSE Version 1\.1/i.test(notices[0].textContent)
}

async function linkedFonts(){
  const builtin='GreatVibes-Regular-Subset'
  const personal='FolioLocal-0123456789abcdef'
  const extraPath='private/sample.woff2'
  let lookups=0
  const connection={rpc:{call:async(ns,method)=>{
    if(ns!=='/dsh-folio') throw Error('字体查询命名空间错误')
    if(method==='list-fonts'){
      lookups++
      await __wait(80)
      return {value:{aliasMap:{[builtin]:builtin+'.woff2',[personal]:extraPath},installed:{[builtin]:true,[personal]:true}}}
    }
    return {value:{render:true,aesthetic:true,preferredStyle:''}}
  }}}
  const current=fakeCtx.get
  fakeCtx.get=k=>k==='connection'?connection:current(k)
  Object.defineProperty(fakeCtx,'connection',{get(){throw Error('请使用 ctx.get')}})
  await __boot()
  const files=captureFiles()
  const sample='<div id="vcp-root"><p style="font-family:'+builtin+',serif">Letters</p><small style="font-family:'+personal+'">Local</small></div>'
  renderMessage(sample+'\n'+sample,'settled')
  await until(()=>folioAll('[data-folio-layer=media]').filter(s=>s.textContent.includes(builtin)).length===2)
  const loaded=async name=>{
    const faces=await document.fonts.load('16px '+name,'Letters')
    return faces.length===1 && faces[0].status==='loaded' && document.querySelectorAll('style[data-folio-face="'+name+'"]').length===1
  }
  const fonts=await loaded(builtin) && await loaded(personal)
  document.querySelector('#mount [data-action=html]').click()
  await until(()=>files.length)
  const file=await files[0].blob.text()
  const parse=s=>new DOMParser().parseFromString(s,'text/html')
  const hosts=folioAll('#vcp-root').map(node=>node.getRootNode().host)
  const {save,savePair}=await import('/dsh-folio/vendor/folio-export.js')
  const signal=new AbortController().signal
  const original=window.fetch
  let requests=0
  try {
    window.fetch=(url,init)=>{
      if(url==='/dsh-folio/fonts/'+builtin+'.woff2')requests++
      return original(url,init)
    }
    await savePair(hosts.map((host,i)=>({host,title:'卡片 '+i})),'html','对比',signal)
  } finally {
    window.fetch=original
  }
  const pair=await files[1].blob.text()
  const frame=document.createElement('iframe')
  const ready=new Promise(resolve=>{frame.onload=resolve})
  frame.srcdoc=pair
  document.body.append(frame)
  await ready
  const doc=frame.contentDocument
  const roots=[...doc.querySelectorAll('article > div')].map(n=>n.shadowRoot)
  const shared=(await doc.fonts.load('16px '+builtin,'Letters')).length===1 && roots.length===2 &&
    roots.every(r=>r && !r.querySelector('style').textContent.includes('@font-face') &&
      doc.defaultView.getComputedStyle(r.querySelector('p')).fontFamily.includes(builtin))
  frame.remove()

  // A user directory can also supply a font with the exact same filename.
  // Simulate the server returning that asset without X-Folio-Bundled.
  let redirected=false, skipped
  try {
    window.fetch=(url,init)=>{
      if(url==='/dsh-folio/fonts/'+builtin+'.woff2'){
        redirected=true
        return original('/dsh-folio/fonts/'+extraPath,init)
      }
      return original(url,init)
    }
    skipped=await save(hosts[0],'html','外部字体',signal)
  } finally {
    window.fetch=original
  }
  const external=await files[2].blob.text()
  const embedded=s=>s.split('data:font/woff2;base64,').length-1
  const [singleDoc,pairDoc,externalDoc]=[file,pair,external].map(parse)
  return verdict({
    '字体许可与代码许可各自独立，跳过外部字体时仅保留代码许可': [singleDoc,pairDoc,externalDoc].every(hasCodeNotice) && !externalDoc.querySelector('[data-folio-licenses]'),
    '并发字体查询共享 RPC 且兼容 Cordis getter':lookups===1,
    '浏览器分别加载内置及自备字体且各注册一次':fonts,
    '离线导出含内嵌字形和许可，排除自备字体文件':embedded(file)===1 && hasFontNotice(singleDoc) && !file.includes('/dsh-folio/fonts/') && !file.includes(extraPath),
    '对比导出两张卡片共用文档级字体，仅读取和嵌入一次':requests===1 && embedded(pair)===1 && embedded(pairDoc.head.textContent)===1 && shared,
    '双卡只含许可字体，不携带自备路径':hasFontNotice(pairDoc) && !pair.includes('/dsh-folio/fonts/') && !pair.includes(extraPath),
    '自备目录覆盖同名内置文件时不嵌入字体':redirected && skipped && embedded(external)===0 && !external.includes('/dsh-folio/fonts/') && !external.includes(extraPath),
  },{lookups,requests,bytes:files[0].blob.size,pairBytes:files[1].blob.size})
}

async function keepStyle(){
  await __boot()
  renderMessage('<div id="vcp-root"><h2>滚动测试</h2></div>','settled')
  await until(()=>folio('#vcp-root'))
  document.querySelector('.vcp-kind').click()
  await until(()=>document.querySelector('[data-theme="linear-dark"]'))
  document.querySelector('[data-theme="linear-dark"]').click()
  await until(()=>getComputedStyle(folio('#vcp-root')).backgroundColor==='rgb(22, 23, 29)')
  __scrollTo(0)
  await __wait(1150)
  __scrollTo(2900)
  await until(()=>folio('#vcp-root'))
  return verdict({'远距离滚动保留临时风格':getComputedStyle(folio('#vcp-root')).backgroundColor==='rgb(22, 23, 29)'})
}
Object.assign(additionalScenarios,{FAMILIES:diagramFamilies,FONTS:linkedFonts,KEEP:keepStyle})

// Run the exact snippets that authors see, including Markdown escaping and units.
async function authorExamples(){
  await __boot()
  const read=async file=>{
    const res=await fetch('/plugin/'+file)
    if(!res.ok)throw Error('缺少文档 '+file)
    return [...(await res.text()).matchAll(/\x60{3}html\n([\s\S]+?)\n\x60{3}/g)].map(m=>m[1])
  }
  const [guide,charts,actions,start]=await Promise.all(['DESIGN.md','styles/_CHARTS.md','VCP-INTERACTIONS.md','README.md'].map(read))
  const samples=[guide[0],...charts,...actions,start[0]]
  document.getElementById('scroller').style.height='10000px'
  const mount=document.getElementById('mount')
  renderMessage(samples.join('\n\n'),'settled')
  await until(()=>folioAll('#vcp-root').length===samples.length&&folio('.katex')&&folio('.mermaid svg'),12000)
  const roots=folioAll('#vcp-root')
  const [simple,stock,target,day,bound,note]=roots
  const lengths=root=>[...root.querySelectorAll('[data-folio-fill]')].map(e=>Math.round(parseFloat(e.style.width)*10)/10).join()
  const narrow=[]
  for(const width of [680,320,268]){
    mount.style.width=width+'px'
    await __wait(60)
    roots.forEach((root,i)=>{
      if(root.scrollWidth>root.clientWidth+1)narrow.push([i,width,root.scrollWidth,root.clientWidth])
    })
  }
  return verdict({
    'README 样例按 68、52、36 封生成三条横条':lengths(roots.at(-1))==='100,76.5,52.9' &&
      [...roots.at(-1).querySelectorAll('[data-folio-row]')].map(row=>row.textContent).join()==='月牙岛68 封,珊瑚岛52 封,薄荷岛36 封',
    '设计规范按原值比较':lengths(simple)==='50,100',
    '设计规范和 README 使用自由设计，无预设层':[simple,roots.at(-1)].every(root=>!root.hasAttribute('data-vcp-style')&&!root.getRootNode().querySelector('[data-folio-layer=theme]').textContent),
    '增减图统一刻度，保留零':lengths(stock)==='75,25,37.5,0',
    '目标轨道封顶，原值仍可见':lengths(target)==='70,100'&&target.innerText.includes('12 件 ↑'),
    '逐点读数与缺测行':day.querySelector('[role=slider]')?.ariaValueMax==='9'&&day.querySelector('tbody').textContent.includes('11:00缺失'),
    '复用示例中期号、总量、对比基准与最高读数一致':bound.querySelector('small')?.textContent==='第 12 期' &&
      bound.querySelector('strong')?.textContent==='156' && bound.textContent.includes('多 38 封') &&
      bound.querySelector('[data-folio-bind="highlights"]')?.textContent.includes('月牙岛最多，68 封，比上期多 22 封'),
    '原生控件和固定动作':!!note.querySelector('details')&&!!note.querySelector('button[data-folio-reply]'),
    '行间公式与中文流程图':!!folio('.katex')&&folio('.mermaid svg').textContent.includes('取平方根'),
    '三种宽度无横向溢出':!narrow.length,
  },{narrow,examples:samples.length})
}
Object.assign(additionalScenarios,{EXAMPLES:authorExamples})

// Three unthemed designs and an inline-styled trend in the same response.
// Exercise the real client, resize locally, export, then ask for a preset.
async function freeDesign() {
  await __boot()
  const files=captureFiles()
  const originals=await Promise.all(['report','service','article'].map(async name=>{
    const res=await fetch('/plugin/examples/free-'+name+'.html')
    if(!res.ok)throw Error('缺少样例 '+name)
    return (await res.text()).trim()
  }))
  const trend='<div id="vcp-root" style="--vcp-accent:#713e35;background:#faf7ef"><div data-folio-trend="件">'+
    '<span data-value="3">一月</span><span data-value="4">二月</span></div></div>'
  const mount=document.getElementById('mount')
  document.getElementById('scroller').style.height='6000px'
  renderMessage([...originals,trend].join('\n\n'),'settled')
  await until(()=>folioAll('#vcp-root').length===4 && folio('[data-folio-point]'))
  const roots=folioAll('#vcp-root')
  const [data,incident,essay,inline]=roots
  const layer=root=>root.getRootNode().querySelector('[data-folio-layer=theme]').textContent
  const style=el=>getComputedStyle(el)
  const color=()=>style(data.querySelector('[data-folio-fill]')).backgroundColor
  const independent=roots.every(root=>!layer(root) && !root.hasAttribute('data-vcp-style'))
    && new Set(roots.map(root=>style(root).backgroundColor)).size===4
  const rawColors=color()==='rgb(164, 60, 34)' &&
    style(inline.querySelector('[data-folio-point]')).backgroundColor==='rgb(113, 62, 53)'
  const before=vendorFiles().map(r=>r.name)
  const widths=[],issues=[]
  const tracks=e=>style(e).gridTemplateColumns.split(' ').length
  for(const width of [720,520,376,268,680]){
    mount.style.width=width+'px'
    await __wait(45)
    const actual=data.clientWidth
    const split=tracks(data.querySelector('.comparison'))
    const timeline=tracks(incident.querySelector('ol'))
    widths.push([width,actual,split,timeline])
    for(const root of roots)if(root.scrollWidth>root.clientWidth+1)issues.push([root.className,width,root.scrollWidth,root.clientWidth])
    const control=inline.querySelector('[data-folio-inspect]')
    control.focus({preventScroll:true})
    control.dispatchEvent(new KeyboardEvent('keydown',{key:'End'}))
    if(!control.hasAttribute('data-visible')||inline.scrollWidth>inline.clientWidth+1)issues.push(['inspect',width,inline.scrollWidth,inline.clientWidth])
    control.blur()
    if(split!==(actual<440?1:2)||timeline!==(incident.clientWidth<425?1:3))issues.push([width,actual,split,timeline])
  }
  const structure=!!essay.querySelector('article svg[viewBox]') && essay.querySelectorAll('p').length===2 &&
    data.querySelectorAll('[data-folio-fill]').length===3 && incident.querySelectorAll('li time').length===3
  const shell=shellOf(data)
  const click=kind=>shell.querySelector('[data-action='+kind+']').click()
  click('html')
  await until(()=>files.length===1)
  const html=await files[0].blob.text()
  const frame=document.createElement('iframe')
  frame.srcdoc=html
  document.body.append(frame)
  await until(()=>frame.contentDocument?.querySelector('.comparison'))
  const offline=[]
  for(const width of [640,300]){
    frame.style.width=width+'px'
    await __wait(55)
    offline.push(frame.contentWindow.getComputedStyle(frame.contentDocument.querySelector('.comparison')).gridTemplateColumns.split(' ').length)
  }
  frame.remove()
  click('png')
  await until(()=>files.length===2,7500)
  const png=await pixels(files[1].blob)
  const corner=png.read(22,22)
  shell.querySelector('.vcp-kind').click()
  await until(()=>document.querySelector('[data-theme="linear-dark"]'))
  document.querySelector('[data-theme="linear-dark"]').click()
  await until(()=>style(data).backgroundColor==='rgb(22, 23, 29)')
  const temporary=!!layer(data) && !layer(essay) && !layer(incident) && !!data.querySelector('.comparison')
  shell.querySelector('.vcp-kind').click()
  await until(()=>document.querySelector('.vcp-picker button'))
  document.querySelector('.vcp-picker button').click()
  await until(()=>!layer(data))
  const restore=color()==='rgb(164, 60, 34)' && style(data).backgroundColor==='rgb(255, 250, 242)' &&
    data===folio('.week') && !shell.textContent.includes('未匹配风格')
  click('source')
  await until(()=>shell.querySelector('.vcp-source'))
  const source=shell.querySelector('.vcp-source').textContent===originals[0]
  return verdict({
    '四张自写样式互不干扰且无主题层': independent,
    '数据、事件时间线、图文各有独立结构': structure,
    '原生条形和趋势图沿用作者主色': rawColors,
    '首次显示不加载预设库': !before.includes('vcp-themes.js'),
    '同一窗口切换卡宽，自动换行且不溢出': !issues.length && widths[0][2]===2 && widths[3][2]===1,
    '离线 HTML 可继续根据窗口宽度重排': offline.join()==='2,1' && !html.includes('data-vcp-style='),
    'PNG 保留自定义底色': corner==='255,250,242,255',
    '临时换肤再还原，结构和源码不变': temporary && restore && source,
  },{before,widths,issues,offline,corner,temporary,restore,source})
}
Object.assign(additionalScenarios,{FREE:freeDesign})

// This is the same source shown in the README and the style library.
async function whalePost() {
  await __boot()
  const response = await fetch('/plugin/examples/whale-post.html')
  if (!response.ok) throw Error('缺少小鲸邮局示例')
  const files = captureFiles()
  const mount = document.getElementById('mount')
  document.getElementById('scroller').style.height = '1200px'
  renderMessage(await response.text(), 'settled')
  await until(() => folioAll('.whale-post [data-folio-fill]').length === 3)
  const root = folio('.whale-post')
  const values = folioAll('[data-folio-value]').map(el => el.textContent)
  const rows = folioAll('[data-folio-fill]')
  // Let the browser paint the card after each resize. The outer
  // width alone can already be 760 while the illustration still uses 87%.
  const sizes = []
  async function resize(width) {
    mount.style.width = width + 'px'
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const range = document.createRange()
    range.selectNodeContents(folio('.night p'))
    const text = range.getBoundingClientRect()
    const letter = folio('.airmail rect').getBoundingClientRect()
    const clear =
      !letter.width || letter.left > text.right || letter.top > text.bottom || letter.bottom < text.top
    const sky = Math.round((100 * folio('svg.sky').getBoundingClientRect().width) / width)
    sizes.push({ width, client: root.clientWidth, scroll: root.scrollWidth, clear, sky, letter: !!letter.width })
  }
  for (const width of [760, 515, 410, 405, 404, 340, 290, 225, 760]) await resize(width)
  folio('summary').click()
  await until(() => folio('details[open] p')?.offsetHeight)
  const click = key => mount.querySelector('[data-action=' + key + ']').click()
  click('html')
  await until(() => files.length === 1)
  const html = await files[0].blob.text()
  const page = new DOMParser().parseFromString(html, 'text/html')
  const moon = folio('.sky circle[fill="#ffe69d"]').getBoundingClientRect()
  const moonX = moon.left + moon.width / 2 - root.getBoundingClientRect().left
  click('png')
  await until(() => files.length === 2, 8000)
  const image = await pixels(files[1].blob)
  const artwork = whaleArtwork(image)
  return verdict(
    {
      三座岛读数与总量相符:
        values.join() === '68 封,52 封,36 封' &&
        values.reduce((sum, v) => sum + parseInt(v, 10), 0) === Number(folio('.delivered strong').textContent),
      三条原生图表使用同一刻度且可区分:
        new Set(rows.map(r => getComputedStyle(r).backgroundImage)).size === 3 &&
        rows.every((bar, i) => Math.abs(parseFloat(bar.style.width) - ([68, 52, 36][i] * 100) / 68) < 0.01),
      各宽度下无横向溢出或飞信压字: sizes.every(
        ({ width, client, scroll, clear }) => client === width && scroll <= client + 1 && clear,
      ),
      回信可直接展开且静态导出保留状态:
        page.querySelector('details[open] p')?.textContent.includes('22 封') &&
        page.querySelectorAll('[data-folio-row]').length === 3 &&
        !page.querySelector('script,iframe'),
      窄屏切回桌面后插画与信封恢复原布局: sizes.every(({ width, sky, letter }) => {
        const expected = width < 290 ? 87 : width < 405 ? 66 : width < 510 ? 58 : 61
        return sky === expected && letter === (width >= 405)
      }),
      导出的图片保留鲸鱼月亮和波浪: artwork.visible,
      导出的月亮与宽屏原图对齐:
        image.width === 1520 && artwork.moonX !== null && Math.abs(artwork.moonX - moonX * 2) <= 3,
      导出的图片保留卡片圆角:
        image.read(0, 0) === '0,0,0,0' && image.read(image.width - 1, image.height - 1) === '0,0,0,0',
      示例在本地独立显示: !page.querySelector('[src],link[href]') && !/url\(\s*['"]?https?:/i.test(html),
    },
    { values, sizes, moonX, artwork, dimensions: [image.width, image.height], files: files.map(f => f.filename) },
  )
}
Object.assign(additionalScenarios, { WHALEPOST: whalePost })

// A long report with a large hero, counts, two lists and a footnote. The
// renderer only sees semantic structure and measured sizes, never class names.
async function desktopReport() {
  await __boot()
  const files=captureFiles()
  const mount=document.getElementById('mount')
  const resize=async width=>{
    mount.style.width=width+'px'
    await __wait(100)
  }
  await resize(860)
  const report='<div id="vcp-root"><style>'+
    '#vcp-root article{padding:44px;background:#eff6f7;color:#173f42}'+
    '#vcp-root h2{font-size:68px;margin:0}#vcp-root section{padding:32px;margin-block:24px}'+
    '#vcp-root b{font-size:100px}#vcp-root ol,#vcp-root ul{margin:0;padding:0;list-style:none}'+
    '#vcp-root li{padding-block:18px;font-size:15px}'+
    '@container folio-card (width < 600px){#vcp-root h2{font-size:23px}#vcp-root b{font-size:30px}}'+
    '</style><article><header>十二月</header><section><h2>交付汇总</h2><p>三条线路均已核对</p></section>'+
    '<section><b>132</b> 件</section><section><h3>检查记录</h3><ol><li>已出库</li><li>运输中</li><li>已签收</li></ol></section>'+
    '<section><h3>每日数量</h3><ul>'+Array.from({length:6},(_,i)=>'<li>周'+'一二三四五六'[i]+' · '+(17+i*2)+' 件</li>').join('')+
    '</ul></section><footer>备注 · 另有一件延迟</footer></article></div>'
  const button=()=>document.querySelector('#mount [data-action=compact]')
  const root=()=>folio('#vcp-root')
  const rendered=()=>folio('article')
  const font=target=>parseFloat(getComputedStyle(folio(target)).fontSize)
  const write=async(html,status='settled')=>{
    renderMessage(html,status)
    await until(rendered)
    await __wait(65)
  }
  const checks={}
  await write(report,'running')
  checks['流式期间保持版式']=!button()&&font('h2')===68
  await write(report)
  const text=rendered().textContent
  const compact=rendered().offsetHeight
  checks['长报告自动双栏，正文可读']=button()?.ariaPressed==='true'&&getComputedStyle(rendered()).display==='grid'&&
    font('h2')<=30&&font('b')<=38&&font('li')===15&&root().scrollWidth<=root().clientWidth+1
  async function click(act) {
    // The download hook receives the Blob before React re-enables the toolbar.
    // Wait for a usable control before clicking, including after PNG decoding.
    const enabled=()=>mount.querySelector('.vcp-shell[aria-busy="false"] button[data-action="'+act+'"]:enabled')
    await until(enabled)
    enabled().click()
  }
  await click('source')
  await until(()=>document.querySelector('#mount .vcp-source'))
  checks['不改写原始源码']=document.querySelector('#mount .vcp-source').textContent===report
  await click('source')
  await until(()=>button()&&!button().disabled)
  await click('html')
  await until(()=>files.length===1)
  const file=document.body.appendChild(document.createElement('iframe'))
  file.style='display:block;width:860px;height:1100px;border:0'
  file.srcdoc=await files[0].blob.text()
  await until(()=>file.contentDocument.querySelector('article'))
  const article=file.contentDocument.querySelector('article')
  checks['下载 HTML 保留桌面布局']=file.contentWindow.getComputedStyle(article).display==='grid'&&article.textContent===text
  file.style.width='680px'
  await __wait(50)
  checks['自适应列导出后在较窄桌面仍可并排']=file.contentWindow.getComputedStyle(article).display==='grid'
  file.style.width='380px'
  await __wait(50)
  checks['导出文件仍可按窄屏重排']=file.contentWindow.getComputedStyle(article).display==='block'&&
    file.contentWindow.getComputedStyle(article.querySelector('h2')).fontSize==='23px'
  file.remove()
  await click('png')
  await until(()=>files.length===2)
  const bitmap=await createImageBitmap(files[1].blob)
  checks['PNG 导出当前紧凑高度']=Math.abs(bitmap.height/2-compact)<2
  bitmap.close()
  await click('compact')
  await until(()=>button()?.ariaPressed==='false')
  const full=rendered().offsetHeight
  checks['恢复原版不丢内容']=compact<full*.65&&font('h2')===68&&font('b')===100&&
    !folio('[data-folio-fit]')&&rendered().textContent===text
  await click('html')
  await until(()=>files.length===3)
  checks['恢复后导出原版']=!(await files[2].blob.text()).includes('data-folio-fit')
  let trialWrites=0
  const observer=new MutationObserver(records=>{trialWrites+=records.length})
  observer.observe(root(),{attributes:true,subtree:true,attributeFilter:['data-folio-fit']})
  await resize(390)
  await until(()=>!button())
  await resize(860)
  await until(()=>button()?.ariaPressed==='false')
  observer.disconnect()
  checks['手选原版缩放时不试写网格']=trialWrites===0
  checks['宽度变化保留手选原版']=button()?.ariaPressed==='false'&&rendered().offsetHeight===full
  await click('compact')
  await until(()=>button()?.ariaPressed==='true')
  await resize(390)
  await until(()=>!button())
  checks['手机用作者原有规则']=!button()&&font('h2')===23&&!folio('[data-folio-fit]')
  await resize(860)
  await until(()=>button()?.ariaPressed==='true')
  checks['回到桌面无重排循环']=button()?.ariaPressed==='true'&&rendered().offsetHeight===compact&&rendered().textContent===text
  // Measure the settled layout even if the author animates every property.
  // The style must still be available to the report after the measurement.
  await write(report.replace('</style>', '#vcp-root *{transition:all .3s}</style>'))
  await until(()=>button()?.ariaPressed==='true')
  await click('compact')
  await until(()=>button()?.ariaPressed==='false')
  checks['过渡中的报告可立即恢复原高']=rendered().offsetHeight===full&&font('h2')===68
  await click('compact')
  await until(()=>button()?.ariaPressed==='true')
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  checks['测量后按系统偏好保留作者过渡']=rendered().offsetHeight===compact&&
    getComputedStyle(folio('h2')).transitionDuration===(reduced?'0s':'0.3s')
  await write(report.replace('<section><b>', '<section style="min-width:580px"><b>'))
  checks['双栏会溢出就退回单栏']=getComputedStyle(rendered()).display==='block'&&root().scrollWidth<=root().clientWidth+1
  await write(report.replace('<section><h2>', '<section style="width:520px"><h2>'))
  checks['首列不挡住邻列']=getComputedStyle(rendered()).display==='block'&&root().scrollWidth<=root().clientWidth+1
  // Fixed sections can fit the current card but overlap a neighbour when a
  // downloaded, script-free report is reopened at a narrower desktop width.
  for(const [name,element] of [
    ['width','<section style="width:345px"><h2>'],
    ['min-width','<section style="min-width:345px"><h2>'],
    ['列内固定宽度','<section><h2 style="width:310px">'],
  ]){
    await write(report.replace('<section><h2>',element))
    const index=files.length
    await click('html')
    await until(()=>files.length===index+1)
    const offline=document.body.appendChild(document.createElement('iframe'))
    offline.style='display:block;width:860px;height:1100px;border:0'
    offline.srcdoc=await files[index].blob.text()
    await until(()=>offline.contentDocument.querySelector('article'))
    const body=offline.contentDocument.querySelector('article')
    const grid=()=>offline.contentWindow.getComputedStyle(body).display==='grid'
    const wide=grid()
    offline.style.width='680px'
    await __wait(50)
    const [left,right]=[...body.querySelectorAll('section')].map(el=>el.getBoundingClientRect())
    const stacked=!grid()&&left.bottom<=right.top+1&&body.scrollWidth<=body.clientWidth+1
    offline.style.width='860px'
    await __wait(50)
    checks['导出时保留 '+name+' 的安全分栏宽度']=wide&&stacked&&grid()&&body.textContent===text
    offline.remove()
  }
  for(const [name,source] of [
    ['作者标记保留',report.replace('id="vcp-root"','id="vcp-root" data-folio-layout="original"')],
    ['交互内容',report.replace('</footer>', '<details><summary>备注</summary>一件</details></footer>')],
    ['脚本内容',report.replace('</footer>', '<script>void 0</script></footer>')],
    ['非报告',report.replaceAll('section','div')],
    ['紧凑原稿',report.replace('68px','26px').replace('100px','30px')],
  ]){
    await write(source)
    checks[name+'保持原样']=!button()&&!folio('[data-folio-fit]')&&getComputedStyle(rendered()).display==='block'
  }
  // Resource hydration changes the preferred column widths but not the stage.
  await write(report.replace('<section><h2>','<section data-vcp-preset="wabi_sabi"><h2>')
    .replace('</style>','#vcp-root section[data-vcp-color-done]{width:520px}</style>'))
  await until(()=>folio('[data-vcp-color-done]'))
  checks['异步配色后重新核对列宽']=getComputedStyle(rendered()).display==='block' && root().scrollWidth<=root().clientWidth+1
  await write(report,'interrupted')
  checks['中断结果不接管布局']=!button()&&!!folio('#vcp-root')&&!folio('[data-folio-fit]')
  // Flush multiple distinct deltas on a single renderer. Only the last delta
  // changes the stylesheet and title. A final settled frame reuses both.
  const renderer=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/folio-render.js')).name)
  const probe=document.createElement('div')
  const reports=[]
  const surface=renderer.mount(probe,{},state=>reports.push(state))
  const replace=CSSStyleSheet.prototype.replaceSync
  let parses=0
  CSSStyleSheet.prototype.replaceSync=function(text){
    if(text.includes('--folio-test-progress'))parses++
    return replace.call(this,text)
  }
  try{
    for(let i=0;i<5;i++){
      const title=i<3?'开始':'结束'
      const source='<div id="vcp-root"><style>p{--folio-test-progress:'+(i<3?1:2)+'}</style><h2>'+title+'</h2><p>'+i+'</p></div>'
      surface.update({source,page:false,streaming:i<4,override:''})
      await surface.settle()
    }
    checks['流式正文更新复用相同 CSS，变更时重新处理']=parses===2&&probe.shadowRoot.querySelector('p').textContent==='4'&&
      /--folio-test-progress:\s*2/.test(probe.shadowRoot.querySelector('[data-folio-layer=author]').textContent)
    checks['只通知新的渲染状态']=reports.map(s=>s.title).join()==='开始,结束'
  }finally{
    CSSStyleSheet.prototype.replaceSync=replace
    surface.destroy()
  }
  return verdict(checks,{compact,full,parses,trialWrites})
}
Object.assign(additionalScenarios,{DESKTOPREPORT:desktopReport})

// The host retains its original assistant row and all native controls. React
// updates the same text nodes as DSH, including adjacent and split literals.
function chatRow(nodes,text,options){
  const h=React.createElement
  const {status='settled',id='reply',provider='@deepseek-ai/dsh-client-ui-chat',kind='assistant-step',
    block='text',rendered=text,group='response',lead,tail,key='node-'+id,missing=false}=options
  const data={status,blocks:[{kind:block,text}],time:100}
  nodes.clear()
  if(!missing)nodes.set(key,{kind,id,key,data})
  const body=h('div',{className:'fixture_markdown','data-text-interaction-source':status==='settled'?'':undefined},
    lead,rendered,tail)
  return h('div',{'data-chat-flow-kind':kind,'data-chat-group-part':group,'data-chat-node-key':key},
    h('div',{'data-plugin':provider},h('div',{'data-streaming':status==='running'||undefined},
      h('div',null,options.wrap?options.wrap(body):body,status==='interrupted'?h('span',null,'回复已中断'):null))))
}
async function chatFixture(){
  await __boot()
  __scrollTo(2900)
  const mount=document.getElementById('mount')
  const root=ReactDOM.createRoot(mount)
  const {comp:Toolbar}=registrations.get('conversation.input.left')
  const nodes=new Map()
  const useChat=select=>select({nodes})
  const h=React.createElement
  const find=s=>mount.querySelector(s)
  const view=async(text,options={})=>{
    const {scope='example',session=scope,visible=true}=options
    const seat=chatRow(nodes,text,options)
    root.render(h('div',{'data-conversation-session':session},h('div',{'data-conversation-scroll':'',style:{height:'550px',overflow:'auto'}},
      visible?seat:null,h(Toolbar,{sessionId:scope,useChat}))))
    await __wait(50)
  }
  return {mount,root,view,find,h}
}
async function assistantCompatibility() {
  localStorage.setItem('test.unrelatedPreference','1')
  localStorage.setItem('dsh.dsh-folio.aesthetic','1')
  const {view,find,root,h}=await chatFixture(),checks={}
  checks['无助手或代码槽位']=![...registrations.keys()].some(key=>key.startsWith('conversation.chat.')||key.startsWith('dsh-folio.'))
  const table='验收已完成。\n\n| 批次 | 完成 |\n|---|---:|\n| 甲 | 3 |\n| 乙 | 2 |\n| 丙 | 5 |'
  for(const [label,text,opts] of [
    ['保留原表',table,{}],['围栏','```html\n'+CARD_PLAIN+'\n```',{}],
    ['完整页面','<html>\n'+CARD_PLAIN+'\n</html>',{}],
    ['注释','<!--\n'+CARD_PLAIN+'\n-->',{}],
    ['用户',CARD_PLAIN,{kind:'user'}],['思考',CARD_PLAIN,{block:'reasoning'}],
    ['折叠思考',CARD_PLAIN,{group:'reasoning'}],['工具',CARD_PLAIN,{kind:'tool'}],
    ['其他插件拥有节点',CARD_PLAIN,{provider:'custom-owner'}],['缺少原始数据',CARD_PLAIN,{missing:true}],
    ['会话不符',CARD_PLAIN,{session:'other'}],['源码不符',CARD_PLAIN,{rendered:CARD_PLAIN.replace('probe-card','edited')}],
    ['代码子树',CARD_PLAIN,{rendered:h('pre',null,h('code',null,CARD_PLAIN))}],
  ]){
    await view(text,opts)
    checks[label]=!find('[data-folio-mount]')&&find('.fixture_markdown').textContent===(typeof opts.rendered==='string'?opts.rendered:text)
  }
  checks['非卡片未加载引擎']=vendorFiles().length===0
  await view(CARD_PLAIN)
  await until(()=>folio('.t'))
  find('#dsh-folio-toggle').click()
  await until(()=>find('[aria-label=更多操作]'))
  find('[aria-label=更多操作]').click()
  await __wait(50)
  checks['保留普通表格，不清空无关的浏览器偏好']=!find('[data-setting=tables]')&&localStorage.getItem('test.unrelatedPreference')==='1'
  const el=find('.fixture_markdown')
  find('[data-setting=render]').click()
  await until(()=>!find('[data-folio-mount]'))
  checks['关闭设置原位恢复原文']=el.isConnected&&el.textContent===CARD_PLAIN&&!folio('.t')&&find('[data-setting=render]').ariaChecked==='false'
  find('[data-setting=render]').click()
  await until(()=>folio('.t'))
  checks['重新开启时无需重载，原生消息只挂载一次']=el.isConnected&&find('[data-setting=render]').ariaChecked==='true'&&folioAll('.t').length===1
  __H.dispose()
  await until(()=>!find('[data-folio-mount]')&&!find('[data-setting=render]'))
  checks['卸载不留占位、私有槽位或观察器']=!registrations.size&&el.textContent===CARD_PLAIN
  await view(CARD_PLAIN+'\n结语')
  checks['卸载后原文继续由宿主更新']=el.textContent===CARD_PLAIN+'\n结语'&&!folio('.t')
  root.unmount()
  return verdict(checks)
}
Object.assign(additionalScenarios,{ASSISTANTCOMPAT:assistantCompatibility})

async function mixedSlots() {
  const {view,find,root,h}=await chatFixture(),checks={}
  const lead=h('div',{id:'gallery'},h('button',null,'图片甲'),h('button',null,'图片乙'))
  const tail=h('pre',null,h('code',null,CARD_PLAIN))
  await view(CARD_PLAIN,{lead,tail,rendered:['\n',CARD_PLAIN,'\n']})
  await until(()=>folio('.t'))
  const paper=folio('.t'), code=find('code'), photo=find('#gallery button')
  photo.focus()
  await view(CARD_PLAIN,{lead,tail,rendered:['\n',CARD_PLAIN,'\n']})
  checks['保留图片、原生代码与焦点']=find('#gallery button')===photo&&document.activeElement===photo&&code===find('code')&&code.textContent===CARD_PLAIN
  await view(CARD_PLAIN,{lead:h('figure',null,'新图库'),tail,rendered:['\n',CARD_PLAIN,'\n']})
  checks['图库变化不重建卡片和代码']=!!find('figure')&&folio('.t')===paper&&find('code')===code
  const raw='<div id="vcp-root"><style>\n.a{}\n\n.b{}\n</style>\n\n<p>分段卡</p>\n\n</div>'
  const blocks=['<div id="vcp-root"><style>\n.a{}','\n',h('p',{key:'p'},'.b{}\n','</style>'),'\n','<p>分段卡</p>','\n','</div>']
  await view(raw,{rendered:blocks})
  await until(()=>folio('p')?.innerText==='分段卡')
  checks['有空行的卡片按来源复原']=!find('.fixture_markdown').innerText.includes('.b{}')
  // After blank lines, DSH strips the CSS paragraph's indent but keeps the HTML block's.
  const header='<div id="vcp-root" lang="zh-CN">\n  <style>\n.a{}'
  const css='.report{color:#036}\n</style>'
  const section='  <section class="report">内容</section>\n</div>'
  const card=header+'\n\n  '+css+'\n\n'+section
  const layout=(first,last)=>[first,'\n',h('p',{key:'css'},css),'\n',last]
  const show=(first,last)=>view('导语\n\n'+card,{lead:h('p',null,'导语'),rendered:['\n',...layout(first,last)]})
  await show(header,section)
  await until(()=>folio('.report')?.textContent==='内容')
  checks['同卡的段落去缩进、HTML 保留缩进时只显示一张卡并保留导语']=folioAll('.report').length===1&&
    find('p').textContent==='导语'&&!find('.fixture_markdown').textContent.includes('vcp-root')
  find('[data-action=source]').click()
  await until(()=>find('.vcp-source'))
  checks['查看源码保留原始空行和缩进']=find('.vcp-source').textContent===card
  find('[data-action=source]').click()
  await until(()=>!find('.vcp-source'))
  for(const [label,first,last] of [
    ['单换行后的缩进被删',header.replace('  <style>','<style>'),section],
    ['空行后的两空格变成一空格',header,section.slice(1)],
    ['分块正文被改写',header,section.replace('内容','改写')],
  ]){
    await show(first,last)
    checks[label+'时保留宿主文字']=!find('[data-folio-mount]')&&
      find('.fixture_markdown').textContent===['导语',first,css,last].join('\n')
  }
  const similar=card.replace('\n\n'+section,'\n'+section)
  await view([card,similar,CARD_PLAIN].join('\n\n'),{rendered:[...layout(header,section),'\n',CARD_PLAIN]})
  await until(()=>folio('.t'))
  checks['两张卡折行后无法区分时只显示后面的独立卡']=folioAll('#vcp-root').length===1&&
    find('.fixture_markdown').textContent.includes(section)
  for(const sample of [CARD_PLAIN,'<div id="vcp-root">','<!--','<html>']){
    const escaped=sample.replaceAll('<','&lt;').replaceAll('>','&gt;')
    await view(escaped+'\n\n'+raw,{lead:h('p',null,sample),rendered:['\n',...blocks]})
    await until(()=>folio('p')?.innerText==='分段卡')
    checks['转义示例和后面的真卡互不干扰 '+sample.slice(0,25)]=find('p').textContent===sample&&
      document.querySelectorAll('[data-folio-mount]').length===1
  }
  const multi=CARD_PLAIN+CARD_PLAIN+'\n中间段\n'+CARD_PLAIN+'\n结语'
  await view(multi)
  await until(()=>folioAll('.t').length===3)
  checks['相邻卡片不吞掉正文']=find('.fixture_markdown').innerText.includes('中间段')&&find('.fixture_markdown').innerText.includes('结语')
  const anchors=[...document.querySelectorAll('[data-folio-mount]')]
  const transfers=[]
  const observer=new MutationObserver(changes=>transfers.push(...changes))
  observer.observe(find('.fixture_markdown'),{childList:true})
  await view(multi,{tail:h('pre',null,h('code',null,'另一个围栏'))})
  observer.disconnect()
  checks['同一文本内的相邻卡片不因旁边的变化而移动']=anchors.length===3&&
    !transfers.some(change=>[...change.removedNodes].some(child=>anchors.includes(child)))
  await view(multi,{key:'other-key',id:'changed'})
  await until(()=>folioAll('.t').length===3)
  checks['复用历史行时按新消息重新挂载']=anchors.every(el=>!el.isConnected)&&!find('.fixture_markdown').textContent.includes('vcp-root')
  await view(multi,{key:'other-key',id:'changed',session:'wrong-session'})
  checks['会话归属变化马上恢复原文']=!find('[data-folio-mount]')&&find('.fixture_markdown').textContent===multi
  await view(multi,{key:'other-key',id:'changed'})
  await until(()=>folioAll('.t').length===3)
  await view(multi,{provider:'alternative'})
  checks['其他插件接替后没有残留']=!folio('.t')&&find('.fixture_markdown').textContent===multi
  await view(multi)
  await until(()=>folioAll('.t').length===3)
  await view(multi,{visible:false})
  checks['历史行回收后不留卡片']=!find('[data-folio-mount]')&&!folio('.t')
  root.unmount()
  return verdict(checks)
}
async function nativeStream(){
  const {view,root,find,h}=await chatFixture(),checks={}
  const lead=h('p',null,'前文'), tail=h('pre',null,h('code',null,'正常代码'))
  const draw=(content,status='running')=>view('前文\n'+content+'\n\n~~~js\n正常代码\n~~~',
    {status,lead,tail,rendered:['\n',content,'\n']})
  await draw('<div id="vcp-ro')
  const intro=find('p'),code=find('code')
  checks['不隐藏未匹配的开始标签']=find('.fixture_markdown').textContent.includes('vcp-ro')&&!folio('.t')
  await draw(CARD_PLAIN)
  await until(()=>folio('.t'))
  const first=folio('.t')
  await draw(CARD_PLAIN+'\n后文','settled')
  checks['从流式到终态保留原生节点']=intro===find('p')&&code===find('code')&&folio('.t')===first&&!find('.fixture_markdown').textContent.includes('vcp-root')
  await draw(CARD_PLAIN+'\n后文','interrupted')
  checks['中断由宿主显示一次']=intro===find('p')&&code===find('code')&&find('.fixture_markdown').innerText.includes('后文')&&find('[data-chat-node-key]').innerText.split('回复已中断').length===2
  await draw('普通回答','settled')
  checks['原文改写不回填过期源码']=find('.fixture_markdown').textContent.includes('普通回答')&&!folio('.t')&&!find('.fixture_markdown').textContent.includes('vcp-root')
  await view(CARD_PLAIN+'只保留结语')
  await until(()=>folio('.t'))
  await view('只保留结语')
  checks['宿主更新为同名结语时不恢复旧卡']=!folio('.t')&&find('.fixture_markdown').textContent==='只保留结语'
  await view(CARD_PLAIN.slice(0,-6),{status:'running'})
  await until(()=>folio('.t'))
  await view(CARD_PLAIN.slice(0,-6),{status:'interrupted'})
  checks['未闭合中断恢复原文']=!folio('.t')&&find('.fixture_markdown').textContent===CARD_PLAIN.slice(0,-6)
  const unfinished='<div id="vcp-root">错误片段'
  const fence=h('pre',{key:'native-fence'},h('code',null,'</div>'))
  const after=unfinished+'\n\n~~~html\n</div>\n~~~\n\n'+CARD_PLAIN
  await view(after,{rendered:[unfinished,'\n',fence,'\n',CARD_PLAIN]})
  await until(()=>folio('.t'))
  checks['围栏中的结束标签保留为代码，下一张独立卡片可显示']=find('code').textContent==='</div>'&&
    find('.fixture_markdown').textContent.includes(unfinished)&&folioAll('.t').length===1
  const wrapped={status:'running',wrap:body=>h('div',null,h('div',null,body))}
  await view(CARD_PLAIN,wrapped)
  await until(()=>folio('.t'))
  const stable=folio('.t')
  await view(CARD_PLAIN+'\n追加',wrapped)
  checks['多层布局下流式追加正文保留已闭合卡片']=stable===folio('.t')&&find('.fixture_markdown').innerText.includes('追加')
  await view(CARD_PLAIN+'\n追加',{...wrapped,rendered:h('p',null,CARD_PLAIN+'\n追加')})
  checks['同文改为转义段落后不沿用缓存']=!find('[data-folio-mount]')&&find('p').textContent===CARD_PLAIN+'\n追加'
  for(const [label,wrap] of [
    ['第三方子树',body=>h('div',{'data-plugin':'foreign'},body)],
    ['控件子树',body=>h('div',{role:'button'},body)],
    ['重复候选',body=>h('div',null,body,h('div',{className:'duplicate_markdown'},CARD_PLAIN))],
  ]){
    await view(CARD_PLAIN,{wrap})
    checks[label+'不挂载卡片']=!find('[data-folio-mount]')&&find('.fixture_markdown').textContent===CARD_PLAIN
  }
  await view('<div id="vcp-root"><h2>操作</h2><script>input("本页确认")</script></div>')
  await until(()=>find('.vcp-run button'))
  find('.vcp-run button').click()
  await until(()=>find('.vcp-confirm'))
  const frame=find('iframe'),context=frame.contentWindow,slot=find('[data-folio-mount]'),md=find('.fixture_markdown')
  for(const [label,move] of [
    ['缺少',undefined],['抛出异常',()=>{throw new DOMException('Unsupported','HierarchyRequestError')}],
  ]){
    const paragraph=document.createElement('p'),newline=document.createTextNode('\n')
    paragraph.textContent='新段落'
    md.moveBefore=move
    try{
      slot.after(paragraph,newline)
      await __wait(50)
      checks['moveBefore '+label+'时保留段落顺序及原沙箱']=paragraph.nextSibling===newline&&newline.nextSibling===slot&&
        frame.isConnected&&frame.contentWindow===context&&!!find('.vcp-confirm')
    }finally{
      delete md.moveBefore
      paragraph.remove()
      newline.remove()
      await __wait(20)
    }
  }
  // A completed stream can have the exact same content and report as its
  // last frame. Pairing must update even without another renderer callback.
  const nodes=new Map(),useChat=select=>select({nodes})
  const Toolbar=registrations.get('conversation.input.left').comp
  const drawPair=status=>{
    const base=chatRow(nodes,CARD_PLAIN,{id:'base'})
    const next=new Map()
    const reply=chatRow(next,CARD_PLAIN.replace('probe-card','second'),{id:'second',status})
    for(const [key,node] of next)nodes.set(key,node)
    root.render(h(React.Fragment,null,base,reply,h(Toolbar,{sessionId:'test-chat',useChat})))
  }
  const buttons=()=>[...document.querySelectorAll('.vcp-tools [data-action=compare]')]
  drawPair('running')
  await until(()=>buttons().length===2&&!buttons()[0].disabled&&buttons()[1].disabled&&folioAll('.t').length===2)
  buttons()[0].click()
  await until(()=>buttons()[0].ariaPressed==='true')
  const second=folioAll('.t')[1]
  drawPair('settled')
  await until(()=>buttons().length===2&&!buttons()[1].disabled)
  await __wait(80)
  checks['已选基准时另一条流式回复结束即可配对']=buttons()[0].ariaPressed==='true'&&
    buttons()[1].hasAttribute('data-pairing')&&buttons()[1].ariaLabel==='与基准卡对比'&&folioAll('.t')[1]===second
  root.unmount()
  return verdict(checks)
}

// The session commit must dispose the sandbox immediately. Rendering the
// replacement preview can take more frames while its row enters the viewport.
async function checkChatSwitch(mount, switchSession) {
  const from=mount.querySelector('[data-conversation-session="a"]')
  const frame=from?.querySelector('iframe'), pending=from?.querySelector('.vcp-confirm')
  const previous=frame?.closest('[data-vcp-card]')?.dataset.vcpCard
  if(!previous || pending?.querySelector('p')?.textContent!=='本页确认') throw Error('会话甲未进入待确认状态')

  const next=()=>mount.querySelector('[data-conversation-session="b"]')
  let committed=false, leak=''
  const observer=new MutationObserver(records=>{
    if(!next() || leak) return
    committed=true
    // Remember even a transient insertion that was removed before delivery.
    const seen=selector=>mount.querySelector(selector) || records.some(record=>
      [...record.addedNodes].some(node=>node instanceof Element && (node.matches(selector) || node.querySelector(selector))))
    if(frame.isConnected || seen('iframe')) leak='会话乙出现交互框'
    else if(pending.isConnected || seen('.vcp-confirm')) leak='会话乙出现待确认回复'
  })
  observer.observe(mount,{subtree:true,childList:true,attributes:true,attributeFilter:['data-conversation-session']})
  try {
    await switchSession()
    await until(function sessionBCommitted(){return committed})
    await until(function staticPreviewInSessionB(){
      if(leak) throw Error(leak)
      const row=next()?.querySelector('[data-chat-node-key="node-shared-id"]')
      const title=row && folio('h2',row)
      if(!title) return false
      if(title.getRootNode().host.dataset.vcpCard===previous) throw Error('会话乙复用了会话甲的卡片实例')
      if(title.textContent!=='操作') throw Error('会话乙的静态标题不符')
      return row.querySelector('.vcp-run button')?.textContent.includes('仅运行此卡')
    })
  } finally {
    observer.disconnect()
  }
}

async function cardScope(reading=false) {
  const {mount,root,view}=await chatFixture(),checks={}
  const source='<div id="vcp-root"><input value="初始"><details><summary>内容</summary>说明</details></div>'
  const script='<div id="vcp-root"><h2>操作</h2><script>input("本页确认")</script></div>'
  const draw=async(sessionId,startedAt=1,text=source)=>{
    if(!reading) return view(text,{scope:sessionId,id:'shared-id'})
    const block={kind:'text',text}
    const props={source:'assistant',block,folioScope:sessionId,presentation:{startedAt}}
    const reader=registrations.get('dsh-better-display.block')
    root.render(React.createElement(reader.comp,{...props,matched:reader.desc.select(props)}))
    await __wait(80)
  }
  const label=reading?'阅读页':'对话页'
  await draw('a')
  await until(()=>folio('input'))
  const control=folio('input')
  control.value='会话甲'
  folio('details').open=true
  await draw('a')
  checks[label+'原地刷新保留表单']=folio('input')===control&&control.value==='会话甲'&&folio('details').open
  await draw('b')
  await until(()=>folio('input'))
  checks[label+'换会话不沿用其他会话的输入和展开状态']=!control.isConnected&&folio('input').value==='初始'&&!folio('details').open
  if(reading){
    folio('input').value='上条内容'
    await draw('b',2)
    await until(()=>folio('input'))
    checks['阅读页切换另一条消息时重置交互']=folio('input').value==='初始'
  }
  await draw('a',3,script)
  await until(()=>mount.querySelector('.vcp-run button'))
  mount.querySelector('.vcp-run button').click()
  await until(()=>mount.querySelector('.vcp-confirm'))
  if(reading) await draw('b',3,script)
  else await checkChatSwitch(mount,()=>draw('b',3,script))
  checks[label+'单次运行和待确认回复不跨会话']=!mount.querySelector('iframe,.vcp-confirm')&&!!folio('h2')
  root.unmount()
  return verdict(checks)
}
pausedReaderScenarios.CARDSCOPE=()=>cardScope(true)
Object.assign(additionalScenarios,{MIXEDSLOTS:mixedSlots,NATIVESTREAM:nativeStream,CARDSCOPE:()=>cardScope(false)})

async function trendStream() {
  await __boot()
  const checks={}
  const begin='<div id="vcp-root"><details><summary>备注</summary>说明</details><div data-folio-trend="">'
  const point=x=>'<span data-value="'+(x+2)+'" data-x="'+x+'">第'+x+'天</span>'
  const end='</div></div>'
  const readings=()=>folio('[data-folio-readings]')
  const write=async(text,count,status='running')=>{
    renderMessage(text,status)
    await until(()=>folioAll('[data-folio-values] tr').length===count)
  }
  const one=begin+point(1),two=one+point(2),three=two+point(3)
  await write(one,1)
  checks['单点回退表展开']=readings().open&&!folio('[data-folio-graph]')
  const note=folio('details')
  note.open=true
  await write(two,2)
  checks['成图后原始数据表默认折叠']=!readings().open&&!!folio('[data-folio-graph]')
  readings().open=true
  await write(three,3)
  checks['同一图追加数据保留手动展开']=readings().open
  readings().open=false
  await write(three+point(2)+end,4,'settled')
  checks['坐标失序回退为表格时展示全部原始值']=readings().open&&!folio('[data-folio-graph]')&&folio('[data-folio-values]').textContent.includes('第3天')
  checks['无关的展开项不受影响']=note.isConnected&&note.open
  return verdict(checks)
}
Object.assign(additionalScenarios,{TRENDSTREAM:trendStream})
