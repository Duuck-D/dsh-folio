// Only installed in a temporary DSH_HOME by the integration test. No model credentials.
import { appendFile, readFile } from 'node:fs/promises'
import { LlmAdapter } from '@deepseek-ai/dsh-llm'
import { setTimeout as delay } from 'node:timers/promises'

const message = `周三完成的任务最多，三天共完成 **32** 项。

<div id="vcp-root" class="week">
<style>
.week{padding:22px 26px;background:#f2f7f6;color:#183c38;border:1px solid #d4e5df;border-radius:16px}
.week header{font-size:19px;font-weight:650;margin-bottom:14px;display:flex;justify-content:space-between}
.week small{font-size:13px;color:#44746b;font-variant-numeric:tabular-nums}
.week .row{display:grid;grid-template-columns:38px minmax(0,1fr) 24px;align-items:center;gap:14px;margin-top:8px;font-size:14px;}
.week .track{background:#dcebe7;border-radius:4px;overflow:hidden}
.week .bar{height:14px;background:#278174;border-radius:4px}
</style>
<header>任务完成情况<small>周一至周三 · 单位为项</small></header>
<div class="row">周一<div class="track"><div class="bar" style="width:50%"></div></div>7</div>
<div class="row">周二<div class="track"><div class="bar" style="width:78.57%"></div></div>11</div>
<div class="row">周三<div class="track"><div class="bar" style="width:100%"></div></div>14</div>
</div>

周三比周一多完成 7 项，数量翻了一倍。`

const sample = process.env.VCP_FIXTURE_ACTIONS ? message.replace('</header>',
  "</header><button class=\"followup\" onclick=\"input('查看后续任务')\">发送后续任务请求</button>") : message

// A second, deterministic workflow exercises the 2.0 chart APIs in both DSH views.
const trend=`<div id="vcp-root" data-vcp-style="auto">
<div data-vcp-kicker><span>观测记录</span><span>08:00 — 18:00</span></div>
<h2>下午两点达到最高温 18 °C</h2>
<div data-folio-trend="°C">
<span data-value="7" data-x="8">08:00</span>
<span data-value="11" data-x="9">09:00</span>
<span data-value="10" data-x="10">10:00</span>
<span data-value="" data-x="11">11:00</span>
<span data-value="15" data-x="12">12:00</span>
<span data-value="18" data-x="14">14:00</span>
<span data-value="16" data-x="15">15:00</span>
<span data-value="17" data-x="16">16:00</span>
<span data-value="12" data-x="18">18:00</span>
</div>
<p data-vcp-note>11:00 缺少记录。傍晚气温回落，比最高温低 6 °C。</p>
</div>`
const amounts=`<div id="vcp-root" data-vcp-style="porcelain-data">
<div data-vcp-kicker><span>库存盘点</span><span>今日 · 净变动</span></div>
<h2>东区净增最多，西区净减少 8 件</h2>
<div data-folio-bars="件">
<span data-value="24">东区</span><span data-value="-8">西区</span><span data-value="12">南区</span><span data-value="0">北区</span>
</div>
<p data-vcp-note>四个仓库共增加 28 件。斜纹表示库存净减少。</p>
</div>`
const processCard=`<div id="vcp-root" data-vcp-style="dsh-web">
<div data-vcp-kicker><span>从源码到预览</span><span>本地排版</span></div>
<h2>折线的点怎样落到图上</h2>
<p>把每个数值缩放到同一个区间。下式适用于最大值与最小值不同的情况。</p>
<p>$$p = \\frac{v - v_{min}}{v_{max} - v_{min}}$$</p>
<pre class="language-mermaid">flowchart LR
A[读取数值] --> B{是否缺失}
B -->|是| C[保留间断]
B -->|否| D[计算坐标]
D --> E[绘制观测点]</pre>
</div>`

const program=`<div id="vcp-root" data-vcp-style="warm-minimal"><h2>每页阅读用时</h2><p>按 90 页、每页 2 分钟计算，共 3 小时。</p>
<button id="one" type="button">改为每页 1 分钟</button><output id="time"></output>
<script>document.getElementById('one').onclick=function(){document.getElementById('time').textContent='90 分钟';input('按 90 分钟安排阅读')}</script></div>`

