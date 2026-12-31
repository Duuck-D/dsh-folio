import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { splitVcpText } from '../lib/core.js'

const table='| 批次 | 实测 |\n|---|---:|\n| `A [2P]` | 2P |\n| B & C | **3P** |\n| 第三项 | 12P 4V |'
const message='软件验收已完成。\n\n'+table+'\n\n[下载清单](./report.txt)'

test('报告、单独数值表和带链接的表格原样留给 Markdown',()=>{
  for(const text of [table, message, message.replaceAll('\n','\r\n'),message+'\n\n'+table,
    '验收报告见 [结果说明][report]。\n\n'+table+'\n\n[report]: https://example.test/report',
    message.replace('B & C','[B](https://example.test/)'),message.replace('B & C','<script>example()</script>'),
    '```md\n'+message+'\n```'
  ]) for(const running of [true,false])assert.deepEqual(splitVcpText(text,running),[{type:'md',text}])
})

test('同一条回复中的 Markdown 表格保持原文，显式标记的表格卡仍可预览',()=>{
  const html='<div id="vcp-root"><table><tr><td>3</td></tr></table></div>'
  assert.deepEqual(splitVcpText(message+'\n\n'+html+'\n'+table),[
    {type:'md',text:message+'\n\n'},{type:'vcp',html},{type:'md',text:'\n'+table}
  ])
})

test('交付的客户端不注册助手、代码块、图片或思考槽位，也不启用表格转卡偏好',async()=>{
  const file=await readFile(new URL('../lib/client.js',import.meta.url),'utf8')
  for(const name of ['conversation.chat.node','conversation.chat.markdown.fence','conversation.chat.message.images',
    'conversation.chat.reasoning.body','conversation.images.content','dsh-folio.reasoning.body','dsh-folio.message.images',
    'dsh.dsh-folio.tables','结果表转卡','original-table'])assert.equal(file.includes(name),false,name)
  assert.ok(file.includes('conversation.input.left'))
})
