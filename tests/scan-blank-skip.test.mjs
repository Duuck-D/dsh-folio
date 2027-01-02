import assert from 'node:assert/strict'
import test from 'node:test'
import { MessageCursor,splitVcpText,requestedTheme } from '../lib/core.js'

const first='<div id="vcp-root">'
const samples=[
  first+'\n<style>p{color:red}</style>\n<div class="mast">x</div>\n</div>',
  first+'<style>#vcp-root{color:blue}</style><div class="mast">x</div></div>',
  first+'文字<style>p{color:red}</style></div>',
  first+'\n<div class="mast">',
  first+'<div title="a > b || </div>">内层</div><script>const s="</div>"</script></div>',
  first+'<div title="</div>">内层</div><textarea>😄</div></textarea></div>',
  first+'<aside data-x="literal < x">word</aside><!-- </div> --></div>',
  first+'x < 2 < 3</div><style>p{color:red}</style><script>go()</script>',
  first+'A</div>'+first+'B</div>\n结语',
  '前文\n<!DOCTYPE html>\n<html lang="zh"><title>demo</title><body><script>log("</html>")</script></body></html>\n结语',
  '前文\n~~~md\n'+first+'hi</div>\n~~~\n'+first+'按需</div>\n回答',
  '```html\n'+first+'历史围栏</div>\n```',
  first+'<div></div><pre><code>&lt;div&gt;</code></pre>\n</div>\n\n正文',
  first+'<style>div:before{content:"</div>"}</style><p>1</p></div>',
  '前文\n'+first+'错误卡片\n\n~~~html\n</div>\n~~~\n'+first+'真卡</div>',
  first+'首卡</div>\n'+first+'待定\n\n    ~~~html\n  '+first+'代码</div>\n    ~~~\n'+first+'第二张</div>',
]
test('按任意字符切分输入，增量与从头解析一致，交错处理两条消息',()=>{
  const cursors=[new MessageCursor(),new MessageCursor()]
  for (let j=0;j<samples.length;j+=2) {
    for(let i=0;i<=Math.max(samples[j].length,samples[j+1].length);i++){
      cursors.forEach((cursor,k)=>{
        const s=samples[j+k].slice(0,i)
        assert.deepEqual(cursor.read(s,true),splitVcpText(s,true),s)
      })
    }
    cursors.forEach((cursor,k)=>assert.deepEqual(cursor.read(samples[j+k],false),splitVcpText(samples[j+k])))
  }
})
test('卡头空行或文字不影响真实闭合，尾随脚本不完整时不能执行',()=>{
  for(const sample of samples.slice(0,3))assert.deepEqual(splitVcpText(sample),[{type:'vcp',html:sample}])
  assert.deepEqual(splitVcpText(first+'x</div>\n<script>post()'),[{type:'vcp',html:first+'x</div>'},{type:'md',text:'\n<script>post()'}])
  assert.equal(splitVcpText(first+'a</div>'+first+'b</div>').length,2)
  assert.equal(requestedTheme('<div title="data-vcp-style=wire-news" data-vcp-style="Y2K-glass">'),'y2k-glass')
})
test('流式回退、终止和改写后无残留',()=>{
  const cursor=new MessageCursor()
  cursor.read(first+'<div><style>unclosed',true)
  assert.deepEqual(cursor.read(first+'A</div>',true),[{type:'vcp',html:first+'A</div>'}])
  assert.deepEqual(cursor.read(first+'A</div>',false),[{type:'vcp',html:first+'A</div>'}])
  assert.deepEqual(cursor.read('已更改',false),[{type:'md',text:'已更改'}])
})

test('属性中的尖括号和标签跨任意网络切点时，不能误把内层结束标签当成卡尾',()=>{
  const values=['x>y','x<y','x < 2 && y > 1','<em>example','1.5 > -3',' </div> ','a " b > c','a > b / <b>']
  for(const val of values) {
    const source=first+"<div title='"+val+"'>内容</div><span>末段</span></div>\n结尾"
    const cursor=new MessageCursor()
    for(let i=0;i<=source.length;i++){
      const text=source.slice(0,i)
      assert.deepEqual(cursor.read(text,true),splitVcpText(text,true),text)
    }
    assert.equal(splitVcpText(source)[0].html,source.split('\n')[0])
  }
})
test('可重复生成的混合片段按不等长度流入，所有稳定帧与一次性解析一致',()=>{
  let seed=37
  const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  const leaves=['中文',' x < 3 ','<div></div>','<style>.a{content:"</div>"}</style>','<script>let t="</div>"</script>',
    '<textarea>123</div></textarea>','<!-- </div> -->','<strong title="> & <">v</strong>','<details><summary>x</summary></details>','<br>']
  const pick=()=>leaves[random(leaves.length)]
  const group=()=>'<div title=" > ">'+pick()+pick()+pick()+'</div>'
  for(let j=0;j<120;j++){
    const source='前言\n'+first+group()+pick()+'</div>\n'+first+group()+'</div><style>.x{color:blue}</style>\n正文'
    const cursor=new MessageCursor()
    for(let i=0;i<source.length;i+=1+random(18)){
      const text=source.slice(0,i)
      assert.deepEqual(cursor.read(text,true),splitVcpText(text,true),text)
    }
    assert.deepEqual(cursor.read(source,false),splitVcpText(source))
  }
})