class Fixture extends LlmAdapter {
  async listModels(provider) {
    return [{ provider, id: 'local', name: '本地样例' }]
  }

  async *stream(options) {
    let response=sample
    if(process.env.FOLIO_REVISION && typeof options.system==='string' && options.system.startsWith('dsh-folio/Revision/1')) {
      // Record the actual isolated request received by the local adapter.
      // No DSH messages or tool calls belong in a region-only suggestion.
      const text = options.messages[0].content[0].text
      const input = JSON.parse(text)
      const { kind, colors } = input.region
      await appendFile(process.env.FOLIO_REVISION,JSON.stringify({
        input, count:options.messages.length, blocks:options.messages[0].content.length,
        role:options.messages[0].role, tools:options.tools?.length||0,
      })+'\n')
      if(input.idea==='等待我停止'){
        try{
          await delay(6000,undefined,{signal:options.signal})
        }catch(error){
          if(error.name!=='AbortError')throw error
          await appendFile(process.env.FOLIO_REVISION,JSON.stringify({cancelled:true})+'\n')
          return
        }
      }
      response=JSON.stringify(kind==='chart' ? { kind,color:'#0D8E89',variant:'gradient' }
        : kind==='illustration' ? {kind, colors:colors.map((c,i)=>i===0?'#E47758':c)}
        : { kind,text:'月光下的小鲸邮局' })
    } else if(process.env.FOLIO_REUSE) {
      await appendFile(process.env.FOLIO_REUSE,'turn\n')
      response=await readFile(new URL('./issue.html',import.meta.url),'utf8')
    } else if(process.env.FOLIO_POST) {
      const current=JSON.stringify(options.messages.findLast(m=>m.role==='user')).includes('本周')
      response=await readFile(new URL(current?'./whale-post.html':'./whale-post-before.html',import.meta.url),'utf8')
    } else if(process.env.FOLIO_COMPARE) {
      // A protocol update can append context after the latest visible user turn.
      const second=JSON.stringify(options.messages).includes('做一张本周的交付卡片')
      const rows=second ? [['周二',13],['周一',12],['周三',7]] : [['周一',7],['周二',11],['周三',14]]
      response='<div id="vcp-root" data-vcp-style="'+(second?'porcelain-data':'linear-dark')+'"><h2>'+
        (second?'本周交付':'上周交付')+'</h2><div data-folio-bars="项" data-folio-metric="交付量" data-folio-aggregate="sum">'+
        rows.map(([day,n])=>'<span data-value="'+n+'">'+day+'</span>').join('')+'</div></div>'
    } else if(process.env.FOLIO_SHOWCASE){
      const history=JSON.stringify(options.messages)
      if(history.includes('折线的坐标'))response=processCard
      else if(history.includes('修改每页阅读用时'))response=program
      else if(history.includes('按仓库分组'))response=amounts
      else response=trend
    }
    if (typeof options.system==='string' && options.system.includes('根据给定的视觉风格要求')) {
      response=JSON.stringify({name:'薄荷文稿',appearance:{face:'serif',size:26,radius:6},slug:'cool-mint',scene:'工作记录',tags:'笔记',colors:['#F8FAF9','#163830','#376E61','#77AC9C'],desc:'省略多余边框，使用宋体标题。'})
    } else if (process.env.VCP_STYLE_PROBE) {
      // DSH appends replacements to keep its prompt prefix cacheable. Earlier
      // section texts remain in session history. Read the latest Folio section.
      const system = [options.system, ...options.messages.filter(m=>m.role==='system')]
        .map(m=>JSON.stringify(m)||'').findLast(m=>m.includes('## Folio 画页') || m.includes('dsh-folio:vcp')) || ''
      const record={active:system.includes('主动用一张画页卡片') && system.includes('桌面对话') && system.includes('用户指定格式优先'),
        protocol:system.includes('vcp-root'), styled:system.includes('#ABA7FF')&&system.includes('Linear 暗色'),
        free:system.includes('自由设计')&&system.includes('默认省略 data-vcp-style')&&system.includes('19 套风格仅供参考和兜底')&&system.includes('@container folio-card'),
        forced:/从下表|自动选择卡片风格|比较数量、排名、进度→porcelain-data|→bento-grid/.test(system)}
      // Verify the transport with fixed, inspectable responses, including authored CSS
      // and native charts together. No external model or personal data is involved.
      if(record.styled)response='<div id="vcp-root" class="week" data-vcp-style="linear-dark"><h2>三日工作简报</h2><p>三天共完成 <strong data-vcp-number>32</strong> 项任务。</p></div>'
      else if(record.free && !record.forced){
        const request=JSON.stringify(options.messages.findLast(m=>m.role==='user')||{})
        const kind=request.includes('随笔')?'article':request.includes('故障')?'service':'report'
        response=await readFile(new URL('./free-'+kind+'.html',import.meta.url),'utf8')
      }
      await appendFile(process.env.VCP_STYLE_PROBE,JSON.stringify(record)+'\n')
    }
    if (process.env.FOLIO_TRANSLATION && JSON.stringify(options.messages.findLast(m=>m.role==='user')||{}).includes('验收结果')) {
      response='附加验收已完成。\n\n| 批次 | 完成 |\n|---|---:|\n| `第一批 [2P]` | 2P |\n| 第二批 | 3P |\n| 第三批 | 4P |\n\n核对完毕，三批均已归档。'
    }
    const intro='~~~html\n<div id="vcp-root">代码示例</div>\n~~~\n\n<!--\n<div id="vcp-root">注释</div>\n-->\n\n&lt;div id="vcp-root"&gt;转义示例&lt;/div&gt;\n\n'
    // DSH keeps the indentation of a new HTML block after a blank line.
    if (this.attachments) response=intro+'[统计说明][note] 与原始记录[^source]。\n\n'+
      response.replace('\n<div class="row">','\n\n  <div class="row">')+
      '\n\n~~~diff\n-old\n+new\n~~~\n\n[note]: https://example.invalid/summary\n\n[^source]: 本周数据来源。\n\n'
    let index = 0
    if (process.env.FOLIO_TRANSLATION) {
      const text = '<signature>fixture-only</signature>\nReviewing the three daily totals.'
      yield {type:'block-start',index,blockType:'reasoning'}
      yield {type:'reasoning-delta',index,text}
      yield {type:'block-end',index,block:{type:'reasoning',text}}
      index++
    }
    yield { type: 'block-start', index, blockType: 'text' }
    if (this.attachments) {
      // Let the real Web client exercise the code toolbar before a card
      // arrives, and again after the card but before the final chunk.
      for (const [i,text] of [intro,response.slice(intro.length)].entries()) {
        yield { type: 'text-delta', index, text }
        const deadline=Date.now()+15000
        while (!options.signal?.aborted) {
          if (Date.now()>deadline) throw new Error('未收到代码控件验收信号')
          const phase=await readFile(process.env.FOLIO_MIXED,'utf8').catch(()=>'')
          if (Number(phase)>i) break
          await delay(50)
        }
      }
    } else {
      for (const text of response.match(/[\s\S]{1,98}/gu)) {
        yield { type: 'text-delta', index, text }
        await delay(process.env.FOLIO_POST || process.env.FOLIO_REUSE ? 12 : 85)
      }
    }
    yield { type: 'block-end', index, block: { type: 'text', text: response } }
    if (this.attachments) {
      // Use DSH's real attachment storage and authorized image loader.
      for (const name of ['narrow-report.png','free-report.png']) {
        const data=await readFile(new URL(name,import.meta.url))
        const attachment=await this.attachments.saveImage({name,mediaType:'image/png',data})
        index++
        yield {type:'block-start',index,blockType:'image'}
        yield {type:'block-end',index,block:{type:'image',attachment}}
        await delay(80)
      }
    }
    yield { type: 'finish', reason: { kind: 'stop' } }
  }
}

export const name = 'vcp-fixture'
export const inject = process.env.FOLIO_MIXED ? ['llm','attachments'] : ['llm']
export function apply(ctx) {
  const adapter=new Fixture()
  if (process.env.FOLIO_MIXED) adapter.attachments=ctx.attachments
  ctx.llm.registerAdapter(['vcp-fixture'], adapter)
}
