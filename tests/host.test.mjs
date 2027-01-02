import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer, request } from 'node:http'
import { Writable } from 'node:stream'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
import { EventEmitter, once } from 'node:events'
import childProcess, { spawn } from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'
import { cp, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// The host must never use the developer's preferences, fonts or style docs in tests.
const root = await realpath(await mkdtemp(path.join(tmpdir(), '画页 host-')))
const file = (...parts) => path.join(root, ...parts)
const profileRoot=file('home','storages','dsh-folio')
const stateFile=path.join(profileRoot,'settings.json')
const personal=path.join(profileRoot,'styles')
const peer={principal:{kind:'owner'},signal:new AbortController().signal}
let webPeer=peer
const channel='/dsh-folio'
const routes=new Map()
const stops=[]
let prompt
let assemble
let provider
let dispatch
const connectionCall=(method,payload,signal)=>dispatch(method,payload,signal,peer)
for (const dir of ['home','assets/fonts','assets/vendor','external','additional','styles']) {
  await mkdir(file(dir),{recursive:true})
}
await cp(new URL('../lib',import.meta.url),file('lib'),{recursive:true})
await writeFile(file('package.json'),'{"type":"module"}')
await mkdir(profileRoot,{recursive:true})
await writeFile(stateFile,JSON.stringify({render:true, aesthetic:true, style:'linear-dark', personalFonts:false}))
await cp(new URL('../styles',import.meta.url),file('styles'),{recursive:true})
await writeFile(file('styles/_FONT_ALIASES.md'),'| 文字 | Demo-Subset | demo.woff2 | 123 |\n| 文字 | None-Subset | none.ttf | 0 |')
const templateIndex = await readFile(file('styles/_INDEX.md'), 'utf8')
await writeFile(file('assets/fonts/demo.woff2'),'internal')
await writeFile(file('external/demo.woff2'),'external')
await writeFile(file('additional/中文.ttf'),'extra')
await cp(new URL('../assets/vendor/vcp-themes.js',import.meta.url),file('assets/vendor/vcp-themes.js'))
await writeFile(file('assets/vendor/card.js'),'const card = 1')
await writeFile(file('assets/vendor/ignore.txt'),'unavailable')
await mkdir(file('outside'))
await writeFile(file('outside/outside.js'),'outside')
// Directory junctions do not require Windows Developer Mode or administrator access.
await symlink(file('outside'), file('assets/vendor/other'), process.platform === 'win32' ? 'junction' : 'dir')
if (process.platform !== 'win32') await symlink(file('outside/outside.js'),file('assets/vendor/other.js'))
const old=process.env.DSH_HOME
process.env.DSH_HOME=file('home')
const {apply}=await import(pathToFileURL(file('lib/index.js')))
if (old==null) delete process.env.DSH_HOME
else process.env.DSH_HOME=old

const services={
  systemPrompt:{ section(spec){prompt=spec;return ()=>{prompt=null}} },
  settings:{},
  webServer:{register(route){routes.set(route.path,route.handler);return ()=>routes.delete(route.path)}},
  get llm(){return provider},
}
apply({
  get:key=>services[key],
  effect:fn=>stops.push(fn()),
  on(event,handler){
    assert.equal(event,'system-prompt/assemble')
    assemble=handler
    return ()=>{assemble=null}
  },
  inject:(keys,fn)=>fn({connection:{rpc:{handle:(name,handler)=>{assert.equal(name,channel);dispatch=handler}}}}),
},{fontsRoot:file('external'),fontRoots:[file('external'),file('external','.') ]})
const server=createServer((req,res)=>{
  const prefix = [...routes.keys()].filter(key => req.url.startsWith(key + '/')).sort((a,b) => b.length - a.length)[0]
  const handler = routes.get(prefix)
  if (handler) return handler(req,res,webPeer)
  res.writeHead(404).end()
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const get=(url,options)=>fetch(origin+url,options)
function send(method,payload,opts={}) {
  const {headers,...options}=opts
  const message={type:'client-request',rpcId:'case',method,payload}
  return get(channel+'/'+method,{method:'POST',headers:{'Content-Type':'application/json',origin,...headers},body:JSON.stringify(message),...options})
}
async function rpc(method,payload) {
  const res=await send(method,payload)
  assert.equal(res.status,200)
  const msg=await res.json()
  assert.equal(msg.type,'server-response')
  assert.equal(msg.rpcId,'case')
  assert.equal(msg.result.ok,true)
  return msg.result.value
}
after(async()=>{
  server.closeAllConnections()
  await new Promise(resolve=>server.close(resolve))
  for(const stop of stops) stop()
  await rm(root,{recursive:true,force:true})
  assert.equal(routes.size,0)
  assert.equal(prompt,null)
  assert.equal(assemble,null)
})

test('启动时同步恢复设置，显式配置的字体根去重，连接 RPC 与 HTTP 一致', async()=>{
  const state=await rpc('get-state')
  assert.equal(state.hostVersion,JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version)
  assert.equal(state.render,true)
  assert.equal(state.aesthetic,true)
  assert.equal(state.fontsRoot,'shared')
  assert.deepEqual(state.extraFonts,[])
  assert.equal(state.preferredStyle,'linear-dark')
  assert.deepEqual((await connectionCall('get-state')).value,state)
  assert.equal(prompt.name,'dsh-folio:vcp')
  assert.match(prompt.text(),/Linear 暗色/)
  assert(!prompt.text().includes(root))
  assert(!prompt.text().includes('禁止调用'))
})

test('DSH_HOME 空白与两种主目录写法都读取实例的配置', async () => {
  const home = file('临时用户')
  const folder = path.join(home, '.dsh', 'storages', 'dsh-folio')
  await mkdir(folder, { recursive: true })
  await writeFile(path.join(folder, 'settings.json'), '{"render":false}')
  const keys = ['HOME', 'USERPROFILE', 'DSH_HOME']
  const saved = keys.map(key => process.env[key])
  try {
    process.env.HOME = process.env.USERPROFILE = home
    assert.equal(homedir(), home)
    for (const dir of ['  ', '~/.dsh', '~\\.dsh']) {
      process.env.DSH_HOME = dir
      const url = pathToFileURL(file('lib/index.js'))
      url.searchParams.set('profile', dir)
      const host = await import(url)
      let read
      host.apply({
        get: key => services[key],
        effect() {},
        inject: (_, fn) => fn({ connection: { rpc: { handle: (_, call) => { read = call } } } }),
      })
      assert.equal((await read('get-state',undefined,undefined,peer)).value.render, false, dir)
    }
  } finally {
    keys.forEach((key, i) => {
      if (saved[i] == null) delete process.env[key]
      else process.env[key] = saved[i]
    })
  }
})

test('AuraBot 私聊、群聊、委派与自定义预设均不接收卡片协议或固定风格',()=>{
  const normal=prompt.text()
  assert.match(normal,/Linear 暗色/)
  const session=agentPreset=>({header:{agentPreset}})
  for(const preset of ['aurabot-private','aurabot-private-long','aurabot-group-owner','aurabot-social',
    'aurabot-autotelic','aurabot-subagent','aurabot','AuraBot-custom']){
    assert.equal(prompt.text({session:session(preset)}),'',preset)
    assert.equal(prompt.text({scope:{session:session(preset)}}),'',preset)
  }
  for(const preset of ['standard','agent-aurabot','aurabotany','',undefined]){
    assert.equal(prompt.text({agent:{session:session(preset)}}),normal)
  }
  // A name in user-controlled text is never a routing signal.
  assert.equal(prompt.text({session:{header:{title:'aurabot-private'},cwd:'/aurabot-subagent'}}),normal)
})

test('按当前组合、已记录选择和初始预设依次判定，注册表暂不可用时仍能隔离',()=>{
  const regular=prompt.text()
  const session={header:{agentPreset:'standard'}}
  const ctx={}
  const agent={ctx,session}
  const input={agent,session}
  const missing=()=>{throw Error('unavailable')}
  try {
    services.agentPresets={
      composedPreset:c=>c===ctx?'aurabot-subagent':undefined,
      presetForSession:()=> 'standard'
    }
    assert.equal(prompt.text(input),'')
    assert.equal(prompt.text({scope:agent}),'')
    services.agentPresets={composedPreset:missing,presetForSession:s=>s===session?'aurabot-social':null}
    assert.equal(prompt.text(input),'')
    assert.equal(prompt.text({session}),'')
    session.header.agentPreset='aurabot-private'
    services.agentPresets={composedPreset:()=> 'standard',presetForSession:()=> 'aurabot-private'}
    assert.equal(prompt.text(input),regular)
    services.agentPresets={presetForSession:()=> 'standard'}
    assert.equal(prompt.text(input),regular)
    services.agentPresets={composedPreset:missing,presetForSession:missing}
    assert.equal(prompt.text(input),'')
  } finally {
    delete services.agentPresets
  }
})

test('自定义预设的 AuraBot 上下文只影响当前组装，其他插件、并发 Web 会话和异常均保持原样',async()=>{
  const own=Object.freeze({name:prompt.name,text:prompt.text(),order:200})
  const other=Object.freeze({name:'other:vcp',text:'unchanged'})
  const shared=Object.freeze([own,other])
  const web=Object.freeze({sections:shared,contexts:[{name:'aurabot-context-help'}]})
  const bot=Object.freeze({...web,contexts:[{name:'aurabot-context'}],tools:['test']})
  let calls=0
  const once=output=>assemble(web,{},async()=>{calls++;return output})
  const [filtered,untouched]=await Promise.all([once(bot),once(web)])
  assert.equal(calls,2)
  assert.equal(untouched,web)
  assert.equal(filtered.sections[1],other)
  assert.deepEqual(filtered.sections[0],{...own,text:''})
  assert.equal(filtered.contexts,bot.contexts)
  assert.deepEqual(await assemble(web,undefined,async()=>bot),filtered)
  assert.equal(filtered.tools,bot.tools)
  assert.equal(prompt.text(),own.text)
  await assert.rejects(assemble(web,{},async()=>{throw Error('upstream')}),/upstream/)
})

test('作品库标识来自当前 DSH 实例，切换会话和连接不会改变，来路无法指定作品库', async () => {
  services.agents={get:id=>['web','second'].includes(id)?{session:{id,header:{agentPreset:'standard'}}}:undefined}
  const access = sessionId=>rpc('reuse-access',{sessionId})
  try {
    const accessOne = await access('web')
    assert.equal(accessOne.blocked,false)
    assert.match(accessOne.libraryId,/^[a-f0-9]{64}$/)
    assert.deepEqual(Object.keys(accessOne).sort(),['blocked','libraryId'])
    assert.deepEqual(await access('second'),accessOne)
    assert.deepEqual((await connectionCall('reuse-access',{sessionId:'web'})).value,accessOne)
    const base={sessionId:'web',expectedLibraryId:accessOne.libraryId,request:{op:'revision'}}
    assert.deepEqual(await rpc('vault-read',base),{revision:0,entries:[],domains:{works:0,templates:0,editions:0,stars:0}})
    assert.equal((await rpc('vault-read',{...base,expectedLibraryId:'0'.repeat(64)})).error.code,'forbidden')
    assert.equal((await rpc('vault-read',{...base,owner:'forged'})).error.code,'bad-request')
    for (const id of ['', '.', '..', '../escape', 'missing', 'bad\0id', 'web ']) {
      assert.deepEqual(await access(id),{blocked:true})
    }
    services.agents={get:()=>({session:{id:'other',header:{id:'other'}}})}
    assert.deepEqual(await access('web'),{blocked:true})
  } finally {
    delete services.agents
  }
})

test('只有 DSH 注入且未撤销的所有者连接才能访问 RPC 与资源，客户端不能在请求体中伪装身份', async () => {
  const guest={principal:{kind:'guest'},signal:peer.signal}
  const revoked={principal:peer.principal,signal:AbortSignal.abort()}
  try {
    for(const invalid of [undefined,guest,revoked,{principal:peer.principal}]){
      webPeer=invalid
      assert.equal((await send('get-state',{peer})).status,403)
      assert.equal((await get(channel+'/fonts/demo.woff2')).status,403)
      assert.equal((await get(channel+'/vendor/card.js')).status,403)
      assert.equal((await dispatch('get-state',{peer},undefined,invalid)).value.error.code,'forbidden')
    }
  } finally {
    webPeer=peer
  }
})

test('复用不唤起历史 Agent，当前预设和托管上下文均隔离，移除后恢复',async()=>{
  const agents = new Map(['standard','AuraBot','aurabot-subagent','aurabot-demo'].map(id=>[id,{ctx:{},session:{id,header:{id,agentPreset:id}}}]))
  services.agents={get:id=>agents.get(id)}
  let disposed=0
  services.sessionQuery={observeSession:async id=>({
    header:{id,agentPreset:'standard'},
    projections:{values:{agentPreset:id}},
    [Symbol.dispose](){disposed++}
  })}
  const access = sessionId=>rpc('reuse-access',{sessionId})
  try {
    for (const id of ['aurabot-archived','AuraBot','aurabot-subagent','aurabot-demo']) {
      assert.deepEqual(await access(id),{blocked:true})
    }
    assert.equal(disposed,1)
    const standard=await access('standard')
    assert.deepEqual(await access('old'),standard)
    assert.equal(disposed,2)
    services.agentPresets={composedPreset:()=> 'aurabot'}
    assert.deepEqual(await access('standard'),{blocked:true})
    delete services.agentPresets
    const agent=agents.get('standard')
    const assembleAs = name=>assemble({}, {scope:agent}, async()=>({sections:[],contexts:[{name}]}))
    await assembleAs('aurabot-context')
    assert.deepEqual(await access('standard'),{blocked:true})
    assert.deepEqual(await access('old'),standard)
    await assembleAs('other')
    assert.deepEqual(await access('standard'),standard)
    services.sessionQuery={observeSession:async()=>({
      header:{id:'unexpected',agentPreset:'standard'},[Symbol.dispose](){disposed++}
    })}
    assert.deepEqual(await access('old'),{blocked:true})
    assert.equal(disposed,4)
    services.sessionQuery={observeSession:async()=>{throw Error('missing')}}
    assert.deepEqual(await access('missing'),{blocked:true})
  } finally {
    for (const key of ['agents','sessionQuery','agentPresets']) delete services[key]
  }
})

test('多次连切按顺序保存，关闭时不注入，重新启用保留协议', async()=>{
  await Promise.all(Array.from({length:14},(_,i)=>connectionCall('set-state',{render:i%2===0,aesthetic:true})))
  const saved=JSON.parse(await readFile(stateFile,'utf8'))
  assert.equal(saved.render,false)
  assert.equal(saved.aesthetic,false)
  assert.equal(prompt.text(),'')
  assert.deepEqual(await readdir(file('home')),['storages'])
  await rpc('set-state',{render:true,aesthetic:false})
  assert.match(prompt.text(),/vcp-root/)
  assert(!prompt.text().includes(root))
  assert(prompt.text().length<600)
  assert.match(prompt.text(),/data-folio-metric/)
  assert.match(prompt.text(),/data-folio-aggregate="sum"/)
  assert.equal(prompt.text({session:{header:{agentPreset:'aurabot-subagent'}}}),'')
})

test('字体清单不泄露主机路径，Web 只能开关实例固定目录并重新扫描', async()=>{
  const aliases=await rpc('font-aliases')
  assert.deepEqual(aliases.installed,{'Demo-Subset':true,'None-Subset':false})
  assert.equal(aliases.fonts,undefined)
  const inventory=await rpc('list-fonts')
  assert.equal(inventory.fonts.length,1)
  for (const [name, available] of Object.entries(aliases.installed)) {
    assert.equal(inventory.installed[name], available)
    assert.equal(inventory.aliasMap[name], aliases.aliasMap[name])
  }
  assert.equal(await (await get('/dsh-folio/fonts/demo.woff2')).text(),'external')
  assert.equal((await rpc('add-fonts-root',{path:'relative'})).error.code,'bad-request')
  assert.equal((await rpc('add-fonts-root',{path:path.parse(root).root})).error.code,'bad-request')
  const fonts = path.join(profileRoot, 'fonts')
  for (const p of [file('additional'),file('external'),fonts,'../fonts','shared']) {
    for (const method of ['add-fonts-root','remove-fonts-root']) {
      assert.equal((await rpc(method,{path:p})).error.code,'bad-request')
    }
  }
  for (const result of [aliases,inventory,await rpc('get-state')]) {
    assert(!JSON.stringify(result).includes(JSON.stringify(root).slice(1,-1)))
  }
  assert.equal((await get('/dsh-folio/fonts/中文.ttf')).status,404)
  for (let i=0;i<2;i++) {
    assert.deepEqual(await rpc('add-fonts-root',{path:'personal'}),{extraFonts:['personal']})
  }
  assert.equal(JSON.parse(await readFile(stateFile,'utf8')).personalFonts,true)
  assert.deepEqual(await readdir(fonts),[])
  await cp(file('additional/中文.ttf'),path.join(fonts,'中文.ttf'))
  const mounted = await rpc('list-fonts')
  assert.deepEqual(mounted.mounted, ['personal'])
  assert.deepEqual(mounted.extraFonts, ['personal'])
  assert.equal(mounted.fontsRoot,'shared')
  assert.equal(mounted.fonts.find(font=>font.rel==='中文.ttf').root,'extra')
  assert.equal(mounted.fonts.find(font=>font.rel==='demo.woff2').root,'external')
  assert(!JSON.stringify(mounted).includes(JSON.stringify(root).slice(1,-1)))
  const alias = Object.keys(mounted.aliasMap).find(name => mounted.aliasMap[name] === '中文.ttf')
  assert.match(alias, /^FolioLocal-[a-f0-9]{16}$/)
  assert.equal(mounted.installed[alias], true)
  assert.deepEqual((await rpc('font-aliases')).aliasMap, aliases.aliasMap)
  assert.equal((await rpc('list-fonts')).aliasMap[alias], '中文.ttf')
  assert.equal(await (await get('/dsh-folio/fonts/中文.ttf')).text(),'extra')
  await rpc('remove-fonts-root',{path:'personal'})
  assert.equal(JSON.parse(await readFile(stateFile,'utf8')).personalFonts,false)
  assert.equal(await readFile(path.join(fonts,'中文.ttf'),'utf8'),'extra')
  assert.equal((await get('/dsh-folio/fonts/中文.ttf')).status,404)
  assert.equal(await (await get('/dsh-folio/fonts/demo.woff2')).text(),'external')
  const afterRemoval = await rpc('list-fonts')
  assert(!Object.hasOwn(afterRemoval.aliasMap, alias))
  assert(!Object.hasOwn(afterRemoval.installed, alias))
})

test('拒绝把附加目录链接为自备字体目录，已启用后替换目录也不能越界',async()=>{
  const fonts = path.join(profileRoot, 'fonts')
  const parked = fonts + '.old'
  await mkdir(fonts,{recursive:true})
  await rpc('add-fonts-root',{path:'personal'})
  await rename(fonts,parked)
  try {
    await symlink(file('additional'),fonts,process.platform === 'win32' ? 'junction' : 'dir')
    assert.equal((await get('/dsh-folio/fonts/中文.ttf')).status,404)
    assert(!(await rpc('list-fonts')).fonts.some(item=>item.name==='中文.ttf'))
    await rpc('remove-fonts-root',{path:'personal'})
    assert.equal((await rpc('add-fonts-root',{path:'personal'})).error.code,'storage')
  } finally {
    await rm(fonts,{force:true})
    await rename(parked,fonts)
  }
})

if (process.platform === 'win32') test('Windows 固定目录不能被其他路径替换，大小写不改变别名和自备字体优先级', async () => {
  for (const dir of ['C:fonts', '\\fonts', '/fonts', '\\\\.\\C:\\fonts', '\\\\?\\C:\\fonts', '\\\\server\\share\\']) {
    assert.equal((await rpc('add-fonts-root', { path: dir })).error.code, 'bad-request', dir)
  }
  const extra = path.join(profileRoot,'fonts')
  await rpc('add-fonts-root', { path:'personal' })
  await writeFile(path.join(extra,'DEMO.WOFF2'), 'personal')
  for(const dir of [extra.replaceAll('\\','/'),extra.toUpperCase(),file('EXTERNAL')]) {
    assert.equal((await rpc('add-fonts-root',{path:dir})).error.code,'bad-request')
  }
  const inventory = await rpc('list-fonts')
  assert.deepEqual(inventory.mounted, ['personal'])
  assert.deepEqual(inventory.extraFonts, ['personal'])
  assert.equal(inventory.fonts.filter(x => x.rel.toLowerCase() === 'demo.woff2').length, 1)
  const { installed } = await rpc('font-aliases')
  assert.equal(installed['Demo-Subset'], true)
  for (const [key, available] of Object.entries(installed)) assert.equal(inventory.installed[key], available)
  const response = await get('/dsh-folio/fonts/demo.woff2')
  assert.equal(await response.text(), 'personal')
  assert.equal(response.headers.get('x-folio-bundled'), null)
  await rpc('remove-fonts-root', { path:'personal' })
  assert.deepEqual((await rpc('list-fonts')).mounted, [])
})

test('管理员配置的同名字体覆盖内置字体时，导出不把外部文件当作随包字体',async()=>{
  await writeFile(file('assets/fonts/LXGWWenKaiGBLite-Regular-Subset.woff2'),'bundled')
  const url='/dsh-folio/fonts/LXGWWenKaiGBLite-Regular-Subset.woff2'
  assert.equal((await get(url,{method:'HEAD'})).headers.get('x-folio-bundled'),'1')
  await writeFile(file('external/LXGWWenKaiGBLite-Regular-Subset.woff2'),'personal')
  const res=await get(url)
  assert.equal(res.headers.get('x-folio-bundled'),null)
  assert.equal(await res.text(),'personal')
})

// fetch transparently decodes compressed bytes. Use the actual wire body
// here so a wrong length, coding or cache validator cannot go unnoticed.
async function assetBytes(rel, accept, method = 'GET', tag) {
  const headers = {}
  if (accept !== undefined) headers['Accept-Encoding'] = accept
  if (tag) headers['If-None-Match'] = tag
  const req = request(origin + channel + '/' + rel, { method, headers })
  const response = once(req, 'response')
  req.end()
  const [res] = await response
  const chunks = []
  for await (const chunk of res) chunks.push(chunk)
  return { status: res.statusCode, headers: res.headers, data: Buffer.concat(chunks) }
}

test('脚本和样式协商 Brotli、gzip 和原文，HEAD 与条件读取使用所选表示的验证标记', async () => {
  for (const name of ['app.js', 'app.css']) {
    const rel = 'vendor/' + name + '?v=1'
    const plain = Buffer.from('/* 画页 */\n'.repeat(500))
    const asset = file('assets/vendor', name)
    await writeFile(asset, plain)
    const raw = await assetBytes(rel)
    assert.deepEqual(raw.data, plain)
    assert.equal(raw.headers['content-length'], String(plain.length))
    assert.equal(raw.headers['cache-control'], 'private, no-cache')
    assert.match(raw.headers.vary, /accept-encoding/i)
    const tags = new Set([raw.headers.etag])
    for (const [accept, coding, decode] of [
      ['gzip, Br', 'br', brotliDecompressSync],
      ['gzip; q=0.8, br;q=0.5', 'gzip', gunzipSync],
    ]) {
      const body = await assetBytes(rel, accept, 'GET', raw.headers.etag)
      assert.equal(body.status, 200)
      assert.equal(body.headers['content-encoding'], coding)
      assert.equal(body.headers['content-length'], undefined)
      assert.ok(body.data.length < plain.length)
      assert.deepEqual(decode(body.data), plain)
      const tag = body.headers.etag
      assert.ok(tag && !tags.has(tag))
      tags.add(tag)
      for (const [method, condition, status] of [['HEAD', undefined, 200], ['HEAD', tag, 304],
        ['GET', '"other", ' + tag.slice(2), 304]]) {
        const empty = await assetBytes(rel, accept, method, condition)
        assert.equal(empty.status, status)
        assert.equal(empty.data.length, 0)
        assert.equal(empty.headers.etag, tag)
        assert.equal(empty.headers['content-encoding'], coding)
        assert.equal(empty.headers['content-length'], undefined)
        assert.match(empty.headers.vary, /accept-encoding/i)
      }
    }
    await writeFile(asset, 'changed')
    const changed = await assetBytes(rel, 'identity', 'GET', raw.headers.etag)
    assert.equal(changed.status, 200)
    assert.equal(changed.data.toString(), 'changed')
  }
})

test('编码质量与通配符尊重拒绝项，仅内容散列分块长期缓存，自备字体不压缩或缓存', async () => {
  const rel = 'vendor/charts/folio-abcd1234.js'
  await mkdir(file('assets/vendor/charts'), { recursive: true })
  await writeFile(file('assets', rel), 'export default 1;'.repeat(100))
  for (const [header, coding] of [
    ['', undefined], ['*;q=0, identity;q=1', undefined],
    ['gzip;q=0.4, identity;q=0.8', undefined], ['br;q=0, gzip;q=0', undefined],
    ['br;q=0, *;q=0.9', 'gzip'], ['*;q=0, br;q=0.1', 'br'],
  ]) {
    const response = await assetBytes(rel, header)
    assert.equal(response.status, 200)
    assert.equal(response.headers['content-encoding'], coding)
    assert.match(response.headers['cache-control'], /private, max-age=\d+, immutable/)
  }
  for (const header of ['*;q=0', 'identity;q=0, deflate', 'gzip;q=0, br;q=0, identity;q=0, *']) {
    const rejected = await assetBytes(rel, header, 'HEAD', '*')
    assert.equal(rejected.status, 406)
    assert.equal(rejected.headers['cache-control'], 'no-store')
  }
  const small = await assetBytes('vendor/card.js', 'identity;q=0, gzip')
  assert.equal(small.headers['content-encoding'], 'gzip')
  assert.equal(gunzipSync(small.data).toString(), 'const card = 1')
  const font = await assetBytes('fonts/demo.woff2', 'br, gzip', 'GET', '*')
  assert.equal(font.headers['cache-control'], 'private, no-store')
  assert.equal(font.headers.etag, undefined)
  assert.equal(font.headers['content-encoding'], undefined)
  assert.equal(font.data.toString(), 'external')
  assert.equal((await assetBytes('fonts/demo.woff2', 'identity;q=0, br')).status, 406)
})

test('资源开始传输后撤销连接，停止压缩并销毁未发完的响应', async () => {
  const url = channel + '/vendor/vcp-themes.js'
  const lifetime = new AbortController()
  const res = new Writable({
    write(_chunk, _format, done) {
      lifetime.abort()
      done()
    },
  })
  res.appendHeader = () => {}
  res.writeHead = (code, headers) => {
    assert.equal(code, 200)
    assert.equal(headers['Content-Encoding'], 'gzip')
    res.headersSent = true
  }
  await routes.get(channel + '/vendor')(
    { url, method: 'GET', headers: { 'accept-encoding': 'gzip' } },
    res,
    { principal: peer.principal, signal: lifetime.signal },
  )
  assert.ok(lifetime.signal.aborted && res.destroyed && !res.writableFinished)
  assert.equal((await get(url, { method: 'HEAD' })).status, 200)
})

test('本地资源支持 GET、HEAD 和缓存验证，拒绝越界、无效编码和未允许的文件',async()=>{
  const url='/dsh-folio/vendor/card.js?v=1'
  const response=await get(url)
  assert.equal(response.status,200)
  assert.equal(await response.text(),'const card = 1')
  const etag=response.headers.get('etag')
  assert.ok(etag)
  const head=await get(url,{method:'HEAD'})
  assert.equal(head.headers.get('content-length'),response.headers.get('content-length'))
  assert.equal(await head.text(),'')
  assert.equal((await get(url,{headers:{'If-None-Match':etag}})).status,304)
  assert.equal((await get(url,{method:'POST'})).status,405)
  assert.equal((await get('/dsh-folio/vendor/..%2Foutside.js')).status,403)
  assert.equal((await get('/dsh-folio/vendor/..%5Coutside.js')).status,403)
  assert.equal((await get('/dsh-folio/vendor/card.js%3Astream.js')).status,403)
  assert.equal(await readFile(file('assets/vendor/other/outside.js'),'utf8'),'outside')
  assert.equal((await get('/dsh-folio/vendor/other/outside.js')).status,404)
  if (process.platform !== 'win32') assert.equal((await get('/dsh-folio/vendor/other.js')).status,404)
  else {
    for (const rel of ['NUL.js', 'aux/draw.js', 'com1%20.js', 'dir.%2Fcard.js']) {
      assert.equal((await get('/dsh-folio/vendor/' + rel)).status,403,rel)
    }
  }
  assert.equal((await get('/dsh-folio/vendor/ignore.txt')).status,404)
  assert.equal((await get('/dsh-folio/vendor/%zz')).status,400)
})

if (process.platform === 'win32') test('Windows 保留设备名无法写入，大小写变化不会留下失效的风格选择', async () => {
  for (const slug of ['NUL', 'prn', 'con.txt', 'AUX .x', 'Com1', 'lpt9', 'COM¹', 'LPT²', '尾点.']) {
    const { error } = await rpc('create-style', { name: '测试', slug })
    assert.equal(error.code, 'bad-request', slug)
    assert.match(error.message, slug.endsWith('.') ? /Windows.*句点/ : /Windows.*设备名/, slug)
  }
  assert.equal((await rpc('create-style', { name: 'AUX' })).slug, 'style-AUX')
  assert.equal((await rpc('delete-style', { slug: 'style-AUX' })).deleted, 'style-AUX')
  const slug = 'Mixed 画页'
  const alt = slug.toLowerCase()
  assert.equal((await rpc('create-style', { name: '初稿', slug })).slug, slug)
  assert.equal((await rpc('create-style', { name: '重名', slug: alt })).error.code, 'conflict')
  assert.equal((await rpc('set-style', { style: alt })).preferredStyle, slug)
  assert.equal((await rpc('update-style', { name: '改稿', slug: alt })).slug, slug)
  assert.equal((await rpc('get-state')).styleLabel, '改稿')
  assert.equal((await rpc('delete-style', { slug: alt })).deleted, slug)
  assert.equal((await rpc('get-state')).preferredStyle, '')
  await writeFile(path.join(personal, 'Earlier.MD'), '# 旧稿（Earlier）\r\n> - 主义/流派：用户自定义\r\n')
  assert.ok((await rpc('personal-themes')).styles.some(style => style.slug === 'Earlier'))
  assert.equal((await rpc('delete-style', { slug: 'earlier' })).deleted, 'Earlier')
})

test('打开风格文件夹时直接向系统文件管理器传递本地路径', async t => {
  const mock = t.mock.method(childProcess, 'spawn', () => {
    const child = new EventEmitter()
    child.unref = () => {}
    queueMicrotask(() => child.emit('spawn'))
    return child
  })
  syncBuiltinESMExports()
  try {
    assert.equal(spawn, mock)
    const source = file('styles/linear-dark.md')
    assert.equal((await rpc('open-style-folder', { slug: 'linear-dark' })).opened, 'linear-dark')
    assert.equal(mock.mock.callCount(), 1)
    const [tool, args, options] = mock.mock.calls[0].arguments
    assert.ok(!options.shell)
    if (process.platform === 'win32') {
      assert.equal(path.basename(tool), 'explorer.exe')
      assert.ok(path.isAbsolute(tool))
      assert.deepEqual(args, ['/select,', source])
    } else if (process.platform === 'darwin') assert.deepEqual([tool, ...args], ['open', '-R', source])
    else assert.deepEqual([tool, ...args], ['xdg-open', path.dirname(source)])
  } finally {
    mock.mock.restore()
    syncBuiltinESMExports()
  }
})

test('真实 HTTP 提交可超过常规 RPC 上限，原生连接能读取同一份完整数据', async () => {
  const sessionId = 'web-import'
  services.agents = {get:id=>id===sessionId?{session:{id,header:{id,agentPreset:'standard'}}}:undefined}
  try {
    const {libraryId} = await rpc('reuse-access',{sessionId})
    const access = {sessionId,expectedLibraryId:libraryId}
    const key = {namespace:'templates',id:'sample'}
    const source = '<div>' + '页'.repeat(90000) + '</div>'
    const value = {id:key.id, name:'大模板', category:'', created:1, source}
    const {revision} = await rpc('vault-read',{...access,request:{op:'revision'}})
    const result = await rpc('vault-commit',{...access,request:{revision,changes:[{...key,op:'put',value}]}})
    assert.deepEqual(result,{revision:revision+1,conflict:false})
    const {value:stored} = await connectionCall('vault-read',{...access,request:{op:'get',keys:[key]}})
    assert.equal(stored.revision,result.revision)
    assert.equal(stored.entries.length,1)
    assert.equal(stored.entries[0].value.source,source)
  } finally {
    delete services.agents
  }
})

test('备份提交独享 80 MiB 上限，未授权连接和超限请求均不读取请求体', async () => {
  const handler = routes.get(channel)
  async function check(method, length, admitted, expected) {
    let status, reads = 0
    const req = {
      method: 'POST', url: channel + '/' + method,
      headers: { 'content-type': 'application/json', 'content-length': String(length) },
      resume() {}, iterator() { reads++; throw Error('不应读取请求体') },
    }
    await handler(req, { writeHead(code) { status = code }, end() {} }, admitted)
    assert.equal(reads, 0)
    assert.equal(status, expected)
  }
  await check('vault-commit', 1024, undefined, 403)
  await check('vault-commit', 80 * 1024 * 1024 + 1, peer, 413)
  for (const method of ['get-state','vault-read','vault-commit/other'])
    await check(method, 256 * 1024 + 1, peer, 413)
})

test('RPC 约束来源、类型、大小和路由，分片中文能正确解码',async()=>{
  assert.equal((await send('get-state',{}, {headers:{origin:'null'}})).status,403)
  assert.equal((await send('get-state',{}, {headers:{'Content-Type':'text/plain'}})).status,415)
  assert.equal((await send('get-state',{}, {body:'bad json'})).status,400)
  assert.equal((await send('get-state',{}, {body:JSON.stringify({type:'client-request',method:'set-state',rpcId:'a'})})).status,400)
  assert.equal((await send('get-state',{text:'x'.repeat(270000)})).status,413)
  const large={text:'页'.repeat(90000)}
  assert.equal((await connectionCall('get-state',large)).value.error.code,'too-large')
  assert.equal((await send('vault-read',large)).status,413)
  assert.equal((await send('vault-commit',large)).status,200)
  assert.equal((await connectionCall('vault-commit',large)).value.error.code,'bad-request')
  const data=Buffer.from(JSON.stringify({type:'client-request',rpcId:'一二三',method:'get-state'}))
  async function* parts() { for (const byte of data) yield Buffer.of(byte) }
  const split=await send('get-state',{}, {body:parts(),duplex:'half'})
  assert.equal((await split.json()).rpcId,'一二三')
})

test('内置风格受保护，用户副本可以新建、更新、锁定和删除',async()=>{
  const original=await readFile(file('styles/linear-dark.md'),'utf8')
  for(const method of ['delete-style','update-style']){
    assert.equal((await rpc(method,{slug:'linear-dark',name:'测试'})).error.code,'forbidden')
  }
  assert.equal(await readFile(file('styles/linear-dark.md'),'utf8'),original)
  assert.equal((await rpc('set-style',{style:'../outside'})).error.code,'bad-request')
  assert.equal((await rpc('create-style',{slug:'_INDEX',name:'测试'})).error.code,'bad-request')
  const item={name:'浅色主题',slug:'new',colors:['#abcdef','#fff']}
  await Promise.all(['new','new2'].map(slug=>rpc('create-style',{...item,slug})))
  assert.equal((await rpc('create-style',item)).error.code,'conflict')
  assert.equal((await rpc('update-style',{...item,name:'晚晴'})).slug,'new')
  assert.equal((await rpc('list-styles')).styles.find(x=>x.slug==='new').custom,true)
  assert.equal((await rpc('set-style',{style:'new'})).preferredStyle,'new')
  assert.deepEqual((await readdir(personal)).sort(),['new.md','new2.md'])
  assert.equal(await readFile(file('styles/_INDEX.md'),'utf8'),templateIndex)
  await rpc('delete-style',{slug:'new'})
  assert.equal((await rpc('get-state')).preferredStyle,'')
  assert.deepEqual(await readdir(personal),['new2.md'])
})

test('开启美学注入时在工具说明之后主动汇报结果，保持用户指定的格式和普通问答',async()=>{
  const before=await rpc('get-state')
  try{
    await rpc('set-state',{render:true,aesthetic:true})
    assert.ok(prompt.order>10100,'DSH Web 工具和文件交付说明之后')
    for(const style of ['', 'linear-dark']){
      await rpc('set-style',{style,activate:true})
      const text=prompt.text()
      assert.equal(text.match(/<div id="vcp-root">/g)?.length,1)
      for(const word of ['最终回复','主动','任务结果','验收','数据对比','Markdown 表格','简单问答','用户指定格式优先','文件链接','代码围栏','桌面对话','首屏','单位和异常','并排分栏','窄屏','勿裁切','有上期读数才填 data-previous'])assert.ok(text.includes(word),word)
      assert.equal(text.match(/用户[^。]*优先/g)?.length,1)
      if (!style) assert.match(text,/标题20–28px，数字28–36px，内边距12–20px/)
      assert.doesNotMatch(text,/仅在用户要求|需要卡片时/)
      assert.equal(prompt.text({session:{header:{agentPreset:'aurabot-private'}}}),'')
    }
    await rpc('set-state',{render:true,aesthetic:false})
    assert.match(prompt.text(),/vcp-root/)
    assert.doesNotMatch(prompt.text(),/主动|任务结果/)
    assert.match(prompt.text(),/有上期读数才填 data-previous/)
    await rpc('set-state',{render:false,aesthetic:false})
    assert.equal(prompt.text(),'')
  }finally{
    await rpc('set-state',{render:true,aesthetic:false})
    await rpc('set-style',{style:before.preferredStyle,activate:false})
    await rpc('set-state',{render:before.render,aesthetic:before.aesthetic})
  }
})

test('19 套内置风格的色板、预览和提示词一致，包含上游用编辑器写成的模板',async()=>{
  const {builtins}=await import('../lib/style-guide.js')
  const {styles}=await rpc('list-styles')
  assert.equal(Object.keys(builtins).length,19)
  for(const [slug,theme] of Object.entries(builtins)){
    const entry=styles.find(s=>s.slug===slug)
    assert.ok(entry,slug)
    assert.deepEqual(entry.visual,theme)
    assert.equal(entry.custom,false)
    assert.equal((await rpc('delete-style',{slug})).error.code,'forbidden')
    assert.equal((await rpc('update-style',{slug,name:'改写'})).error.code,'forbidden')
    const applied=await rpc('set-style',{style:slug,activate:true})
    assert.equal(applied.aesthetic,true)
    assert.equal(applied.styleLabel,theme.label)
    const text=prompt.text()
    for (const rule of [theme.paper,theme.ink,theme.accent,theme.label,'圆角 '+theme.radius+'px',theme.chart,theme.motion,'内边距 '+theme.padding+'px']){
      assert(text.includes(rule),slug+' '+rule)
    }
    assert(!text.includes(root))
    assert(text.includes('data-vcp-style="'+slug+'"'))
    assert(text.includes('标题 '+theme.size+'px'))
    assert.doesNotMatch(text,/标题20–28px|数字28–36px|内边距12–20px/)
    assert.match(text,/有上期读数才填 data-previous/)
    assert(text.length<1000,slug+" 固定风格提示 "+text.length+" 字符")
  }
  await rpc('set-state',{render:true,aesthetic:false})
  assert(!prompt.text().includes('内边距'))
  await rpc('set-state',{render:false})
  assert.equal((await rpc('set-style',{style:'',activate:true})).error.code,'disabled')
  assert.equal(prompt.text(),'')
  await rpc('set-state',{render:true,aesthetic:true})
  await rpc('set-style',{style:'',activate:true})
  assert.match(prompt.text(),/自由设计/)
  assert.match(prompt.text(),/默认省略 data-vcp-style/)
  assert.doesNotMatch(prompt.text(),/从下表|→|Linear 暗色|bento-grid|porcelain-data|_INDEX/)
  assert(prompt.text().length<1220)
  const original=prompt.text()
  await rpc('set-state',{render:true,aesthetic:false})
  assert.doesNotMatch(prompt.text(),/自由设计|data-vcp-style|19 套/)
  await rpc('set-state',{render:true,aesthetic:true})
  assert.equal(prompt.text(),original)
})

test('忽略安装目录中的个人文件，编辑个人风格时不向模型传递路径或原文', async () => {
  const slug = 'my-style'
  const unlisted = file('styles', slug + '.md')
  const unlistedText = '# 私人草稿（my-style）\n> - 主义/流派：用户自定义\n'
  await writeFile(unlisted, unlistedText)
  assert.equal((await rpc('set-style', { style: slug, activate: true })).error.code, 'bad-request')
  assert(!(await rpc('list-styles')).styles.some(style => style.slug === slug))

  const original = { slug, name: '随笔', colors: ['#fffcfc', '#1c1c1c', '#cc0000'] }
  assert.equal((await rpc('create-style', original)).slug, slug)
  const selected = await rpc('set-style', { style: slug, activate: true })
  assert.equal(selected.styleLabel, '随笔')
  assert.match(prompt.text(), /#cc0000/i)
  const updated = { slug, name: '自定义', desc: '硬阴影，圆润。DO_NOT_INCLUDE_RAW', colors: ['#ffe','#131313','#006172'] }
  assert.equal((await rpc('update-style', updated)).slug, slug)
  assert.match(prompt.text(), /#006172/)
  assert.match(prompt.text(), /硬边阴影/)
  assert(!prompt.text().includes('DO_NOT_INCLUDE_RAW'))
  assert(!prompt.text().includes(root))
  assert.equal((await rpc('delete-style', { slug })).deleted, slug)
  assert.equal(await readFile(unlisted, 'utf8'), unlistedText)
  assert.equal((await rpc('set-style', { style: slug })).error.code, 'bad-request')
  assert.match(prompt.text(), /自由设计/)
})

test('风格生成只读取模拟模型的正文，忽略推理块中的 JSON',async()=>{
  provider={
    listProviders:()=>[{id:'fixture'}],
    listModels:()=>[{id:'local'}],
    async *stream(){
      yield {type:'block-end',index:0,block:{type:'reasoning',text:'{"name":"ignore"}'}}
      const text='{"name":"水色","slug":"con","desc":"带有 } 符号"}'
      yield {type:'text-delta',index:1,text}
      yield {type:'block-end',index:1,block:{type:'text',text}}
      yield {type:'finish',reason:{kind:'stop'}}
    },
  }
  const result=await rpc('ai-generate',{idea:'水色'})
  assert.equal(result.name,'水色')
  assert.equal(result.slug,process.platform==='win32'?'':'con')
  assert.equal(result.desc,'带有 } 符号')
})

test('保存个人模板保留以零为值的圆角、参考结构和排版，部分更新不覆盖排版参数',async()=>{
  const appearance={template:'notion-doc',radius:0,face:'serif',shadow:'edge',size:27,padding:26}
  const item={slug:'custom-note',name:'春日笔记',colors:['#FFF','#112733','#215BAC','#ABC'],appearance}
  await rpc('create-style',item)
  const available=(await rpc('personal-themes')).styles
  const selection=available.find(s=>s.slug===item.slug)
  assert(!available.some(s=>s.slug==='linear-dark'))
  assert.deepEqual(Object.keys(selection).sort(),['fontCats','name','slug','visual'])
  assert.equal(selection.visual.radius,0)
  const pick=async()=> (await rpc('list-styles')).styles.find(s=>s.slug===item.slug)
  assert.deepEqual((await pick()).appearance,appearance)
  await rpc('set-style',{style:item.slug,activate:true})
  assert.match(prompt.text(),/data-vcp-style="notion-doc"/)
  assert.match(prompt.text(),/标题 27px/)
  assert.match(prompt.text(),/内边距 26px/)
  assert.doesNotMatch(prompt.text(),/标题20–28px|数字28–36px|内边距12–20px/)
  assert.match(prompt.text(),/圆角 0px/)
  const colors=['#FFFFFF','#152E4F','#152E4F','#B2CDDA']
  await rpc('update-style',{...item,appearance:undefined,desc:'更新描述',colors})
  const stored=await pick()
  assert.deepEqual(stored.appearance,appearance)
  assert.deepEqual(stored.colors,colors)
  assert.equal(stored.visual.accent,colors[1])
  assert.equal(stored.visual.secondary,colors[3])
  assert(prompt.text().includes('主色 #152E4F，辅助色 #B2CDDA'))
  await rpc('delete-style',{slug:item.slug})
})
test('模型已配置控制参数时使用原值，只交付当前风格描述，失败不返回提供方内部信息',async()=>{
  let received
  provider={
    listProviders:()=>[{id:'empty'},{id:'fixture'}],
    listModels:async id=>id==='empty'?[]:[{id:'draft'}],
    prepareCall:async route=>({
      config:{...route,maxTokens:750,temperature:.2,reasoningEffort:'test'},
      async *stream(options) {
        received=options
        const text=JSON.stringify({name:'午后',appearance:{face:'mono',size:32,padding:800,radius:0},colors:['#abc','#12345','#123456'],fonts:{title:['Demo-Subset','other']}})
        yield {type:'block-end',block:{type:'text',text}}
        yield {type:'finish',reason:{kind:'stop'}}
      },
    }),
  }
  const draft=await rpc('ai-generate',{idea:'写一份简洁的计划'})
  assert.equal(received.provider,'fixture')
  assert.equal(received.temperature,.2)
  assert.equal(received.maxTokens,750)
  assert.equal(received.messages.length,1)
  assert.deepEqual(received.messages[0].source,{kind:'dsh-folio'})
  assert.equal(received.messages[0].content[0].text,'写一份简洁的计划')
  assert(!received.system.includes('Demo-Subset'))
  assert.deepEqual(draft.appearance,{face:'mono',size:32,radius:0})
  assert.deepEqual(draft.colors,['#abc','#123456'])
  assert.deepEqual(draft.fonts.title,['Demo-Subset'])
  provider.prepareCall=async()=>{throw Error('PRIVATE_DETAIL')}
  const result=await rpc('ai-generate',{idea:'测试'})
  assert.equal(result.error.code,'llm-error')
  assert(!result.error.message.includes('PRIVATE_DETAIL'))
})

test('设置写入失败时回滚已选模板与提示词，删除不会遗失文件',async()=>{
  const local={name:'保留我的选择',slug:'transaction-local',colors:['#fff','#222','#036','#abc']}
  await rpc('create-style',local)
  await rpc('set-style',{style:local.slug,activate:true})
  const before=await rpc('get-state')
  const guide=prompt.text()
  const dir=await readdir(personal)
  const old=stateFile+'.before'
  await rename(stateFile,old)
  await mkdir(stateFile) // A directory at the destination makes an atomic rename fail.
  try{
    assert((await rpc('set-state',{render:false})).error)
    assert((await rpc('set-style',{style:'linear-dark',activate:true})).error)
    assert((await rpc('delete-style',{slug:local.slug})).error)
    assert.deepEqual(await readdir(personal),dir)
    assert.equal((await readdir(profileRoot)).filter(f=>f.endsWith('.tmp')).length,0)
    assert.deepEqual(await rpc('get-state'),before)
    assert.equal(prompt.text(),guide)
  }finally{
    await rm(stateFile,{recursive:true})
    await rename(old,stateFile)
  }
  assert.equal((await rpc('delete-style',{slug:local.slug})).deleted,local.slug)
  assert.equal((await rpc('get-state')).preferredStyle,'')
})
test('注册服务中途失败可以完整回收前面注册的资源',()=>{
  let alive=0
  const bad={
    systemPrompt:{section(){alive++;return ()=>alive--}},
    settings:{},
    webServer:{register(){if(alive===2)throw Error('登记失败');alive++;return ()=>alive--}}
  }
  const on=()=>{alive++;return ()=>alive--}
  assert.throws(()=>apply({get:key=>bad[key],effect:run=>run(),inject:()=>{},on}),/登记失败/)
  assert.equal(alive,0)
})
test('同名新建请求并发时仅有一个成功，元数据不串写',async()=>{
  const slug='dsh-folio-concurrency'
  const entries=await Promise.all(Array.from({length:6},(_,i)=>connectionCall('create-style',{slug,name:'模板 '+i})))
  assert.equal(entries.filter(x=>x.value.slug===slug).length,1)
  assert.equal(entries.filter(x=>x.value.error?.code==='conflict').length,5)
  assert.equal((await rpc('list-styles')).styles.find(item=>item.slug===slug).name,'模板 0')
  await rpc('delete-style',{slug})
})
