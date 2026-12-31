/* global verdict, captureFiles, additionalScenarios */
{
  // Run against shipped modules and the same inert source as the editor.
  async function modules() {
    const engine = await import('/dsh-folio/vendor/folio-render.js')
    const core = await import('/plugin/lib/core.js')
    return { ...core, engine, parse: source => engine.staticCard(source, false, true) }
  }
  function fails(action) {
    try {
      action()
      return false
    } catch {
      return true
    }
  }
  const proposed = { kind: 'title', text: '海风里的回信' }
  async function regions() {
    const { targets, markRegions, renderRegion, parse } = await modules()
    const root = parse(await window.__reuseFixture.sample())
    const original = root.outerHTML
    const items = targets(root)
    const title = items[0]
    const marked = parse(markRegions(root, items))
    const marker = node => marked.querySelector(node)?.dataset.folioRegion
    const change = renderRegion(root, title, proposed)
    const fixture = parse(
      '<div id="vcp-root">' +
        '<h1>晚安 <small>第 9 期</small></h1><p data-folio-region="forged">  <em>安静的海</em>  </p>' +
        '<p hidden>账户内容</p><p style="display:none">隐藏信息</p><textarea>表单内容</textarea>' +
        '<p data-folio-bind="sum">数据结论</p><p><b>两段文字</b>不丢格式</p>' +
        '<p>安静的海</p><summary>展开</summary><script>window.__unsafe=true</script>' +
        '<p>' +
        '字'.repeat(801) +
        '</p></div>',
    )
    const listed = targets(fixture)
    const text = listed.filter(t => t.region.text === '安静的海')
    const output = renderRegion(fixture, text[0], { kind: 'text', text: '风和日丽 & $&' })
    const renamed = parse(renderRegion(fixture, listed[0], proposed))
    const identity = listed.map(t => t.region.text)
    const errors = [
      () => renderRegion(root, { ...title }, proposed),
      () => renderRegion(root.cloneNode(true), title, proposed),
      () => markRegions(root, [text[1]]),
      () => renderRegion(root, title, { kind: 'text', text: '错区' }),
      () => renderRegion(root, title, { ...proposed, selector: 'body' }),
      () => renderRegion(root, title, { kind: 'title', text: '<svg onload=alert(1)>' }),
      () => renderRegion(root, title, { kind: 'title', text: '小鲸邮局' }),
    ]
    fixture.querySelector('p').textContent = '已有修改'
    return verdict(
      {
        '根本身无原生图表渲染，不生成无效选区': !targets(
          parse('<div id="vcp-root" data-folio-bars="封"><span data-value="6">邮局</span></div>'),
        ).length,
        标题只交给模型一个独立文字节点:
          title.region.kind === 'title' &&
          title.region.text === '小鲸邮局' &&
          Object.keys(title.region).length === 2,
        '预览中标题、插画和图表可分别定位，绑定和原始项目不带标记':
          marker('h2') === title.id &&
          marker('svg.sky') === items.find(t => t.region.kind === 'illustration').id &&
          marker('[data-folio-bars]') === items.find(t => t.region.kind === 'chart').id &&
          !marked.querySelector('[data-folio-bind][data-folio-region],[data-value][data-folio-region]') &&
          marked.querySelectorAll('[data-folio-region]').length === items.length,
        '仅标题文字变化，封面图标、期号、结论和其余源码保持一致':
          change === original.replace('小鲸邮局', proposed.text) && root.outerHTML === original,
        未绑定的旧期号仍保留: renamed.querySelector('h1').textContent === '海风里的回信 第 9 期',
        '隐藏、表单、绑定、混排和超长正文均不会成为选区': identity.join('|') === '晚安|安静的海|安静的海|展开',
        '重复正文只改所选片段并保留强调、空白及字面特殊符号':
          text[0].label !== text[1].label &&
          output.includes('<p>  <em>风和日丽 &amp; $&amp;</em>  </p>') &&
          output.includes('<p>安静的海</p>'),
        '忽略伪造选区，不保存标记、表单或脚本':
          !window.__unsafe && !/data-folio-region|textarea|__unsafe|forged|隐藏信息/.test(output + change),
        '伪造、跨卡、错误类型、标记、额外字段和无变化均被拒绝': errors.every(fails),
        源卡变化时拒绝沿用旧位置:
          fails(() => renderRegion(fixture, text[1], { kind: 'text', text: '错位' })) &&
          fails(() => markRegions(fixture, listed)),
      },
      { identity, kinds: items.map(t => t.region.kind) },
    )
  }

  async function illustration() {
    const { targets, renderRegion, parse } = await modules()
    const root = parse(await window.__reuseFixture.sample())
    const original = root.outerHTML
    const illustrations = targets(root).filter(t => t.region.kind === 'illustration')
    const sky = illustrations[0]
    const colors = sky.region.colors
    const replacement = colors.map((_, i) => '#AABB' + i.toString(16).padStart(2, '0'))
    const changed = parse(renderRegion(root, sky, { kind: 'illustration', colors: replacement }))
    const geometry = node =>
      Array.from(node.querySelectorAll('svg.sky *'), item => [
        item.localName,
        item.getAttribute('d'),
        item.getAttribute('transform'),
      ])
        .flat()
        .join('/')
    const compact = parse(
      '<div id="vcp-root"><svg viewBox="0 0 100 100">' +
        '<circle fill="#fff" stroke="#123456" r="40"/><rect style="fill: #123456 !important; opacity: .7" width="10" height="10"/>' +
        '<path stroke="#FFFFFF" fill="currentColor" d="M0 0h4"/><path fill="url(#shade)" d="M0 4h4"/></svg>' +
        '<svg viewBox="0 0 10 10" width="18" height="18"><circle fill="#fff" r="5"/></svg></div>',
    )
    const [target] = targets(compact)
    const swapped = parse(
      renderRegion(compact, target, { kind: 'illustration', colors: target.region.colors.slice().reverse() }),
    )
    const rect = swapped.querySelector('rect').style
    const linked = parse(
      '<div id="vcp-root">' +
        '<svg aria-label="共享路径"><defs><clipPath id="shared"><path d="M0 0h5" fill="#ABC"/></clipPath></defs></svg>' +
        '<svg aria-label="复用路径"><circle r="3" clip-path="url(#shared)"/></svg>' +
        '<svg aria-label="共享色板"><defs><linearGradient id="fill"><stop stop-color="#FAA"/></linearGradient></defs></svg>' +
        '<svg aria-label="独立绘图"><circle r="8" fill="url(#fill)" stroke="#233"/></svg></div>',
    )
    const independent = targets(linked)
    const masked = parse(
      '<div id="vcp-root"><svg viewBox="0 0 100 100"><defs><mask id="hole"><rect width="100" height="100" fill="#fff"/></mask><clipPath id="clip"><circle fill="#222" r="12"/></clipPath><linearGradient id="bright"><stop stop-color="#fff"/></linearGradient></defs><circle mask="url(#hole)" clip-path="url(#clip)" fill="url(#bright)" cx="50" cy="50" r="42"/></svg></div>',
    )
    const [art] = targets(masked)
    const replacementArt = parse(
      renderRegion(masked, art, { kind: 'illustration', colors: art.region.colors.map(() => '#000000') }),
    )
    const mask =
      art.region.colors.join() === '#FFFFFF' &&
      replacementArt.querySelector('mask rect')?.getAttribute('fill') === '#fff' &&
      replacementArt.querySelector('clipPath circle')?.getAttribute('fill') === '#222' &&
      replacementArt.querySelector('stop')?.getAttribute('stop-color') === '#000000'
    return verdict(
      {
        '渐变色可替换，同色的遮罩和剪裁路径保持不变': mask,
        '小图标不抢选区，鲸身和月亮进入十二色以内的色板':
          illustrations.length === 2 &&
          colors.includes('#77DCFF') &&
          colors.includes('#3895EB') &&
          colors.includes('#FFE69D') &&
          new Set(colors).size === colors.length &&
          colors.length <= 12,
        '插画只提供六位颜色，不发送几何、文案或标签':
          Object.keys(sky.region).length === 2 && colors.every(c => /^#[A-F0-9]{6}$/.test(c)),
        '换色保留形状和路径，海面配色与原件完整':
          geometry(root) === geometry(changed) &&
          changed.querySelector(
            'svg.sky [fill="' + replacement[colors.indexOf('#77DCFF')].toUpperCase() + '"]',
          ) &&
          root.querySelector('svg.sea').outerHTML === changed.querySelector('svg.sea').outerHTML &&
          original === root.outerHTML,
        '短色值、描边和行内色按原位交换，相同色不会重复替换':
          target.region.colors.length === 2 &&
          swapped.querySelector('circle').getAttribute('fill') === '#123456' &&
          swapped.querySelector('circle').getAttribute('stroke') === '#FFFFFF' &&
          swapped.querySelector('path').getAttribute('stroke') === '#123456' &&
          rect.fill === 'rgb(255, 255, 255)' &&
          rect.getPropertyPriority('fill') === 'important' &&
          rect.opacity === '0.7',
        '保留继承颜色、局部引用和图标':
          swapped.querySelector('path').getAttribute('fill') === 'currentColor' &&
          swapped.querySelector('path:last-child').getAttribute('fill') === 'url(#shade)' &&
          swapped.querySelector('svg:last-child circle').getAttribute('fill') === '#fff',
        '被其他图复用的 SVG 形状与渐变不允许局部换色':
          independent.length === 1 &&
          independent[0].label === '独立绘图' &&
          independent[0].region.colors.join() === '#223333',
        '拒绝尺寸不符的色板、任意绘图代码和外部资源': [
          ['#000000'],
          ['#111111', '<path/>'],
          ['#000000', 'url(https://invalid.example)'],
        ].every(colors => fails(() => renderRegion(compact, target, { kind: 'illustration', colors }))),
      },
      { colors, compact: target.region.colors },
    )
  }

  async function charts() {
    const { engine, targets, renderRegion, parse } = await modules()
    const files = captureFiles()
    const root = parse(
      (await window.__reuseFixture.sample()).replace(
        '</section>',
        [
          '<div id="extra" class="folio-paint-1" data-folio-bars="封" data-folio-metric="投递量"><span data-value="-2">甲</span><span data-value="3">乙</span></div>',
          '<div id="history" data-folio-trend="度" data-folio-metric="读数"><span data-value="2">一</span><span data-value="">二</span><span data-value="0">三</span></div>',
          '<div data-folio-trend="度"><span data-value="1">不足两项</span></div>',
          '<div data-folio-bars="封"><span data-value="">空白</span></div>',
          '<div data-folio-bars="封"><p>不是图表</p></div>',
          '</section>',
        ].join(''),
      ),
    )
    const chartsOf = node => targets(node).filter(t => t.region.kind === 'chart')
    const items = chartsOf(root)
    const before = JSON.stringify(engine.chartSources(root).map(g => g.series))
    const chart = (color, variant = 'solid') => ({ kind: 'chart', color, variant })
    const color = '#A12244'
    const bars = parse(renderRegion(root, items[0], chart(color)))
    const gradient = parse(renderRegion(bars, chartsOf(bars)[1], chart('#EF6C00', 'gradient')))
    const history = parse(renderRegion(gradient, chartsOf(gradient)[2], chart('#4B52A8', 'soft')))
    const host = document.createElement('div')
    host.style.width = '650px'
    document.body.append(host)
    const surface = engine.mount(
      host,
      {
        call() {
          throw Error('不需要宿主调用')
        },
        reply: () => false,
      },
      state => {
        if (state.failure) throw Error(state.failure)
      },
      { readOnly: true, collect: () => {} },
    )
    async function show(node) {
      surface.update({ source: node.outerHTML, override: '', page: false, streaming: true })
      await surface.settle()
      return host.shadowRoot.querySelector('#vcp-root')
    }
    const computed = (node, selector) => getComputedStyle(node.querySelector(selector))
    const first = '[data-folio-fill]'
    const second = '#extra [data-folio-fill]:not([data-negative])'
    const line = '#history svg path'
    try {
      const live = await show(root)
      const original = [computed(live, second).background, computed(live, line).stroke]
      const one = await show(bars)
      const scoped =
        computed(one, first).backgroundColor === 'rgb(161, 34, 68)' &&
        computed(one, first).backgroundImage === 'none' &&
        computed(one, second).background === original[0] &&
        computed(one, line).stroke === original[1]
      const box = one.getBoundingClientRect()
      const fill = one.querySelector(first).getBoundingClientRect()
      const { save } = await import('/dsh-folio/vendor/folio-export.js')
      const signal = new AbortController().signal
      await save(host, 'html', '卡片', signal)
      await save(host, 'png', '卡片', signal)
      const html = await files[0].blob.text()
      const bitmap = await createImageBitmap(files[1].blob)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const context = canvas.getContext('2d')
      const x = ((fill.left - box.left + fill.width / 2) * bitmap.width) / box.width
      const y = ((fill.top - box.top + fill.height / 2) * bitmap.height) / box.height
      context.drawImage(bitmap, Math.floor(x), Math.floor(y), 1, 1, 0, 0, 1, 1)
      bitmap.close()
      const pixel = [...context.getImageData(0, 0, 1, 1).data].join()
      const shaded = parse(renderRegion(history, chartsOf(history)[2], chart('#002244', 'gradient')))
      const shadeVisible = computed(await show(shaded), '#history [data-folio-graph]').backgroundImage.includes(
        'linear-gradient(',
      )
      const repainted = parse(renderRegion(shaded, chartsOf(shaded)[2], chart('#112233')))
      const final = await show(repainted)
      const stable =
        computed(final, '#history [data-folio-graph]').backgroundImage === 'none' &&
        computed(final, line).stroke === 'rgb(17, 34, 51)' &&
        repainted.querySelector('style').textContent === history.querySelector('style').textContent &&
        repainted.querySelector('#history').className === history.querySelector('#history').className
      const three = await show(history)
      const stroke = computed(three, line).stroke
      return verdict(
        {
          '仅纳入可绘制图表，模型只得到图表类型':
            items.length === 3 &&
            JSON.stringify(items.map(t => t.region)) ===
              '[{"kind":"chart","chart":"bars"},{"kind":"chart","chart":"bars"},{"kind":"chart","chart":"trend"}]',
          '同名图表和作者色板互不覆盖，原类名不冲突': scoped && items[0].label !== items[1].label,
          '静态 HTML 保留新样式，无编辑标记或脚本':
            /rgb\(161, 34, 68\)|#a12244/i.test(html) && !/<script|data-folio-region/.test(html),
          '实际 PNG 的条形中部为确认后的颜色': pixel === '161,34,68,255',
          '多次编辑后第一组仍为纯色，另一组为渐变，负值保留条纹':
            computed(three, first).backgroundColor === 'rgb(161, 34, 68)' &&
            computed(three, second).backgroundImage.includes('linear-gradient(') &&
            computed(three, '#extra [data-negative]').backgroundImage.includes('repeating-linear-gradient'),
          '趋势线和数据点一起换色，缺失区间仍保留缺口':
            stroke !== original[1] &&
            stroke === computed(three, '#history [data-folio-point]').backgroundColor &&
            (three.querySelector(line).getAttribute('d').match(/M/g) || []).length === 2,
          '原生图表数据、缺值与顺序未改变':
            JSON.stringify(engine.chartSources(history).map(g => g.series)) === before,
          '趋势图改为渐变再改回纯色，不叠加残留背景、样式或类名': shadeVisible && stable,
          已应用的相同图表配色无需另存: fails(() =>
            renderRegion(repainted, chartsOf(repainted)[2], chart('#112233')),
          ),
          '拒绝外部样式、未知表现及额外的绘图字段':
            fails(() => renderRegion(root, items[0], chart('url(https://invalid.example)'))) &&
            fails(() => renderRegion(root, items[1], chart(color, 'arbitrary'))) &&
            fails(() => renderRegion(root, items[2], { ...chart(color), css: 'display:none' })),
        },
        { pixel, stroke, items },
      )
    } finally {
      surface.destroy()
      host.remove()
    }
  }
  Object.assign(additionalScenarios, { REGIONS: regions, REGIONPALETTE: illustration, REGIONCHART: charts })
}
