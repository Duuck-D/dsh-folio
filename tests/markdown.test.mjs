import test from 'node:test'
import assert from 'node:assert/strict'
import {splitVcpText as split} from '../lib/core.js'
const card = '<div id="vcp-root">内容</div>'
const kinds = parts => [...parts].map(part => part.type)
const plain = (text, streaming = false) => {
  const parts = split(text, streaming)
  assert.deepEqual(kinds(parts), ['md'])
  assert.equal(parts[0].text, text)
}

test('普通 Markdown 保留围栏、比较符、行内示例和缩进代码', () => {
  for (const t of [
    '```js\nconsole.log(1)\n```', '```txt\n'+card+'\n```',
    '~~~text\n<html><body>hi</body></html>\n~~~',
    '````md\n```html\n'+card+'\n```\n````', '```js\n'+card,
    '示例\n```html\n'+card+'\n```', '前缀 '+card, '    '+card,
    'a<b', '比较：x<y && y<z', '结尾用 <b', '<div data-id="vcp-root">普通块</div>',
    '<div title=\' id="vcp-root"\'>普通块</div>', '    <html>示例</html>',
  ]) { plain(t); plain(t, true) }
})

test('围栏前后正文逐字保留，真实卡独立切段', () => {
  const a = '例子\n```js\n'+card+'\n```\n'
  const b = '\n~~~python\nx = a<b\n~~~'
  const parts = split(a+card+b)
  assert.deepEqual(kinds(parts), ['md','vcp','md'])
  assert.equal(parts[0].text, a)
  assert.equal(parts[1].html, card)
  assert.equal(parts[2].text, b)
})

test('流式尾部未确认完整标记前保留原文', () => {
  plain('引子\n<div id="vcp-r', true)
  plain('引子\n<div id="vcp-r')
  plain('引子\n<div id="normal"', true)
  plain('```html\n<div id="vcp-r', true)
})

test('HTML 扫描尊重引号、空格、注释、原始文本和非标签小于号', () => {
  const raw = '<DIV title="a > b" id = \'vcp-root\'><div data-info="> </div>">x < 3</div><!-- </div> --><STYLE>a{content:"</div>"}</STYLE ></DIV>'
  const page = '<!doctype html><html><script>var x="</html>"</script><body>page</body></html>'
  const parts = split(raw+'\n'+page+'\n尾声')
  assert.deepEqual(kinds(parts), ['vcp','md'])
  assert.equal(parts[0].html, raw)
  assert.equal(parts[1].text, '\n'+page+'\n尾声')
})

test('长消息中不为每张卡重扫所有后续内容', () => {
  const text = Array.from({length: 800}, (_,i) => card+'\n第'+i+'节\n').join('')
  const parts = split(text)
  assert.equal(parts.filter(s => s.type === 'vcp').length, 800)
  assert.equal(parts.map(s=>s.html || s.text).join(''), text)
})

test('只认独立完整的根标记，文档、围栏、字面量和有歧义的属性原样交回宿主', () => {
  for (const text of [
    '```html\n'+card+'\n```', '~~~HTML meta\r\n'+card+'\r\n~~~',
    '- ```html\n  '+card+'\n  ```', '1. ~~~html\n   '+card+'\n   ~~~',
    '<div id="vcp-root" id="second">x</div>','<div id=bad id="vcp-root">x</div>',
    '<div bad="x"id="vcp-root">x</div>', '<div id="vcp-root"/>',
    '<DIV data-id="vcp-root">x</DIV>','<div id=VCP-ROOT>x</div>',
    '<!DOCTYPE html>\n'+card, '<html>\n'+card+'\n</html>',
    '<body>\n'+card+'\n</body>','<div>\n'+card+'\n</div>',
    '<template>\n'+card+'\n</template>', '<code>\n'+card+'\n</code>',
    '示例\n    '+card, '行内 '+card,'> '+card, '    ```html\n    '+card+'\n    ```',
  ]) for(const stream of [true,false]) plain(text,stream)
  for (const html of [card, "<DIV ID='vcp-root'>大写标签</DIV>", '<div id=vcp-root>裸属性</div>']){
    assert.deepEqual(split(html),[{type:'vcp',html}])
  }
})
test('未闭合的第二张卡不会吞掉第一张或后文，只有流式阶段提供临时预览',()=>{
  const tail='\n第二段\n<div id="vcp-root">没有结束标记\n\n```js\n2+2\n```'
  assert.deepEqual(split(card+tail),[{type:'vcp',html:card},{type:'md',text:tail}])
  const beforeCode=tail.slice(0,tail.indexOf('\n\n'))
  assert.deepEqual(kinds(split(card+beforeCode,true)),['vcp','md','pending'])
  assert.deepEqual(split(card+tail,true),[{type:'vcp',html:card},{type:'md',text:tail}])
})

test('外层 HTML 中的示例和相邻脚本、样式、注释不单独成卡',()=>{
  for(const tag of ['section','article','details','table','template','svg','pre','div','script','style','iframe']){
    const sibling='<'+tag+'>\n'+card+'\n</'+tag+'>'
    plain(sibling)
    assert.deepEqual(split(card+sibling+'\n'+card),[
      {type:'vcp',html:card},{type:'md',text:sibling+'\n'},{type:'vcp',html:card}
    ])
  }
  for(const prefix of ['<!--\n','解说 <!--\n','<section>\n<section></section>\n','<div>\n<div></div>\n']){
    plain(prefix+card)
    plain(prefix+card,true)
  }
  for(const prefix of ['<hr>\n','<img src="图">\n','<!--\n'+card+'\n-->\n']) {
    assert.deepEqual(split(prefix+card),[{type:'md',text:prefix},{type:'vcp',html:card}])
  }
})

test('列表中的缩进围栏和未闭合卡片后的代码仍由宿主显示',()=>{
  for(const head of [
    '- 列表\n    ~~~html\n  '+card+'\n    ~~~',
    '- - ```html\n  '+card+'\n    ```',
    '例子\n<div id="vcp-root">没闭合\n\n~~~html\n</div>\n~~~',
    '示范\n<div id="vcp-root">没闭合\n\n```\n'+card+'\n```',
  ]){
    plain(head,true)
    plain(head)
    const source=head+'\n\n'+card
    assert.deepEqual(split(source),[{type:'md',text:head+'\n\n'},{type:'vcp',html:card}])
  }
  const sample='写作 `<!--` 即可。\n\n'
  assert.deepEqual(split(sample+card),[{type:'md',text:sample},{type:'vcp',html:card}])
})

test('显示公式和列表里的字面标记不接管，后面的顶层卡片保持独立',()=>{
  for(const text of ['$$\n'+card+'\n$$','\\[\n'+card+'\n\\]','> $$\n'+card+'\n> $$',
    '- 说明\n  '+card,'1. 示例\n\n   说明内容\n   '+card]){
    for (const running of [true,false]) {
      plain(text,running)
      assert.deepEqual(split(text+'\n\n'+card,running),[{type:'md',text:text+'\n\n'},{type:'vcp',html:card}])
    }
  }
  for(const prefix of ['  ','   ','$$2+2=4$$\n','\\[1+2=3\\]\n','- 列表\n\n正文\n\n  ']){
    assert.deepEqual(split(prefix+card),[{type:'md',text:prefix},{type:'vcp',html:card}])
  }
})
