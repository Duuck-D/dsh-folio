// Test actual scanner outputs. Document CSS is tested on a live isolated card.
import {splitVcpText,scanPageEnd} from '../lib/core.js'
let pass = 0
let fail = 0
function eq(actual, expected, label) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a === e) { pass++; console.log('  ✓ ' + label) }
  else { fail++; console.log('  ✗ ' + label + '\n    期望 ' + e + '\n    实际 ' + a) }
}
function kinds(segs) { return segs.map(s => s.type) }

console.log('== splitVcpText 切段 ==')
{
  const t = '开场白文字。'
  eq(kinds(splitVcpText(t)), ['md'], '纯 md 文本 → 单 md 段')
}
{
  const card = '<div id="vcp-root" style="color:#333">你好</div>'
  eq(kinds(splitVcpText(card)), ['vcp'], '纯卡片 → 单 vcp 段')
}
{
  const t = '引子文字\n\n<div id="vcp-root">卡</div>\n\n结尾文字。'
  const segs = splitVcpText(t)
  eq(kinds(segs), ['md', 'vcp', 'md'], '引子+卡+结尾 → md/vcp/md')
  eq(segs[1].html, '<div id="vcp-root">卡</div>', 'vcp 段 HTML 完整')
}
{
  // 卡内嵌套 div + 样式写在卡内开头（协议规范）
  const card = '<div id="vcp-root"><style>#vcp-root{color:red}</style><div class="inner"><p>深</p></div></div>'
  const segs = splitVcpText(card)
  eq(kinds(segs), ['vcp'], '嵌套 div + 卡内 style → 单 vcp 段')
  eq(segs[0].html.length, card.length, '整卡完整吸收（含嵌套闭合）')
}
{
  const card = '<div id="vcp-root">正文</div>'
  for (const tail of ['\n<style>#vcp-root{background:#fff}</style>', '<script>go()</script>', '<style>a{}</style>\n<script>s();</script>']) {
    eq(splitVcpText(card+tail), [{type:'vcp',html:card},{type:'md',text:tail}], '只接收根节点内的内容')
  }
}
{
  // 流式中途：开标签完整、闭合未出现 → pending
  const t = '开头\n<div id="vcp-root"><div class="half">半截内容'
  eq(splitVcpText(t), [{type:'md', text:t}], '结束后未闭合时保留原文')
  const segs = splitVcpText(t,true)
  eq(kinds(segs), ['md', 'pending'], '未闭合卡 → md + pending')
}
{
  // 两个卡片
  const t = '<div id="vcp-root">A</div>\n文字\n<div id="vcp-root">B</div>'
  eq(kinds(splitVcpText(t)), ['vcp', 'md', 'vcp'], '两卡 + 间隔文字')
}
{
  // 即使整条回复只有卡片源码也保留 DSH 的围栏。
  const t = '```html\n<div id="vcp-root"><p>你好</p></div>\n```'
  eq(splitVcpText(t), [{type:'md',text:t}], '单个 HTML 围栏仍是代码块')
}
{
  // 属性顺序：style 在 id 前 / id 在 style 后
  const t1 = '<div style="x:1" id="vcp-root" data-a="1">卡</div>'
  eq(kinds(splitVcpText(t1)), ['vcp'], '属性顺序 style 在前')
  const t2 = '<div data-a="1" id="vcp-root">卡</div>'
  eq(kinds(splitVcpText(t2)), ['vcp'], '属性顺序 data 在前')
}
{
  // 卡内 style 里的 </div> 字样不应干扰配平（style 是 RAW 文本元素）
  const card = '<div id="vcp-root"><style>.x::before{content:"</div>"}</style>内容</div>'
  eq(kinds(splitVcpText(card)), ['vcp'], 'style 内 </div> 字样不干扰')
}
{
  // HTML 讨论文本里出现孤立 <div>（非 vcp-root）→ 仍归 md
  const t = '模型说：<div> 标签是块级元素，但这里只是讨论。'
  eq(kinds(splitVcpText(t)), ['md'], '非 vcp-root 的 <div> 归 md')
}
{
  // 说明文字里的 vcp-root 字样（行内/反引号内）不得误切
  const t = '请看：**没有包 <div id="vcp-root">** 的裸围栏如下：\n\n```mermaid\nflowchart LR\nA-->B\n```'
  const segs = splitVcpText(t)
  eq(segs.length === 1 && segs[0].type === 'md', true, '行内 vcp-root 字样（说明文字）不误切')
}
{
  // 说明文字在前 + 真卡在后：只有行首真卡被切
  const t = '下面是卡片（必须包 <div id="vcp-root"> 容器）：\n\n<div id="vcp-root">真卡</div>'
  const segs = splitVcpText(t)
  eq(kinds(segs), ['md', 'vcp'], '说明文字 + 行首真卡 → md + vcp')
}

console.log('== 未标记页面由 DSH 展示 ==')
for(const text of [
  '<!DOCTYPE html>\n<html lang="zh">\n<body><script>let x=1;</script></body>\n</html>',
  '引子文字\n\n<html lang="zh"><body>页</body></html>\n结尾',
  '<!DOCTYPE html>\n<html><body><canvas></canvas><script>let x=1;',
  '<html>\n<body>\n<div id="vcp-root">文档中的示例</div>\n</body>\n</html>',
  '这段讨论 <html> 标签的用法。',
]) {
  for(const streaming of [true,false])eq(splitVcpText(text,streaming),[{type:'md',text}],'整页或片段保留原文')
}
console.log('== 整页结束位置 ==')
{
  eq(scanPageEnd('<html><body>x</body></html>', 0) > 0, true, 'scanPageEnd 命中 </html>')
  eq(scanPageEnd('<html><body>x', 0), -1, 'scanPageEnd 未闭合返回 -1')
}

console.log('== 卡外 Mermaid 围栏交由 DSH，保留用户源码 ==')
for (const md of [
  '```mermaid\ngraph LR\nA-->B\n```',
  '```mermaid\nmindmap\n  root((主题))\n  A < B\n```',
  '开头\n```mermaid\ngantt\n任务1 :a1,',
  '```mermaid\n<div id="vcp-root">示例</div>\n```',
  '```mermaid\nA-->B\n```\n文字\n```mermaid\npie title 占比\n"A":1\n```',
]) {
  for(const streaming of [true,false]) {
    eq(splitVcpText(md,streaming),[{type:'md',text:md}],streaming?'流式原样保留':'终态原样保留')
  }
}

console.log('\n结果: ' + pass + ' 通过, ' + fail + ' 失败')
process.exit(fail ? 1 : 0)
