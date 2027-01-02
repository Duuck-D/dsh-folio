import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile, readdir, stat} from 'node:fs/promises'
import {appearanceOf,builtins,styleGuide,visualFor} from '../lib/style-guide.js'
import {themeCss,previewCss,presetSlug,isBuiltin} from '../assets/vendor/vcp-themes.js'
const pathFor=file=>new URL('../'+file,import.meta.url)
const read=path=>readFile(pathFor(path),'utf8')
const index=await read('styles/_INDEX.md')
const choiceKeys=Object.keys(builtins)
const colorKeys=['paper','ink','accent','secondary']
const cards=(await readdir(pathFor('styles/'))).filter(f=>/^[a-z][a-z0-9-]+\.md$/.test(f))
function contrast(a,b) {
  function luminance(hex) {
    const values=hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
    const linear=values.map(t=>t>.04045?((t+.055)/1.055)**2.4:t/12.92)
    return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722
  }
  const x=luminance(a),y=luminance(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}

test('自由设计优先传达阅读目标和美学基准，保留显式兜底，不附选型表和模板骨架',()=>{
  const free=styleGuide(null)
  assert.equal(choiceKeys.length,19)
  assert(free.length<900)
  for (const word of ['自由设计','阅读顺序','留白','总数','按阅读任务自由组织版式','标题20–28px','数字28–36px','内边距12–20px','同一作品','默认省略 data-vcp-style',
    '#vcp-root','@container folio-card','4.5:1','键盘','窄屏','减少动效','不编造','缺值','19 套风格仅供参考和兜底',
    'data-vcp-style="auto"','data-folio-bars','data-folio-trend','data-folio-metric','data-folio-aggregate="sum"',
    'data-folio-bind="sum"','data-previous','highlights','data-folio-for']) assert(free.includes(word),word)
  assert(free.indexOf('阅读顺序')<free.indexOf('配色'))
  assert(free.indexOf('默认省略')<free.indexOf('data-vcp-style="auto"'))
  assert.doesNotMatch(free,/从下表|选择一个|主风格|自动选择|→|\.md|FolioLocal-|-Subset|data-vcp-grid|data-vcp-kicker|<h2/i)
  for (const [slug,v] of Object.entries(builtins)) {
    assert(!free.includes(slug),slug)
    assert(!free.includes(v.label),v.label)
  }
})
test('参考表仍覆盖全部预设，20 个例子与文档一一对应',()=>{
  const table=/<!-- vcp:choices -->([\s\S]*?)<!-- \/vcp:choices -->/.exec(index)?.[1]||''
  const rows=[...table.matchAll(/^\| ([^|]+) \| \[([^\]]+)\]\(([a-z0-9-]+)\.md\) \| ([^|]+) \|$/gm)]
  assert.equal(rows.length,20)
  assert.equal(new Set(rows.map(row=>row[1])).size,20)
  assert.deepEqual(new Set(rows.map(row=>row[3])),new Set(choiceKeys))
  for (const [,goal,label,slug,idea] of rows) {
    assert.equal(label,builtins[slug].label)
    assert(goal.trim()&&idea.trim())
  }
})
test('内置模板名称、色板、字号、样例与目录相符，文字与主色对背景均达到 4.5:1',async()=>{
  for (const [slug,v] of Object.entries(builtins)){
    assert(cards.includes(slug+'.md'),slug)
    const md=await read('styles/'+slug+'.md')
    assert(md.startsWith('# '+v.label+'（'+slug+'）'),slug)
    assert(index.includes('['+v.label+']('+slug+'.md)'),slug)
    assert.match(md,/^> - 主义\/流派：内置风格$/m)
    assert.match(md,/^## 什么时候换风格$/m)
    assert(!/待回填|待提炼|待补充/.test(md),slug)
    const colors=md.match(/^> - 色板.+/m)[0].match(/#[0-9A-F]{6}/gi)
    assert.deepEqual(colors,colorKeys.map(key=>v[key]))
    assert(contrast(v.paper,v.ink)>=4.5,slug+' ink')
    assert(contrast(v.paper,v.accent)>=4.5,slug+' accent')
    const guide=styleGuide({slug,visual:v})
    for (const marker of [v.layout,v.chart,v.motion,'data-vcp-style="'+slug+'"',...colors]) {
      assert(md.includes(marker),slug+' '+marker)
      assert(guide.includes(marker),slug+' '+marker)
    }
    for (const n of ['size','padding','radius']) assert(md.includes(v[n]+' px'),slug)
    assert.match(guide,/按阅读任务自由组织版式/)
    assert.match(guide,/布局建议可按内容改写/)
    assert.doesNotMatch(guide,/默认省略|\.md|data-vcp-style="auto"/)
  }
})
test('用户明确点名时，内置风格可由展示名称或标识解析，不放宽文件标识校验',()=>{
  for(const [slug,v] of Object.entries(builtins)){
    assert.equal(presetSlug(' '+v.label.toUpperCase()+' '),slug)
    assert.equal(presetSlug(slug.toUpperCase()),slug)
    assert.equal(isBuiltin(v.label),false)
  }
  for(const unknown of ['','auto','自写配色','__proto__','constructor','../styles/notion-doc.md'])assert.equal(presetSlug(unknown),'')
})
test('预览与消息的主题样式逐条一致，选择器限定在各自根节点',()=>{
  for (const [slug,v] of Object.entries(builtins)) {
    const css=themeCss(slug,'vcp-msg-381')
    assert(css.length>700)
    for(const rule of css.split('\n'))assert(rule.startsWith('#vcp-msg-381'),rule)
    assert.equal(css.replaceAll('#vcp-msg-381','#vcp-preview'),previewCss(slug,v))
    assert.equal(css.replaceAll('#vcp-msg-381','#vcp-root'),themeCss(slug))
    assert(!css.includes('undefined'))
  }
  assert.equal(themeCss('not-a-style'),'')
  assert.equal(themeCss('toString'),'')
  assert.equal(themeCss('linear-dark','document'),'')
  const invalid={size:'100',face:'external',padding:-3,radius:100,shadow:'glow',template:'unknown'}
  assert.deepEqual(appearanceOf(invalid),{})
  assert(!previewCss('custom',{...invalid,paper:'bad-color'}).includes('bad-color'))
})
test('个人模板的版式可继承，字体、圆角与配色独立保存，低对比度有兜底',()=>{
  const source={slug:'custom',name:'本地名称',custom:true,tags:'参考',desc:'PRIVATE_NOTE',fonts:'FolioLocal-0123456789abcdef',colors:['#777','#888','#999'],
    appearance:{template:'linear-dark',face:'serif',size:28,padding:20,radius:0,shadow:'none'}}
  const visual=visualFor(source)
  assert.equal(visual.layout,builtins['linear-dark'].layout)
  assert.equal(visual.radius,0)
  assert(contrast(visual.paper,visual.ink)>=4.5)
  assert(contrast(visual.paper,visual.accent)>=4.5)
  for(let n=0; n<256; n+=3) {
    const gray='#'+n.toString(16).padStart(2,'0').repeat(3)
    const selected=visualFor({...source,colors:[gray,gray,gray,'#aabbcc']})
    assert(contrast(selected.paper,selected.ink)>=4.5,gray)
    assert(contrast(selected.paper,selected.accent)>=4.5,gray)
    assert.equal(selected.secondary,'#aabbcc')
  }
  const draft=previewCss('',visual,'vcp-draft-preview')
  assert.equal(draft.replaceAll('#vcp-draft-preview','#vcp-preview'),previewCss('personal',visual))
  assert.equal(previewCss('',visual,'body'),'')
  const text=styleGuide({...source,visual})
  for(const term of ['系统宋体','28px','20px','圆角 0px','无阴影','data-vcp-style="linear-dark"'])assert(text.includes(term),term)
  for(const term of ['PRIVATE_NOTE','本地名称','FolioLocal-'])assert(!text.includes(term),term)
  assert(previewCss('custom',visual).includes('--vcp-radius:0px'))
})
test('随包文档中的相对链接有效，文档不包含本机个人目录', async () => {
  const paths = [
    'README.md', 'CHANGELOG.md', 'SECURITY.md', 'CONTRIBUTING.md',
    'UPSTREAM.md', 'THIRD_PARTY.md', 'examples/README.md', 'tests/browser/README.md',
    'DESIGN.md', 'EDITORIAL.md', 'FRAMING.md', 'VCP-INTERACTIONS.md', 'BREATH.md',
    'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/architecture.md', 'docs/reuse.md',
    'docs/collection.md', 'docs/creation.md', 'docs/workspace.md', 'docs/backup.md',
    'docs/continuity.md', 'docs/album.md', 'styles/_inbox/README.md',
    ...(await readdir(pathFor('styles/'))).filter(f => f.endsWith('.md')).map(f => 'styles/' + f),
  ]
  for (const file of paths) {
    const text = await read(file)
    assert.ok(!/(?:file:\/\/|\/Users\/[^/\s]+\/|[A-Za-z]:\\Users\\[^\\\s]+\\)/i.test(text), file)
    for (const [, link] of text.matchAll(/\]\(([^)#]+)(?:#[^)]+)?\)/g)) {
      if (/^(?:https?:|input:|mailto:)/.test(link)) continue
      const target = new URL(link, pathFor(file))
      assert.ok(target.href.startsWith(pathFor('').href), file + ' links outside the package')
      assert.ok((await stat(target)).isFile(), file + ' ' + link)
    }
  }
})

test('随包模板只列出内置风格，草稿目录只保留说明', async () => {
  const files = await readdir(pathFor('styles/'))
  assert.deepEqual(files.filter(f => !f.startsWith('_')).sort(), choiceKeys.map(slug => slug + '.md').sort())
  assert.deepEqual(await readdir(pathFor('styles/_inbox/')), ['README.md'])
})

test('字体表逐项对应内置子集，CSS 名唯一且不引用本机文件', async () => {
  const aliases = await read('styles/_FONT_ALIASES.md')
  const records = aliases.split(/\r?\n/).filter(line => line.startsWith('|') && line.includes('`'))
  const names = new Set()
  for (const line of records) {
    const row = /^\| [^|]+ \| `([A-Za-z][A-Za-z0-9-]*-Subset)` \| `([^\x60]+)` \|$/.exec(line)
    assert.ok(row, '字体索引必须使用完整的 CSS 名称和相对文件名')
    assert.equal(row[2], row[1] + '.woff2')
    assert.ok(!names.has(row[2]), row[2])
    names.add(row[2])
  }
  assert.deepEqual([...names].sort(), (await readdir(pathFor('assets/fonts/'))).sort())
})

test('项目许可和上游原始授权在源码及离线包中同时可读', async () => {
  const pkg = JSON.parse(await read('package.json'))
  assert.equal(pkg.license, 'MIT')
  const license = await read('LICENSE')
  const original = await read('licenses/UPSTREAM-MIT.txt')
  assert.ok(license.startsWith('MIT License\n'))
  assert.match(license, /^Copyright \(c\) 2026 Duuck-D$/m)
  assert.equal(license.replace(/^Copyright \(c\) 2026 Duuck-D\n/m, ''), original)
  assert.match(original, /Copyright .*dsh-raw-html-v2 contributors/)
  assert.match(original, /Permission is hereby granted, free of charge/)
  assert.match(original, /THE SOFTWARE IS PROVIDED "AS IS"/)
})
