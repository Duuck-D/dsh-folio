/* global scriptHost, additionalScenarios, pausedReaderScenarios, __boot, __H, __wait, __scrollTo, until, renderMessage, verdict, vendorFiles, folio, folioAll, captureFiles, pixels, registrations, React, ReactDOM, settings */
{
  const find = selector => document.querySelector(selector)
  const toolbar = () => [...document.querySelectorAll('.vcp-tools [data-action="compare"]')]
  const dialog = () => find('dialog.vcp-comparison[open]')
  const action = name => find('[data-compare-action="' + name + '"]')
  const report = () => find('.fc-report')?.shadowRoot
  const lines = () => [...report().querySelectorAll('[data-diff-row]')]
  const papers = () => [...document.querySelectorAll('.fc-card')].map(el => el.shadowRoot)
  const marked = () => papers().map(root => root.querySelector('[data-folio-highlight="row"]'))
  const switchCard = (side, n) => {
    const select = document.querySelectorAll('.fc-source select')[side]
    select.selectedIndex = n
    select.dispatchEvent(new Event('change'))
  }
  const group = (rows, attrs = 'data-folio-bars="项" data-folio-metric="交付量" data-folio-aggregate="sum"') =>
    '<div ' +
    attrs +
    '>' +
    rows
      .map(
        ([label, value, x]) =>
          '<span' +
          (value === undefined ? '' : ' data-value="' + value + '"') +
          (x === undefined ? '' : ' data-x="' + x + '"') +
          '>' +
          label +
          '</span>',
      )
      .join('') +
    '</div>'
  const card = (title, body, style = 'porcelain-data') =>
    '<div id="vcp-root" data-vcp-style="' + style + '"><h2>' + title + '</h2>' + body + '</div>'
  const week = [
    ['周一', 7],
    ['周二', 11],
    ['周三', 14],
  ]
  const now = [
    ['周二', 13],
    ['周一', 12],
    ['周三', 7],
  ]
  const one = card('上周交付', group(week), 'linear-dark')
  const two = card('本周交付', group(now))
  const mounted = async cards => {
    await __boot()
    renderMessage(cards.join('\n'), 'settled')
    await until(
      () => toolbar().length >= 2 && !toolbar()[0].disabled && !toolbar()[1].disabled && !!folio('h2'),
    )
  }
  const start = async () => {
    toolbar()[0].click()
    await until(() => find('.vcp-compare-hint'))
    toolbar()[1].click()
    await until(dialog)
  }
  const goto = row => lines()[row].click()
  const key = (el, key) =>
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))

  async function compareCards() {
    await mounted([
      one,
      two,
      card(
        '本周初报',
        group([
          ['周三', 7],
          ['周一', 12],
        ]),
      ),
      card('纯文本', '<p>保留此段。</p>'),
    ])
    toolbar()[0].click()
    await until(() => toolbar()[1].textContent.includes('与基准'))
    const first =
      toolbar()[0].ariaPressed === 'true' && find('.vcp-compare-hint').innerText.includes('上周交付')
    const lazy = !vendorFiles().some(i => i.name === 'folio-compare.js')
    toolbar()[1].click()
    await until(dialog)
    const heading = report().querySelector('h2').textContent
    const values = lines().map(line => [
      line.querySelector('.base:not(i)').textContent,
      line.querySelector('.other:not(i)').textContent,
    ])
    const widths = lines()[0].querySelectorAll('i')
    const scale =
      Math.abs(widths[0].offsetWidth / widths[1].offsetWidth - 7 / 12) < 0.01 &&
      lines()[2].querySelector('i.base').style.width === '100%'
    const liveCards = folioAll('#vcp-root')
    const scroll = find('#scroller').scrollTop
    goto(0)
    const selected = marked()
    const aligned =
      selected.every(r => r.querySelector('[data-folio-label]').textContent === '周一') &&
      selected[0].previousElementSibling === null &&
      selected[1].previousElementSibling !== null &&
      selected[0].textContent.includes('7 项') &&
      selected[1].textContent.includes('12 项')
    const differentStyles = papers().map(s => getComputedStyle(s.getElementById('vcp-root')).backgroundColor)
    action('next').click()
    const next =
      marked().every(r => r.querySelector('[data-folio-label]').textContent === '周二') &&
      papers().every(p => p.querySelectorAll('[data-folio-highlight]').length === 1)
    papers()[1].querySelectorAll('[data-folio-row]')[1].click()
    const reverseLink =
      marked().every(r => r.textContent.startsWith('周一')) &&
      find('.fc-message').textContent.includes('7 项 → 12 项')
    action('swap').click()
    const sameLabel =
      dialog().dataset.view === 'originals' && find('.fc-message').textContent.includes('周一 · 12 项 → 7 项')
    action('swap').click()
    const leftPane = find('.fc-scroll')
    leftPane.focus()
    key(leftPane, 'ArrowRight')
    action('toggle').click()
    const back = report().activeElement === lines()[1] && dialog().dataset.view === 'difference'
    action('swap').click()
    const reversed = lines()[0].textContent.startsWith('周二') && lines()[2].textContent.includes('+100%')
    action('swap').click()
    switchCard(1, 2)
    const partial =
      report().querySelector('p').textContent.includes('21 项 → 19 项') &&
      lines()[1].textContent.includes('仅基准卡')
    goto(1)
    const absent =
      !!marked()[0] &&
      !marked()[1] &&
      document.querySelectorAll('.fc-location')[1].textContent.includes('未记录')
    switchCard(0, 3)
    const fallback =
      dialog().dataset.view === 'originals' &&
      action('toggle').hidden &&
      papers()[0].textContent.includes('保留此段') &&
      !report().childElementCount
    action('close').click()
    await until(() => !dialog() && toolbar().every(b => b.ariaPressed === 'false'))
    return verdict(
      {
        '首次选择仅提示，第二次才请求比较模块':
          first && lazy && vendorFiles().filter(i => i.name === 'folio-compare.js').length === 1,
        首次打开即生成可核对的摘要: heading === '合计持平，周三交付量减半',
        '按标签配对、两列同一刻度': JSON.stringify(values) === '[["7","12"],["11","13"],["14","7"]]' && scale,
        '乱序原卡各自定位，颜色和原始次序不变': aligned && differentStyles[0] !== differentStyles[1],
        '点对比卡原始行反向联动，键盘按原卡顺序切换': reverseLink && back,
        原卡中交换方向依然跟随所选标签: sameLabel,
        '下一项替换高亮，返回时焦点回到相应行': next && back,
        交换后以另一张卡为分母: reversed,
        '更换任一侧，缺项仅定位有记录的一边': partial && absent,
        '普通 HTML 只展示原卡，清除旧差异': fallback,
        不修改会话原卡和滚动位置:
          !folio('[data-folio-highlight]') &&
          find('#scroller').scrollTop === scroll &&
          liveCards.every((c, i) => c === folioAll('#vcp-root')[i]),
      },
      { values, heading, differentStyles },
    )
  }

  async function compareTrend() {
    const line = rows => group(rows, 'data-folio-trend="°C" data-folio-metric="温度"')
    await mounted([
      card(
        '滨江',
        group(week) +
          line([
            ['晨', 3, 0],
            ['午', '', 1],
            ['晚', 8, 5],
            ['夜', 4, 10],
          ]),
      ),
      card(
        '河西',
        line([
          ['晨', 6, 0],
          ['午', 5, 1],
          ['晚', 2, 5],
          ['夜', 4, 10],
        ]) + group(now, 'data-folio-bars="人" data-folio-metric="人数"'),
      ),
    ])
    await start()
    const graph = report().querySelector('.graph')
    const paths = [...graph.querySelectorAll('path')].map(p => p.getAttribute('d'))
    const interpretation =
      report().querySelector('h2').textContent === '晚 温度比基准低 6 °C' &&
      lines()[2].textContent.includes('-6 °C')
    const box = graph.getBoundingClientRect()
    graph.dispatchEvent(
      new PointerEvent('pointermove', { clientX: box.left + 0.1 * box.width, pointerType: 'touch' }),
    )
    const missing =
      graph.ariaValueNow === '2' &&
      graph.ariaValueText.includes('午 · 缺失 → 5 °C') &&
      report().querySelector('.cursor').style.left === '10%'
    key(graph, 'ArrowRight')
    const synced =
      graph.ariaValueText.includes('晚 · 8 °C → 2 °C · -6 °C') && lines()[2].hasAttribute('data-current')
    key(graph, 'Enter')
    const linked =
      marked().every(r => r.querySelector('th').textContent === '晚' && r.closest('details').open) &&
      papers().every(s => s.querySelector('[data-folio-highlight=point]')?.style.left === '50%') &&
      folioAll('details').every(d => !d.open)
    action('previous').click()
    const noDot =
      !papers()[0].querySelector('[data-folio-highlight=point]') &&
      !!papers()[1].querySelector('[data-folio-highlight=point]') &&
      marked()[0].querySelector('td').textContent === '缺失'
    const original = papers()[1].querySelector('[data-folio-graph]')
    const area = original.getBoundingClientRect()
    original.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: area.left + area.width * 0.52 }))
    const fromGraph = marked().every(r => r.querySelector('th').textContent === '晚')
    papers()[0].querySelector('tbody tr').click()
    const fromTable = marked().every(r => r.querySelector('th').textContent === '晨')
    action('toggle').click()
    key(graph, 'End')
    const end = graph.ariaValueNow === '4'
    key(graph, 'Home')
    const home = graph.ariaValueNow === '1'
    const change = find('select.fc-group')
    change.selectedIndex = 0
    change.dispatchEvent(new Event('change'))
    const mismatch =
      dialog().dataset.view === 'originals' && find('.fc-message').textContent.includes('单位不同')
    return verdict(
      {
        多图卡默认匹配两侧相同指标: paths.length === 2,
        温差与绝对温度含义明确: interpretation,
        '两线同一时轴，空值断线，真实时间间距':
          paths[0].split('M').length === 3 && paths[1].includes('L60.000 ') && paths[1].includes('L300.000 '),
        '手指选点同时读取两侧，缺失保持缺失': missing,
        '键盘定位、Home 和 End': synced && home && end,
        '联动展开副本中的数据表和对应点，不展开会话原卡': linked,
        '缺失处仅标记数据表，无伪造点': noDot,
        原卡折线与原始表格均可反向定位: fromGraph && fromTable,
        切换图表后重新验证指标与单位: mismatch,
      },
      { paths },
    )
  }

  async function compareGuards() {
    scriptHost()
    const unlabelled = card('未指定指标', group(now, 'data-folio-bars="项"'))
    const invalid = card('同为项', group(now, 'data-folio-bars="项" data-folio-metric="返工量"'))
    const first = card(
      '新图',
      group([
        ['甲', -8],
        ['乙', 0],
        ['丙', 3],
      ]),
    )
    const second = card(
      '新图二',
      group([
        ['甲', 8],
        ['乙', 4],
        ['丙', undefined],
      ]),
    )
    const goal = (n, t) =>
      card(
        '目标' + t,
        group([['甲', n]], 'data-folio-bars="项" data-total="' + t + '" data-folio-metric="交付量"'),
      )
    await mounted([one, unlabelled, invalid, first, second, goal(80, 100), goal(90, 200)])
    await start()
    const unconfirmed = dialog().dataset.view === 'originals' && !action('confirm').hidden && !report()
    action('confirm').click()
    const confirmed =
      dialog().dataset.view === 'difference' &&
      lines().length === 3 &&
      !report().querySelector('h2').textContent.includes('合计')
    switchCard(1, 2)
    const blocked =
      action('confirm').hidden &&
      find('.fc-message').textContent.includes('指标不同') &&
      action('toggle').hidden
    switchCard(1, 1)
    const reset = !action('confirm').hidden
    switchCard(0, 3)
    switchCard(1, 4)
    const bars = lines()[0].querySelectorAll('i')
    const negative =
      bars[0].style.marginLeft === '0%' &&
      bars[1].style.marginLeft === '50%' &&
      lines()[0].querySelector('.zero').style.left === '50%' &&
      !lines()[1].querySelector('small')
    const missing = lines()[2].textContent.includes('缺失') && !lines()[2].textContent.includes('-3')
    switchCard(0, 5)
    switchCard(1, 6)
    const goalText = report().getElementById('vcp-root').innerText
    action('close').click()
    await until(() => !dialog())
    const safety = await compareInteractive(inputs => renderMessage(inputs.join('\n'), 'settled'))
    return verdict(
      {
        ...safety.checks,
        '未标明指标的卡片先核对后计算，替换后重新确认': unconfirmed && confirmed && reset,
        '单位相同但指标不同，不提供强制计算入口': blocked,
        '正负共零轴、零基准不报变化率': negative,
        沿用原卡的缺项容错: missing,
        '目标变化同时显示实际差、两侧完成率和百分点差':
          goalText.includes('80%') &&
          goalText.includes('45%') &&
          goalText.includes('-35 个百分点') &&
          goalText.includes('+10 项') &&
          goalText.includes('100 项 → 200 项'),
      },
      { goalText, ...safety.details },
    )
  }
  Object.assign(additionalScenarios, {
    COMPARE: compareCards,
    COMPARETREND: compareTrend,
    COMPAREGUARD: compareGuards,
  })

  async function compareLifecycle() {
    await __boot()
    __scrollTo(2900)
    const root = (__H.reactRoot = ReactDOM.createRoot(find('#mount')))
    const make = (id, text, status = 'settled', sessionId = 'same') =>
      React.createElement(__H.captured, {
        key: id,
        sessionId,
        node: { id, data: { blocks: [{ kind: 'text', text }], status } },
      })
    const render = () =>
      root.render(
        React.createElement(React.Fragment, null, [
          make('a', one),
          make('b', two),
          make('unfinished', two, 'running'),
          make('aborted', two, 'interrupted'),
          make('unrelated', one, 'settled', 'different'),
        ]),
      )
    render()
    await until(() => toolbar().length === 5 && !toolbar()[0].disabled && !toolbar()[4].disabled)
    const disabled = toolbar()
      .slice(2, 4)
      .every(b => b.disabled)
    toolbar()[0].click()
    await until(() => toolbar()[0].ariaPressed === 'true')
    const isolated = !toolbar()[4].dataset.pairing && !!toolbar()[1].dataset.pairing
    toolbar()[4].click()
    await until(() => toolbar()[4].ariaPressed === 'true')
    const disjoint = !dialog() && toolbar()[0].ariaPressed === 'false'
    key(document, 'Escape')
    await until(() => !find('.vcp-compare-hint'))
    const cancelled = toolbar().every(b => b.ariaPressed === 'false')
    toolbar()[0].click()
    await until(() => toolbar()[0].ariaPressed === 'true')
    const id = find('[data-vcp-card]').dataset.vcpCard
    __scrollTo(0)
    await until(() => !find('[data-vcp-card="' + id + '"]'), 4500)
    const recycled = !!find('.vcp-compare-hint')
    __scrollTo(2900)
    await until(() => toolbar().length === 5 && toolbar()[0].ariaPressed === 'true' && !toolbar()[1].disabled)
    toolbar()[1].click()
    await until(dialog)
    goto(0)
    const kept = marked().every(r => r.textContent.includes('周一'))
    const inScope = [...find('.fc-source select').options].length === 2
    dialog().dispatchEvent(new Event('cancel', { cancelable: true }))
    await until(() => !dialog())
    toolbar()[0].click()
    await until(() => find('.vcp-compare-hint'))
    root.render(make('new', two, 'settled', 'changed'))
    await until(() => !find('.vcp-compare-hint') && toolbar().length === 1)
    const switched = !dialog() && toolbar()[0].ariaPressed === 'false'
    render()
    await until(() => toolbar().length === 5 && !toolbar()[1].disabled)
    await start()
    const persisted = JSON.stringify([localStorage, sessionStorage]).includes('上周交付')
    __H.dispose()
    return verdict({
      流式和中断卡片不能加入: disabled,
      '两会话独立，不跨会话配对': isolated && disjoint && inScope,
      '取消提示、取消对话框和切换会话都清理选择': cancelled && switched,
      '不阻止基准回收，滚回后能继续定位': recycled && kept,
      '不持久保存内容，卸载清理弹窗': !persisted && !dialog() && !find('.vcp-compare-hint'),
    })
  }

  async function compareExport() {
    const files = captureFiles()
    await mounted([one, two])
    await start()
    const download = async kind => {
      const count = files.length
      action(kind).click()
      await until(() => files.length > count || find('.fc-result').textContent.includes('失败'), 10000)
      if (files.length === count) throw Error(find('.fc-result').textContent)
      await until(() => !action(kind).disabled)
      return files[count]
    }
    const open = async file => {
      const doc = document.createElement('iframe')
      const loaded = new Promise(resolve => {
        doc.onload = resolve
      })
      doc.srcdoc = await file.blob.text()
      document.body.append(doc)
      await loaded
      return doc.contentDocument
    }
    const html = await download('html')
    const summary = await open(html)
    const standalone =
      summary.querySelector('h2').textContent.includes('减半') &&
      summary.body.innerText.includes('上周交付') &&
      summary.body.innerText.includes('本周交付') &&
      summary.body.innerText.includes('+5 项') &&
      !summary.querySelector('script,button,select,iframe,[data-folio-inspect]') &&
      summary.querySelector('meta[http-equiv]').content.includes("script-src 'none'")
    const png = await pixels((await download('png')).blob)
    goto(0)
    const pair = await open(await download('html'))
    const roots = [...pair.querySelectorAll('article > div')].map(n => n.shadowRoot)
    const independent =
      roots.length === 2 &&
      roots.every(
        r =>
          r?.querySelector('[data-folio-highlight=row]')?.textContent.includes('周一') &&
          !r.querySelector('script,iframe,[data-folio-reply]'),
      ) &&
      roots[0].querySelector('[data-folio-row]').textContent.includes('周一') &&
      roots[1].querySelector('[data-folio-row]').textContent.includes('周二') &&
      pair.defaultView.getComputedStyle(roots[0].getElementById('vcp-root')).backgroundColor !==
        pair.defaultView.getComputedStyle(roots[1].getElementById('vcp-root')).backgroundColor
    const encoded = []
    const encode = HTMLCanvasElement.prototype.toBlob
    let cards
    try {
      HTMLCanvasElement.prototype.toBlob = function (...args) {
        encoded.push(this)
        return encode.apply(this, args)
      }
      cards = await pixels((await download('png')).blob)
    } finally {
      HTMLCanvasElement.prototype.toBlob = encode
    }
    const left = cards.read(80, 150),
      right = cards.read(cards.width - 80, 150)
    action('png').click()
    action('close').click()
    await __wait(280)
    return verdict(
      {
        '差异 HTML 可直接打开，含两侧标题和结论，移除操作': standalone,
        '对比摘要及原卡 HTML 均附带画页代码许可及适用范围': hasCodeNotice(pair) && hasCodeNotice(summary),
        无附带字库时不添加字体许可面板:
          !summary.querySelector('[data-folio-licenses]') && !pair.querySelector('[data-folio-licenses]'),
        '差异 PNG 带完整正文和不透明背景':
          png.width >= 1000 && png.height > 480 && png.read(4, 4) === '255,255,255,255',
        '原卡 HTML 样式互相隔离，高亮和顺序保留': independent,
        导出双卡后释放单张与合并画布:
          encoded.length === 3 && encoded.every(canvas => canvas.width === 0 && canvas.height === 0),
        '原卡 PNG 同时含深浅两侧':
          cards.width > 1200 &&
          cards.height > 300 &&
          left !== right &&
          [left, right].every(color => color.endsWith(',255')),
        '导出中关闭不再下载，所有文件有正确扩展名':
          files.length === 4 && files.every((f, i) => f.filename.endsWith(i % 2 ? '.png' : '.html')),
      },
      { files: files.map(f => f.filename), left, right },
    )
  }

  async function compareMobile() {
    const rows = Array.from({ length: 45 }, (_, i) => ['交付批次 ' + (i + 1), i + 1])
    const reverse = rows
      .slice()
      .reverse()
      .map(([label, n]) => [label, n + 1])
    await mounted([
      card('很长的标题用于验证原始版面在小屏幕中的可读性', group(rows)),
      card('下周', group(reverse)),
    ])
    await start()
    const layout = report().getElementById('vcp-root')
    const fits = layout.scrollWidth <= layout.clientWidth && dialog().scrollWidth <= dialog().clientWidth
    const line = lines()[23]
    line.scrollIntoView({ block: 'center' })
    line.focus()
    line.click()
    await __wait(50)
    const boxes = [...document.querySelectorAll('.fc-scroll')].map(s => s.getBoundingClientRect())
    const stacked = boxes[0].bottom <= boxes[1].top
    const visible = marked().every((r, i) => {
      const rect = r.getBoundingClientRect()
      return (
        rect.top >= boxes[i].top - 1 &&
        rect.bottom <= boxes[i].bottom + 1 &&
        r.textContent.startsWith('交付批次 24')
      )
    })
    action('next').click()
    action('toggle').click()
    await __wait(50)
    const back =
      report().activeElement === lines()[24] &&
      lines()[24].getBoundingClientRect().bottom <= find('dialog footer').getBoundingClientRect().top + 1
    return verdict(
      {
        '窄屏无横向溢出，双卡上下排版': fits && stacked,
        两侧长列表独立滚到目标行: visible,
        返回差异时定位最新选择: back,
      },
      { width: innerWidth, boxes, visible, back },
    )
  }

  async function compareInteractive(draw, label = '对话中的两张卡片可以联动') {
    const fixture = (title, rows) =>
      card(
        title,
        group(rows) +
          '<script>parent.postMessage({test:"compare-script"},"*")</script>' +
          '<button onclick="input(\'危险回复\')">回复</button><input value="离线"><a href="https://example.invalid">链接</a>',
      )
    const inputs = [fixture('周报甲', week), fixture('周报乙', now)]
    const received = []
    window.addEventListener('message', e => {
      if (e.data?.test === 'compare-script') received.push(e.data)
    })
    draw(inputs)
    await until(() => folioAll('[data-folio-reply]').length === 2)
    const sw = await settings()
    sw('可信模式').click()
    await until(() => received.length === 2 && toolbar().every(b => !b.disabled))
    const frames = [...document.querySelectorAll('#mount iframe')]
    await start()
    goto(0)
    const readOnly = papers().every(
      s =>
        !s.querySelector('script,iframe,a[href],[data-folio-reply]') &&
        s.querySelector('button:disabled') &&
        s.querySelector('input:disabled'),
    )
    const correct = marked().every(r => r.textContent.includes('周一'))
    await __wait(150)
    const once = received.length === 2 && frames.length === 2 && frames.every(f => f.isConnected)
    sw('渲染 HTML').click()
    await until(() => !dialog())
    return verdict(
      {
        [label]: correct,
        可信模式也只展示清理过的静态副本: readOnly,
        '原脚本不重跑、不重新创建原 iframe': once,
        关闭渲染立即释放窗口: !find('.vcp-compare-hint') && sw('渲染 HTML').ariaChecked === 'false',
      },
      { received: received.length },
    )
  }
  pausedReaderScenarios.COMPAREREADER = async () => {
    await __boot()
    const { desc, comp } = registrations.get('dsh-better-display.block')
    return compareInteractive(inputs => {
      const components = inputs.map((text, i) => {
        const owner = { source: 'assistant', streaming: false, block: { kind: 'text', text } }
        return React.createElement(comp, { key: i, ...owner, matched: desc.select(owner) })
      })
      __scrollTo(2900)
      const root = ReactDOM.createRoot(find('#mount'))
      root.render(React.createElement(React.Fragment, null, components))
    }, '阅读视图独立 block 可以跨消息联动')
  }
  Object.assign(additionalScenarios, {
    COMPARELIFE: compareLifecycle,
    COMPAREEXPORT: compareExport,
    COMPAREMOBILE: compareMobile,
  })

  async function compareHistory() {
    await __boot()
    __scrollTo(2900)
    const root = ReactDOM.createRoot(find('#mount'))
    const entry = (id, text) =>
      React.createElement(__H.captured, {
        key: id,
        sessionId: 'history',
        node: { id, data: { blocks: [{ kind: 'text', text }], status: 'settled' } },
      })
    root.render(
      React.createElement(
        React.Fragment,
        null,
        entry('earlier', one),
        React.createElement('div', { style: { height: 4600 } }),
        entry('later', two),
      ),
    )
    await until(
      () => toolbar().length === 1 && !toolbar()[0].disabled && folio('h2')?.textContent === '上周交付',
    )
    const baseline = find('[data-vcp-card]')
    const pointer = new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true })
    if (toolbar()[0].dispatchEvent(pointer)) toolbar()[0].focus()
    toolbar()[0].click()
    await until(() => find('.vcp-compare-hint'))
    const second = document.querySelectorAll('.vcp-row')[1]
    second.scrollIntoView({ block: 'center', behavior: 'instant' })
    await until(
      () =>
        !baseline.isConnected &&
        toolbar().length === 1 &&
        !toolbar()[0].disabled &&
        folio('h2')?.textContent === '本周交付',
      4200,
    )
    const y = find('#scroller').scrollTop
    toolbar()[0].click()
    await until(dialog)
    goto(0)
    const linked = marked()[0].textContent === '周一7 项' && marked()[1].textContent === '周一12 项'
    const dormant = !find('.vcp-row').querySelector('[data-vcp-card]')
    action('toggle').click()
    action('close').click()
    return verdict({
      '相隔数屏，基准还在占位时直接对比': linked && dormant && !baseline.isConnected,
      '联动不滚回历史消息，不重新挂载屏外卡片':
        find('#scroller').scrollTop === y && folioAll('#vcp-root').length === 1,
    })
  }

  async function compareDense() {
    const chart = n =>
      group(
        Array.from({ length: 80 }, (_, i) => ['时刻 ' + i, i === 21 ? '' : n + i]),
        'data-folio-trend="次" data-folio-metric="调用量"',
      )
    await mounted([card('周一', chart(0)), card('周二', chart(3))])
    await start()
    const originalDots = folioAll('[data-folio-point]').length
    goto(37)
    const exact = papers().every(p => {
      const dot = p.querySelector('[data-folio-highlight=point]')
      return dot?.dataset.folioPoint === '37' && Math.abs(parseFloat(dot.style.left) - 3700 / 79) < 0.001
    })
    action('next').click()
    const single = papers().every(
      p =>
        p.querySelectorAll('[data-folio-highlight=point]').length === 1 &&
        !p.querySelector('[data-folio-point="37"]'),
    )
    papers()[1].querySelectorAll('tbody tr')[21].click()
    return verdict({
      密集数据只在副本中临时标出被抽稀的点:
        exact && originalDots < 20 && folioAll('[data-folio-point]').length === originalDots,
      移动标记不会积累临时点: single,
      反向选择缺失读数不生成坐标:
        marked().every(r => r.querySelector('td').textContent === '缺失') &&
        papers().every(p => !p.querySelector('[data-folio-highlight=point]')),
    })
  }

  async function compareRetry() {
    const title = '交付 [概览] &lt;img src=x&gt;'
    const unusual = '周一 [id=&quot;1&quot;] &lt;button&gt;'
    await mounted([card(title, group(week)), card(title, group(now))].map(s => s.replace('周一', unusual)))
    await fetch('/__fail-compare-once')
    toolbar()[0].click()
    toolbar()[1].click()
    await until(() => find('.vcp-compare-hint')?.innerText.includes('加载失败'))
    const retained = toolbar()[0].ariaPressed === 'true' && !dialog()
    toolbar()[1].click()
    await until(dialog)
    const retried =
      lines().length === 3 &&
      performance
        .getEntriesByType('resource')
        .some(r => r.name.includes('folio-compare.js?') && r.name.includes('retry=1'))
    const names = [...document.querySelectorAll('.fc-source b')].map(n => n.textContent)
    const distinct =
      new Set(names).size === 2 && names.every(s => s.includes('<img src=x>')) && !dialog().querySelector('img')
    goto(0)
    const textOnly = marked().every(
      r => r.textContent.includes('周一 [id="1"] <button>') && !r.querySelector('button'),
    )
    action('close').click()
    toolbar()[0].click()
    toolbar()[1].click()
    find('.vcp-compare-hint button').click()
    await __wait(150)
    return verdict({
      '比较模块失败时保留基准，原卡继续可用': retained && folioAll('#vcp-root').length === 2,
      重试重新请求模块并打开差异页: retried,
      同名卡片可区分且标题和标签只按文字处理: distinct && textOnly,
      加载过程中取消不会迟到弹出:
        !dialog() && !find('.vcp-compare-hint') && toolbar().every(b => b.ariaPressed === 'false'),
    })
  }
  Object.assign(additionalScenarios, {
    COMPAREHISTORY: compareHistory,
    COMPAREDENSE: compareDense,
    COMPARERETRY: compareRetry,
  })
}