test('说明区中的示例、注释与未闭合模板不占用后续卡片',()=>{
  const card=first+'实际卡片</div>'
  const fake=first+'示例</div>'
  const page='<!doctype html>\n<html><body>示例页</body></html>'
  for(const sample of [
    '<!--\n'+fake+'\n-->',
    '  <!-- 示例\r\n'+page+'\r\n  -->',
    '<!--\n'+first+'未闭合\n-->',
    '<!--\n~~~html\n-->',
    '<pre class="example">\n'+fake+'\n</pre>',
    '<TEXTAREA>\n'+page+'\n</TEXTAREA>',
    '<script type="text/plain">\n'+fake+'\n</script>',
  ]){
    const head='示例说明\n'+sample+'\n'
    const full=head+card+'\n结语'
    const cursor=new MessageCursor()
    for(let i=0;i<=full.length;i++){
      const text=full.slice(0,i)
      const parts=cursor.read(text,true)
      assert.deepEqual(parts,splitVcpText(text,true))
      if(i<=head.length) assert.deepEqual(parts,text?[{type:'md',text}]:[],text)
    }
    assert.deepEqual(cursor.read(full,false),[{type:'md',text:head},{type:'vcp',html:card},{type:'md',text:'\n结语'}])
  }
})

test('代码围栏中的注释标记不会干扰真正卡片，卡内注释不截断，尾随脚本保持原文',()=>{
  const card=first+'<!-- <div> -->完整</div>'
  const tail='\n<script>const note="<!--"</script>'
  const intro='~~~html\n<!--\n~~~\n'
  const gap='\n<!-- 脚注\n'+first+'注释内</div>\n-->\n'
  assert.deepEqual(splitVcpText(intro+card+tail+gap+card),[
    {type:'md',text:intro},{type:'vcp',html:card},{type:'md',text:tail+gap},{type:'vcp',html:card},
  ])
})

test('卡内预格式文本、原始文本、注释和多行属性中的围栏不打断卡片，随后仍保护 Markdown 示例',()=>{
  for(const fence of ['```','~~~']) {
    for(const [open,close] of [
      ['<PRE><code>','</code></PRE>'],['<textarea>','</textarea>'],
      ['<script type="text/plain">','</script>'],['<!--','-->'],['<span title="','">属性</span>'],
    ]) {
      const card=first+open+'\r\n  '+fence+'html\r\n示例\r\n'+fence+'\r\n'+close+'<p>尾声</p></div>'
      const example='\n'+first+'未结束\n\n- '+fence+'html\n</div>\n  '+fence+'\n'
      const next=first+'另一张</div>'
      const source=card+example+next
      const cursor=new MessageCursor()
      for(let i=0;i<=source.length;i++) {
        const part=source.slice(0,i)
        const got=cursor.read(part,true)
        assert.deepEqual(got,splitVcpText(part,true),part)
        if(i>=first.length && i<card.length) assert.deepEqual(got,[{type:'pending',text:part}])
      }
      const expected=[{type:'vcp',html:card},{type:'md',text:example},{type:'vcp',html:next}]
      assert.deepEqual(splitVcpText(source,true),expected)
      assert.deepEqual(cursor.read(source,false),expected)
    }
  }
})

test('流式追加只复用已闭合前缀，改写、截断或终态重新校验',()=>{
  const cursor=new MessageCursor()
  const card=first+'<p>前缀</p></div>'
  const intro='导语\r\n'
  const head=intro+card
  const [lead,closed]=cursor.read(head,true)
  const following=first+'另一张</div>\r\n~~~html\r\n'+card+'\r\n~~~\r\n尾声\r\n'+first+'未闭合'
  for(let i=0;i<=following.length;i++){
    const text=head+following.slice(0,i)
    const parts=cursor.read(text,true)
    assert.deepEqual(parts,splitVcpText(text,true))
    assert.equal(parts[0],lead)
    assert.equal(parts[1],closed)
  }
  for(const text of [head,head.replace('前缀','改写'),head.slice(0,-2),head]){
    const parts=cursor.read(text,true)
    assert.deepEqual(parts,splitVcpText(text,true))
    assert.notEqual(parts[1],closed)
  }
  const final=head+following
  assert.deepEqual(cursor.read(final,false),splitVcpText(final))
})
