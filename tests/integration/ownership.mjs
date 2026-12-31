// A second, disposable DSH client. Neither registration is part of Folio.
// Exercise real slot election, including another plugin using the old -10.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const id = 'dsh-folio-render-fixture'

function factory(require) {
  const React = require('react')
  function apply(ctx) {
    const name = 'conversation.chat.node'
    const key = 'assistant-step'
    const gallery = 'conversation.chat.message.images'
    const service = 'dsh-better-display.text-transform'
    ctx.inject([service], scope => {
      let release
      window.setReaderTransform = mode => {
        release?.()
        release = undefined
        if (mode) release = scope.get(service).register('body', {
          read({text}) {
            const display = text.replace('数量翻了一倍','阅读译文就绪')
            if (mode === 'rewrite') return display.replace('class="week"','class="altered"')
            return {text:display, final:mode !== 'live'}
          },
        })
      }
      return () => {
        release?.()
        delete window.setReaderTransform
      }
    })
    return ctx.slots.inject(name, () => {
      let restore
      const choose = (type, priority) => {
        restore?.()
        restore = undefined
        if (type === 'reader') {
          const slot = 'dsh-better-display.block'
          restore = ctx.slots.inject(slot, () => ctx.slots.register({
            name: slot, priority,
            select: owner => owner.source === 'assistant' && owner.block?.kind === 'text' ? owner.block : null,
          }, ({ matched }) => React.createElement('div', { 'data-test-reader': priority }, matched.text)))
        }
        if (type === 'assistant') {
          restore = ctx.slots.register({ name, key, priority }, ({ node }) =>
            React.createElement('div', { 'data-test-assistant': priority }, node.data.blocks[0].text),
          )
        }
        if (type === 'gallery') {
          restore = ctx.slots.register({ name: gallery, priority }, ({ images, loadImage, align, renderFactorySlot }) =>
            React.createElement('div', { 'data-test-gallery': images.length },
              renderFactorySlot('conversation.images.content', { images, loadImage, align })),
          )
        }
        const entries = ctx.slots.entries(name).filter(e => e.options.key === key)
        return entries.map(e => e.options.priority ?? 0).sort((a, b) => a - b)
      }
      window.selectTestProvider = choose
      return () => {
        restore?.()
        delete window.selectTestProvider
      }
    })
  }
  return { inject: ['slots'], apply }
}

export async function providerFixture(root) {
  const dir = path.join(root, id)
  await mkdir(dir)
  const manifest = {
    name: id, type: 'module', version: '1.0.0', main: './index.js',
    exports: { '.':'./index.js', './client':'./client.js', './package.json':'./package.json', './cordis.patch.yml':'./cordis.patch.yml' },
    dsh: { bundle: { patch: './cordis.patch.yml' }, client: { inject: ['react', '@deepseek-ai/dsh-client-ui-slots'], platform: 'web' } },
  }
  await writeFile(path.join(dir, 'package.json'), JSON.stringify(manifest))
  await writeFile(path.join(dir, 'cordis.patch.yml'), `- insert:\n    - id: ${id}\n      name: ${id}\n`)
  await writeFile(path.join(dir, 'index.js'), `export const name='${id}';export function apply(){}`)
  await writeFile(path.join(dir, 'client.js'), `window.__ModuleLoader__.load({id:'${id}',factory:${factory}})`)
  return [id, dir]
}

export async function verifyOwnership({ evaluate, check, click, ready }) {
  const choose = (type='stock', priority=0) => evaluate(`window.selectTestProvider('${type}',${priority})`)
  await check('!!window.selectTestProvider', '临时渲染插件就绪')
  assert.deepEqual(await choose(), [0], '开启画页时只有官方助手入口')
  const official = 'document.querySelector("[data-chat-flow-kind=assistant-step] > [data-plugin=\\"@deepseek-ai/dsh-client-ui-chat\\"]")'
  assert.ok(await evaluate('!!'+official+'?.querySelector("[data-folio-mount]")'))
  await evaluate(`window.originalCode=[...${official}.querySelectorAll('.md-code-block')]; window.paper=folio('.week'); void 0`)
  const stable = `window.originalCode.length===2 && window.originalCode.every((el,i)=>el.isConnected && el===${official}.querySelectorAll('.md-code-block')[i])`
  assert.deepEqual(await choose('gallery', 1), [0])
  await check('document.querySelector("[data-test-gallery]")?.dataset.testGallery==="2"','两图仍交给外部图库')
  await choose()
  await check('!document.querySelector("[data-test-gallery]") && '+official+'.querySelectorAll("[data-variant=tile] img").length===2', '还原官方图库')
  assert.ok(await evaluate(stable+' && window.paper===folio(".week")'))
  console.log('✓ 图库热切换保留卡片和 DSH 代码控件')
  await click('#dsh-folio-toggle')
  const toggle = '#dsh-folio-panel [data-setting=render]'
  await check('!!document.querySelector("'+toggle+'")','渲染选项')
  await click(toggle)
  await check('!document.querySelector("[data-folio-mount]") && '+official+'.innerText.includes("class=\\"week\\"")','关闭时原位恢复源码')
  assert.deepEqual(await choose(), [0])
  assert.ok(await evaluate(stable))
  await click(toggle)
  await check(ready, '重新开启卡片')
  await click('#dsh-folio-toggle')
  assert.ok(await evaluate(stable))
  console.log('✓ 开关画页前后只有官方助手入口，原始代码块仍在原位')
  for (const priority of [-5,-10,-20]) {
    assert.deepEqual(await choose('assistant',priority),[priority,0])
    await check('!!document.querySelector("[data-test-assistant]") && !document.querySelector("[data-folio-mount], [data-vcp-card]")', '第三方助手接替 '+priority)
    assert.ok(await evaluate('document.querySelector("[data-test-assistant]").innerText.includes("vcp-root")'))
  }
  assert.deepEqual(await choose(), [0])
  await check('!document.querySelector("[data-test-assistant]") && '+ready, '恢复官方助手')
  console.log('✓ 其他插件以 −5、−10、−20 注册助手入口均不冲突，退出后恢复原卡')
}

