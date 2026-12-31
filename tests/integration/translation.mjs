// Real DSH translation bundle, fictional text and a loopback-only Bing test double.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'

export async function translationFixture() {
  const requests=[]
  const server=createServer(async (req,res)=>{
    let body=''
    for await (const bytes of req) body+=bytes
    requests.push({text:JSON.parse(body),to:new URL(req.url,'http://127.0.0.1').searchParams.get('to')})
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify([{translations:[{text:'正在核对三天的合计。'}]}]))
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const endpoint='http://127.0.0.1:'+server.address().port+'/translate'
  return {
    patch:[
      '- insert:',
      '    - id: translator',
      '      name: "@deepseek-ai/dsh-experimental-translator"',
      '      config:',
      '        bingEndpoint: '+endpoint,
      '    - id: cot-translation',
      '      name: "@deepseek-ai/dsh-experimental-client-ui-cot-translation"',
      '      config:',
      '        provider: bing',
      '        targetLanguage: zh',
    ],
    close:()=>server.close(),
    async verify({send,check,click,submit,evaluate,picture,ready}) {
      await submit('请比较三天的任务量。')
      await check(ready+' && !folioHost(folio(".week")).closest("[data-streaming=true]")','完成卡片')
      assert.equal(requests.length,0,'折叠期间不应请求翻译')
      for(const selector of ['button[data-turn-process]','button[data-process-activity=thinking]','[data-variant=think] [data-disclosure-row]']){
        await check('!!document.querySelector('+JSON.stringify(selector)+')','原生控件 '+selector)
        await click(selector+'[aria-expanded=false]')
      }
      await check('document.querySelector("[data-cot-translation]")?.innerText.includes("正在核对三天的合计。")','官方思考翻译')
      await picture('folio-translation')
      assert.deepEqual(requests,[{text:['Reviewing the three daily totals.'],to:'zh-Hans'}])
      assert.ok(await evaluate(ready))
      await evaluate('document.querySelector("[data-cot-translation] button").click()')
      await check('document.querySelector("[data-translation-view=original]")?.innerText.includes("Reviewing the three daily totals.")','查看原文')
      assert.equal(await evaluate('document.body.innerText.includes("fixture-only")'),false)
      await evaluate('document.querySelector("[data-cot-translation] button").click()')
      await check('document.querySelector("[data-translation-view=translated]")?.innerText.includes("正在核对三天的合计。")','切回译文')
      assert.equal(requests.length,1)
      await verifyMixedQuote({check,click,evaluate})
      await evaluate('localStorage.setItem("dsh.dsh-folio.tables","1")')
      await submit('汇总这次验收结果。')
      const native='[...document.querySelectorAll("[data-chat-flow-kind=assistant-step] table")].some(t=>t.innerText.includes("第一批 [2P]"))'
      await check(native+' && document.body.innerText.includes("三批均已归档")','官方 Markdown 表格')
      for (const text of ['附加验收已完成。','核对完毕，三批均已归档。']) {
        assert.equal(await evaluate('document.body.innerText.split('+JSON.stringify(text)+').length'),2)
      }
      await click('#dsh-folio-toggle')
      await click('.vcp-head button[aria-label=更多操作]')
      assert.ok(await evaluate('!document.querySelector("[data-setting=tables],[data-action=original-table]")'))
      await click('#dsh-folio-toggle')
      for(const width of [390,320,768,1304]){
        await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false})
        assert.ok(await evaluate(native+' && folioAll("#vcp-root").length===1'))
      }
      assert.equal(requests.length,1)
      console.log('✓ 已开启美学注入，普通数值表仍由 DSH 显示。')
      console.log('✓ 官方翻译组件按需加载，签名不显示、不翻译。原文与译文可切换，卡片保持可用。')
    },
  }
}

// Exercise DSH's own selection projection and quote insertion. Only the
// isolated composer is touched; remove each quote without sending it.
async function verifyMixedQuote({check,click,evaluate}) {
  const quote='[data-selection-action-bar] > button'
  const chip='[data-composer-quote] [data-quote-preview-text]'
  const select=which=>evaluate(`(()=>{
    const [intro,closing]=[...document.querySelectorAll('[data-text-interaction-source] p')]
      .filter(n=>n.innerText.includes('周三完成')||n.innerText.includes('周三比'))
    const range=document.createRange(), selection=document.getSelection()
    const tail=closing.firstChild
    const part=${JSON.stringify(which)}
    if(part==='intro'){
      // Select a fragment spanning plain text, a bold number and its unit.
      range.setStart(intro.firstChild,intro.firstChild.textContent.indexOf('三天'))
      range.setEnd(intro.lastChild,intro.lastChild.textContent.indexOf('项')+1)
    } else {
      range.setStart(part==='closing'?tail:intro.firstChild,0)
      range.setEnd(tail,tail.textContent.indexOf('项')+1)
    }
    range.startContainer.parentElement.scrollIntoView({block:'center',behavior:'instant'})
    selection.removeAllRanges()
    selection.addRange(range)
    document.dispatchEvent(new Event('selectionchange'))
    return selection.toString()
  })()`)
  await select('cross')
  await evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
  // DSH can quote across two paragraphs of the same Markdown source.
  // The card is explicitly excluded from its own selection projection.
  if (await evaluate('!!document.querySelector("'+quote+'")')) {
    await click(quote)
    await check('!!document.querySelector("'+chip+'")','写入跨卡片的正文引用')
    const text=await evaluate('document.querySelector("'+chip+'").textContent')
    assert.match(text,/周三完成的任务最多/)
    assert.match(text,/周三比周一多完成 7 项/)
    assert.doesNotMatch(text,/复用|对比|vcp-root|HTML 卡片|任务完成情况/)
    await click('[data-composer-quote] button')
    await check('!document.querySelector("'+chip+'")','移除跨卡片的正文引用')
  }
  // DSH 0.4 preserves the original Markdown in quotes. The visible selection
  // still contains only plain text, so verify both representations exactly.
  for (const [part,visible,expected] of [
    ['intro','三天共完成 32 项','三天共完成 **32** 项'],
    ['closing','周三比周一多完成 7 项','周三比周一多完成 7 项'],
  ]) {
    assert.equal(await select(part),visible)
    await check('!!document.querySelector("'+quote+'")','显示原生引用栏')
    await click(quote)
    await check('!!document.querySelector("'+chip+'")','写入引用')
    assert.deepEqual(await evaluate('[...document.querySelectorAll("'+chip+'")].map(n=>n.textContent)'),[expected])
    await click('[data-composer-quote] button')
    await check('!document.querySelector("[data-composer-quote]")','移除测试引用')
  }
  console.log('✓ 卡片前后的正文可分别引用，内容、数字与单位完全一致，不混入思考或卡片源码。')
}