// Keep the Reader mounted through both model deltas. The Reader, unlike Chat,
// owns its reveal clock, references, file links and answer-copy control.
export async function verifyReaderOwnership({ evaluate, check, click, ready, advance }) {
  const body = 'document.querySelector("[data-reader-body]")'
  const code = body + '.querySelector(".md-code-block")'
  const prose = body + '.querySelector("[data-reader-text][data-reader-text-kind=body]")'
  const link = body + '.querySelector(\'a[href="https://example.invalid/summary"]\')'
  await check('!!'+code+'?.querySelector("button")', '阅读页首先显示示例代码')
  await evaluate('window.intro='+code+';window.prose='+prose+';void 0')
  await advance(1)
  await check(ready+' && !!'+body+'.querySelector("[data-streaming]")', '阅读页流式卡片')
  const stable = 'window.intro.isConnected && window.intro==='+code+' && window.prose==='+prose
  assert.ok(await evaluate(stable), '卡片到达时保留 Better Display 正文与代码控件')
  await evaluate('window.paper=folio(".week"); void 0')
  await advance(2)
  await check('!!'+link+' && !!'+body+'.querySelector("[aria-label=复制回答]")', '卡片前引用卡片后的链接定义')
  assert.ok(await evaluate('window.paper===folio(".week") && '+prose+'.contains(folioHost(window.paper))'),
    '阅读页定稿时原位保留卡片')
  assert.equal(await evaluate(link+'.textContent'), '统计说明')
  await evaluate(`(()=>{
    window.readerCode=[...${body}.querySelectorAll('.md-code-block')]
    window.copies=[]
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copies.push(text)}})
    readerCode.forEach(el=>el.querySelector('[data-code-block-banner] button:not([aria-pressed])').click())
    ${body}.querySelector('[aria-label=复制回答]').click()
  })()`)
  await check('window.copies.length===3', '阅读页复制代码和原始回答')
  const copies = await evaluate('window.copies')
  await evaluate('delete navigator.clipboard')
  assert.deepEqual(copies.slice(0,2), ['<div id="vcp-root">代码示例</div>', '-old\n+new'])
  assert.ok(copies[2].includes('[统计说明][note]') && copies[2].includes('[note]: https://example.invalid/summary') &&
    copies[2].split('class="week"').length===2)
  console.log('✓ 阅读流式输出保留代码控件，跨卡引用、代码复制与整条回答原文正确')
  await click('#dsh-folio-toggle')
  const toggle = '#dsh-folio-panel [data-setting=render]'
  await check('!!document.querySelector("'+toggle+'")','阅读页渲染选项')
  for (const enabled of [false,true]) {
    await click(toggle)
    await check(enabled ? ready : '!folio(".week") && window.prose.textContent.includes(\'class="week"\')',
      enabled ? '阅读页重新渲染卡片' : '阅读页恢复原文')
    assert.ok(await evaluate('window.prose==='+prose+' && window.readerCode.length===2 && window.readerCode.every(el=>el.isConnected) && !!'+link))
  }
  await click('#dsh-folio-toggle')
  for (const [type,priority] of [['reader',0],['reader',10],['assistant',-10]]) {
    await evaluate('selectTestProvider("'+type+'",'+priority+')')
    const other = body+'.querySelector("[data-test-'+type+']")'
    await check(other+'?.textContent.includes("vcp-root") && !'+body+'.querySelector("[data-folio-mount], [data-vcp-card]")',
      '其他插件接替阅读正文 '+type+' '+priority)
    await evaluate('selectTestProvider("stock")')
    await check(ready+' && !!'+link+' && !'+other,'释放阅读正文 '+type)
    assert.equal(await evaluate('folioAll(".week").length'),1)
  }
  assert.deepEqual(await evaluate('window.failures'),[])
  console.log('✓ 开关画页保留阅读代码块，其他阅读插件和镜像助手接替、释放后只恢复一张卡')
  // Reader selects its display transformer when its own renderer mounts.
  await evaluate('selectTestProvider("reader",1)')
  await check('!!window.setReaderTransform && !!document.querySelector("[data-test-reader]")','阅读变换服务')
  await evaluate('setReaderTransform("live");selectTestProvider("stock")')
  await check(ready+' && '+prose+'.innerText.includes("阅读译文就绪")','保留译文并显示原卡')
  assert.ok(await evaluate('!!folioHost(folio(".week")).closest(".vcp-message[data-streaming]")'),
    '显示层尚未完成时不开放完整卡片操作')
  await evaluate('setReaderTransform("rewrite")')
  await check('!'+body+'.querySelector("[data-folio-mount]") && '+prose+'.textContent.includes(\'class="altered"\')',
    '显示插件改写的 HTML 不会成为卡片')
  await evaluate('setReaderTransform("prose")')
  await check(ready+' && !folioHost(folio(".week")).closest("[data-streaming]") && !!'+link,'变换结束后恢复原卡与引用')
  await evaluate('setReaderTransform(null)')
  await check(ready+' && '+prose+'.innerText.includes("数量翻了一倍")','取消变换恢复原文')
  assert.deepEqual(await evaluate('window.failures'),[])
  console.log('✓ 阅读页保留正文变换，改写过的 HTML 保留为文字，变换结束后恢复原卡')
}
