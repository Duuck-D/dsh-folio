/* global __vault, additionalScenarios, __boot, __H, __wait, __scrollTo, until, verdict, vendorFiles, folio, folioAll, captureFiles, pixels, registrations, fakeCtx, React, ReactDOM */
{
  const find = (s, root = document) => root.querySelector(s)
  const all = (s, root = document) => [...root.querySelectorAll(s)]
  const dir = () => find('.vcp-directory')
  const dialog = () => find('.vcp-comparison[open]')
  const report = () => find('.fc-report')?.shadowRoot
  const action = name => find('[data-compare-action="' + name + '"]')
  const items = () => all('.fd-item')
  const titles = () =>
    items()
      .map(el => el.ariaLabel)
      .join('|')
  const button = (text, root = dir()) =>
    all('button', root).find(b => b.innerText === text || b.ariaLabel === text)
  const base = 'alpha-session'
  const group = (data = [2, 5, 9], metric = '交付量', unit = '项') =>
    '<div data-folio-bars="' +
    unit +
    '" data-folio-metric="' +
    metric +
    '">' +
    data.map((n, i) => '<span data-value="' + n + '">D' + i + '</span>').join('') +
    '</div>'
  const card = (title, body = group()) => '<div id="vcp-root"><h2>' + title + '</h2>' + body + '</div>'
  const one = card('上周交付')
  const two = card('下周交付', group([5, 0, 7]))
  const message = (id, text, sessionId = base, status = 'settled') =>
    React.createElement(__H.captured, {
      key: id,
      sessionId,
      node: { id, data: { blocks: [{ kind: 'text', text }], time: 1700000000000, status } },
    })
  function draw(...children) {
    __H.reactRoot ??= ReactDOM.createRoot(find('#mount'))
    __H.reactRoot.render(React.createElement(React.Fragment, null, ...children))
  }
  async function mount(admin = base) {
    await __boot()
    if (fakeCtx.connection) await until(() => __H.captured)
    const root = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    const { desc, comp } = registrations.get('conversation.input.left')
    root.render(React.createElement(comp, desc.inject(admin)))
    await until(() => find('#dsh-folio-toggle'))
    return root
  }
  async function open() {
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=directory]'))
    find('[data-action=directory]').click()
    await until(dir)
  }
  const input = async query => {
    const field = find('.fd-search input')
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, query)
    field.dispatchEvent(new Event('input', { bubbles: true }))
    await __wait(35)
  }
  async function catalogue() {
    await mount()
    const mixed = card('交互 &amp; 帮助', '<details><summary>提示</summary>说明</details>')
    const drawRows = status =>
      draw(
        message('first', one + '\n\n' + mixed),
        message('second', two),
        message('live', card('本周新增'), base, status),
        message('partial', card('中断'), base, 'interrupted'),
        message('hidden', card('另一个会话'), 'different'),
      )
    drawRows('running')
    await until(() => all('.vcp-row').length === 6)
    const lazy = !vendorFiles().some(f => f.name === 'folio-directory.js')
    await open()
    const initial = titles()
    const content = dir().innerText
    drawRows('settled')
    await until(() => items().length === 4)
    const latest = titles()
    await input('  交付量  ')
    const metric = titles()
    await input('＆')
    const normalized = titles()
    await input('NO MATCH')
    const empty = !!find('.fd-empty') && !items().length
    button('清除筛选').click()
    await until(() => items().length === 4)
    button('图表').click()
    await until(() => items().length === 3)
    const charts = titles()
    button('交互').click()
    await until(() => items().length === 1)
    const control = titles()
    const seen = folioAll('h2').map(el => el.textContent)
    await __wait(1100)
    const zeros = all('[data-vcp-card]').length
    return verdict(
      {
        目录按需加载且不会唤醒离屏渲染器:
          lazy &&
          seen.every(title => title === '本周新增') &&
          zeros === 0 &&
          !vendorFiles().some(f => f.name === 'folio-compare.js'),
        只索引本会话的完整卡片:
          initial === '下周交付|交互 & 帮助|上周交付' &&
          !content.includes('中断') &&
          !content.includes('另一个会话'),
        流式结束后按原文顺序更新: latest === '本周新增|' + initial,
        按指标和全角标题检索: metric === '本周新增|下周交付|上周交付' && normalized === '交互 & 帮助',
        清除空结果后恢复全部: empty,
        图表与交互筛选: charts === metric && control === normalized,
        序号可区分同条消息中的卡片: content.includes('第 2 张') && content.includes('第 1 张'),
      },
      { initial, latest, normalized, metric, seen, zeros, lazy, files: vendorFiles() },
    )
  }
  async function favorites() {
    const identity = { libraryId: 'library-a', blocked: false }
    const listeners = new Map()
    fakeCtx.on = (name, fn) => {
      listeners.set(name, fn)
      return () => listeners.delete(name)
    }
    fakeCtx.connection = {
      rpc: {
        async call(ns, method, input, signal) {
          if (method === 'reuse-access') return { ok: true, value: { ...identity } }
          if (method.startsWith('vault-')) return __vault.rpc(method, input, identity, signal)
          return { ok: true, value: { render: true, aesthetic: false, swatches: [] } }
        },
      },
    }
    await mount()
    const repeats = card('同名周报')
    const rows = (first = repeats) =>
      draw(message('twins', first + '\n\n' + repeats), message('unrelated', repeats, 'other'))
    rows()
    await until(() => all('.vcp-row').length === 3)
    await open()
    await until(() => find('.fd-star:enabled', items()[1]))
    find('.fd-star', items()[1]).click()
    await until(() => find('.fd-star', items()[1]).ariaPressed === 'true')
    const first = items().map(el => find('.fd-star', el).ariaPressed)
    const saved = __vault.entries('stars')
    const stored = JSON.stringify(saved)
    const noBrowserCopy = () => !Object.keys(localStorage).some(k => k.startsWith('dsh.dsh-folio.stars.'))
    button('关闭目录').click()
    await until(() => !dir())
    listeners.get('account-ui/change')?.({}, true)
    listeners.get('connection/reset')()
    draw()
    await until(() => !find('.vcp-row'))
    rows()
    await until(() => all('.vcp-row').length === 3)
    await open()
    button('已收藏').click()
    await until(() => items().length === 1)
    const original = items()[0].innerText.includes('第 1 张')
    rows(card('改过的周报'))
    await until(() => !items().length)
    const edited = !!find('.fd-empty')
    rows()
    await until(() => items().length === 1)
    find('.fd-star').click()
    await until(() => !items().length)
    const removed = !__vault.entries('stars').length && noBrowserCopy()
    button('全部').click()
    await until(() => items().length === 2)
    const attempts = window.__reuseFixture.rejectWrite('stars')
    try {
      find('.fd-star').click()
      await until(() => find('.fd-status')?.innerText.includes('未能保存收藏'))
    } finally {
      __vault.before = null
    }
    const rejected =
      attempts() === 1 &&
      find('.fd-star').ariaPressed === 'false' &&
      !__vault.entries('stars').length &&
      noBrowserCopy()
    find('.fd-star').click()
    await until(() => find('.fd-star').ariaPressed === 'true')
    button('已收藏').click()
    await until(() => items().length === 1)
    const retried = items()[0].innerText.includes('第 2 张') && __vault.entries('stars').length === 1
    // A change on another device cannot deliver a local BroadcastChannel event.
    __vault.remove(__vault.entries('stars')[0])
    window.dispatchEvent(new Event('focus'))
    await until(() => !items().length)
    return verdict({
      相同源码按消息和卡片位置分别收藏: first.join() === 'false,true',
      实例只写入不透明的星标和会话标识:
        saved.length === 1 &&
        saved[0].value === true &&
        !!saved[0].id &&
        !!saved[0].scope &&
        !/同名周报|vcp-root|twins|alpha-session|交付量/.test(stored) &&
        noBrowserCopy(),
      切换账户及回收后同一实例的收藏保留且改写内容不误认: original && edited,
      取消最后一张收藏后移除实例记录: removed,
      收藏失败不误报成功且重试后持久保存: rejected && retried,
      另一设备取消收藏后窗口恢复焦点时同步: !!find('.fd-empty'),
    })
  }
  async function labels() {
    await mount()
    const bars = rows =>
      '<div data-folio-bars="张" data-folio-metric="库存">' +
      rows.map(([name, value]) => '<span data-value="' + value + '">' + name + '</span>').join('') +
      '</div>'
    const original = [
      ['调整前118 张', '118'],
      ['调整后 156 张', '156'],
      ['减少：-2.50 张', '-2.50'],
    ]
    draw(
      message(
        'labels',
        card(
          '位置',
          bars([
            ['2025 张', 25],
            ['A-2 张', 2],
            ['第 3 组', ''],
          ]),
        ),
      ),
      message(
        'wrong-unit',
        card(
          '编号',
          bars([
            ['共 118 个', 118],
            ['库存 9.50 张', 9.5],
            ['2 张', 2],
          ]),
        ),
      ),
      message('copy', card('副本', bars(original))),
      message('sample', card('读数', bars(original))),
    )
    await until(() => all('.vcp-row').length === 4)
    await open()
    const labels = items().map(item => all('.fd-readings > span > span', item).map(s => s.textContent))
    const values = all('.fd-readings b', items()[0]).map(el => el.textContent)
    const tooltip = find('.fd-readings > span').title
    find('[data-dir=compare]').click()
    await until(() => find('.fd-reason'))
    find('[data-dir=compare]').click()
    await until(() => report()?.querySelector('[data-diff-row]'))
    const labelsInReport = all('[data-diff-row]', report()).map(el => el.firstChild.textContent)
    return verdict(
      {
        目录同值同单位的尾注只展示一次: labels[0].join() === '调整前,调整后,减少' && tooltip === '调整前118 张',
        原始符号与精度完整保留: values.join() === '118,156,-2.50',
        不改写单位或精度不同的标签: labels[2].join() === '共 118 个,库存 9.50 张,2 张',
        不误删编号或缺失项: labels[3].join() === '2025 张,A-2 张,第 3 组',
        差异计算仍使用完整标签: labelsInReport.join() === original.map(row => row[0]).join(),
      },
      { labels, values, labelsInReport },
    )
  }
  async function coverIcon() {
    await mount()
    const src = await (await fetch('/plugin/icon.svg')).text()
    const matches = async selector => {
      await until(() => find(selector)?.naturalWidth > 0)
      const image = find(selector)
      return (
        image.alt === '' &&
        image.src.startsWith('data:image/svg+xml') &&
        (await (await fetch(image.src)).text()) === src
      )
    }
    const enabled = await matches('#dsh-folio-toggle img')
    await open()
    const empty = await matches('.fd-empty img')
    draw(message('plain', card('随笔', '<p>沿河散步</p>')), message('chart', one))
    await until(() => items().length === 2)
    const plain = await matches('[data-kind="folio"] .fd-icon img')
    const chart = !!find('[data-kind="bars"] .fd-icon svg')
    button('关闭目录').click()
    await until(() => !dir())
    find('#dsh-folio-toggle').click()
    const settings = await matches('.vcp-head img')
    const toggle = () => find('.vcp-setting[data-setting="render"]').click()
    toggle()
    await until(() => find('#dsh-folio-toggle').dataset.active === 'false')
    const disabled = await matches('#dsh-folio-toggle img')
    toggle()
    await until(() => find('#dsh-folio-toggle').dataset.active === 'true')
    find('.vcp-browse').click()
    const studio = await matches('.aes-logo img')
    return verdict({
      输入框开关两种状态使用同一图标: enabled && disabled,
      设置与风格库共用包内图标: settings && studio,
      空目录与普通卡显示画页图标: empty && plain,
      图表保留自己的类型图标: chart,
    })
  }
  async function colors() {
    await mount()
    draw(message('a', one), message('b', two))
    await until(() => all('.vcp-row').length === 2)
    const bg = el => getComputedStyle(el).backgroundColor
    const fg = el => getComputedStyle(el).color
    const ratio = (a, b) => {
      // Mixed backgrounds serialize as color(srgb 0..1) instead of rgb(0..255).
      const luminance = rgb =>
        rgb
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(n => n / (rgb.startsWith('color(srgb') ? 1 : 255))
          .reduce(
            (sum, n, i) =>
              sum + [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4),
            0,
          )
      const x = luminance(a),
        y = luminance(b)
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    }
    const theme = async value => {
      document.documentElement.dataset.theme = value
      await __wait(220)
    }
    const contrasts = []
    const record = (selector, base = selector, root = document) => {
      const text = find(selector, root)
      const background = bg(find(base, root))
      contrasts.push([selector, ratio(fg(text), background), fg(text), background])
    }
    const checkPanel = () => {
      record('.vcp-list-cards')
      record('.vcp-setting small', '.vcp-settings')
      for (const el of all('.vcp-setting-icon')) contrasts.push(['setting', ratio(fg(el), bg(el))])
      return bg(find('.vcp-settings'))
    }
    find('#dsh-folio-toggle').click()
    await until(() => find('.vcp-head img')?.naturalWidth)
    const os = checkPanel()
    await theme('light')
    const light = checkPanel()
    const colors = all('.vcp-setting-icon').map(fg)
    await theme('dark')
    const dark = checkPanel()
    find('[data-action=directory]').click()
    await until(dir)
    const directoryColors = all('.fd-filters svg').map(fg)
    for (const scheme of ['dark', 'light']) {
      await theme(scheme)
      record('.fd-filters [aria-pressed=true]')
      record('.fd-icon')
      record('.fd-readings b', '.fd-readings')
      record('.fd-actions [data-dir=compare]')
    }
    find('[data-dir=compare]').click()
    await until(() => find('.fd-reason'))
    find('[data-dir=compare]').click()
    await until(() => report()?.querySelector('.line .other'))
    const charts = []
    for (const scheme of ['light', 'dark']) {
      await theme(scheme)
      for (const side of ['base', 'other']) record('.line span.' + side, '#vcp-root', report())
      charts.push([
        bg(find('#vcp-root', report())),
        bg(find('i.base', report())),
        bg(find('i.other', report())),
      ])
    }
    return verdict(
      {
        面板服从系统深色与宿主手动浅色: os === dark && dark !== light,
        渲染美学与信任开关各有颜色: new Set(colors).size === 3,
        四个筛选图标均可区分: new Set(directoryColors).size === 4,
        打开中的对比随配色切换且系列可区分:
          charts[0][0] !== charts[1][0] && charts.every(row => new Set(row).size === 3),
        明暗主题文字与图标达到对比度阈值: contrasts.every(([, n]) => n >= 4.5),
      },
      { light, dark, colors, directoryColors, charts, contrasts },
    )
  }
  async function match() {
    await mount()
    draw(
      message('a', card('基准周报', group([4, 5, 6], '温度', '℃') + group())),
      message('b', card('最佳', group([5, 6, 7], '') + group([1, 2, 3]))),
      message('c', card('部分', group([5, 'NaN', 7]))),
      message('d', card('旧卡', group([6, 9, 3], ''))),
      message('e', card('无关', group([6, 7, 8], '发货量'))),
      message('f', card('空值', group(['?']))),
    )
    await until(() => all('.vcp-row').length === 6)
    await open()
    find('[data-dir=compare]', items().at(-1)).click()
    await until(() => find('.fd-base'))
    const sorted = titles()
    const reasons = all('.fd-reason').map(x => x.innerText)
    const types = items().map(x => x.dataset.recommend || 'other')
    const sample = find('.fd-readings').textContent
    const gap = find('.fd-readings', items()[1]).textContent
    find('[data-dir=compare]').click()
    await until(dialog)
    const multi = all('.fc-group').map(select => select.selectedIndex)
    const diff = report()?.querySelectorAll('[data-diff-row]').length
    action('close').click()
    await open()
    find('[data-dir=compare]', items().at(-1)).click()
    await until(() => find('[data-recommend=confirm]'))
    find('[data-recommend=confirm] [data-dir=compare]').click()
    await until(dialog)
    const confirm = !action('confirm').hidden && !report()?.querySelector('[data-diff-row]')
    action('confirm').click()
    const accepted = report().querySelectorAll('[data-diff-row]').length
    action('close').click()
    return verdict(
      {
        明确口径和有效配对数决定顺序:
          sorted === '最佳|部分|旧卡|空值|无关' && types.join() === 'match,match,confirm,other,other',
        目录预览读取选中的数据组且不把缺失写成零: sample === 'D01D12D23' && gap.includes('缺失'),
        列出有效数与并集且旧卡需要确认:
          reasons[0].includes('3 / 3') && reasons[1].includes('2 / 3') && reasons[2].includes('核对'),
        多图卡进入原对比时仍是推荐组合: multi.join() === '1,1' && diff === 3,
        未标注卡确认后才能计算: confirm && accepted === 3,
      },
      { sorted, reasons, types, multi, diff },
    )
  }
  async function source() {
    await mount()
    const tall = Array.from({ length: 42 }, (_, i) => i)
    const first = message('left', card('相同标题', group(tall)))
    const other = message('right', card('相同标题', group(tall.map(n => n * 2))))
    draw(first, React.createElement('div', { style: { height: 3600 } }), other)
    await until(() => all('.vcp-row').length === 2)
    const [a, b] = all('.vcp-row')
    const scroller = find('#scroller')
    await open()
    find('[data-dir=compare]', items()[1]).click()
    await until(() => items().length === 1)
    find('[data-dir=compare]').click()
    await until(dialog)
    const unloaded = !find('[data-vcp-card]') && find('.fc-report')
    const main = find('.vcp-comparison main')
    main.scrollTop = 350
    const scroll = main.scrollTop
    action('source-b').click()
    await until(() => !dialog() && b.dataset.folioOrigin && !!folio('h2', b))
    await __wait(250)
    const located = b.getBoundingClientRect().top - scroller.getBoundingClientRect().top
    const correct = !!find('.vcp-return') && !a.dataset.folioOrigin && located > 0 && located < 160
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await until(dialog)
    const restored =
      main.scrollTop === scroll && scroll > 0 && scroller.scrollTop === 0 && !b.dataset.folioOrigin
    action('swap').click()
    report().querySelector('[data-diff-row="29"]').click()
    await __wait(120)
    const marks = () =>
      all('.fc-card').map(el => el.shadowRoot.querySelector('[data-folio-highlight=row]')?.textContent)
    const offsets = () =>
      all('.fc-scroll')
        .map(el => el.scrollTop)
        .join()
    const before = offsets()
    const expected = marks()
    action('source-b').click()
    await until(() => !dialog() && a.dataset.folioOrigin && !!folio('h2', a))
    const afterSwap = !b.dataset.folioOrigin && all('.vcp-row[data-folio-origin]').length === 1
    find('.vcp-return button').click()
    await until(dialog)
    const same =
      dialog().dataset.view === 'originals' && marks().join() === expected.join() && before === offsets()
    action('toggle').click()
    const row = report().activeElement?.dataset.diffRow
    action('source-a').click()
    await until(() => b.dataset.folioOrigin)
    find('.vcp-return .vcp-quiet').click()
    await until(() => !find('.vcp-comparison'))
    const cleanup = !find('.vcp-compare-hint') && !find('[data-folio-origin]')
    return verdict(
      {
        离屏卡无需挂载即可对比: !!unloaded,
        按身份定位同名卡并等待回收后的重绘: correct,
        从差异页回溯后按Esc恢复原阅读位置: restored,
        交换后目标随当前方向改变: afterSwap && expected.join() === 'D2958 项,D2929 项',
        返回时保留两张快照的高亮与滚动位置: same && row === '29',
        从原文结束对比不遗留弹窗或定位样式: cleanup,
      },
      { scroll, located, before, expected, row },
    )
  }

  async function sourceRemoved() {
    await mount()
    const left = message('left', one)
    const other = message('right', two)
    draw(left, other)
    __scrollTo(2900)
    await until(() => folioAll('h2').length === 2)
    find('[data-action=compare]').click()
    await until(() => find('.vcp-find'))
    find('.vcp-find').click()
    await until(() => find('[data-recommend=match]'))
    const scoped = !find('.vcp-directory').innerText.includes('其他卡片') && items().length === 1
    find('[data-dir=compare]').click()
    await until(dialog)
    draw(other)
    await until(() => all('.vcp-row').length === 1)
    action('source-a').click()
    const stale = !!dialog() && find('.fc-result').textContent.includes('快照') && !find('[data-folio-origin]')
    action('source-b').click()
    await until(() => find('.vcp-return'))
    draw(message('next', one, 'other'))
    await until(() => !find('.vcp-return') && !find('.vcp-comparison'))
    return verdict({
      找可比卡保留选定基准: scoped,
      消息移除后明确提示且不跳到同序号的新卡: stale,
      回溯时切换会话销毁挂起的对比: !find('[data-folio-origin]') && !find('.vcp-compare-hint'),
    })
  }

  async function mobile() {
    await mount()
    draw(message('left', card('极长的手机标题'.repeat(16))), message('right', two))
    await until(() => all('.vcp-row').length === 2)
    await open()
    const sheet = find('dialog.vcp-directory-sheet')
    const bounds = el => {
      const r = el.getBoundingClientRect()
      return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1
    }
    const fit =
      sheet.open &&
      bounds(sheet) &&
      all('.fd-item button').every(bounds) &&
      dir().scrollWidth === dir().clientWidth
    await input('下周')
    find('[data-dir=source]').click()
    await until(() => !sheet.open && find('.vcp-return'))
    const controls = all('.vcp-return button').every(bounds) && !!all('.vcp-row')[1].dataset.folioOrigin
    find('.vcp-return button').click()
    await until(() => sheet.open)
    const back =
      !!find('dialog.vcp-directory-sheet[open]') &&
      !find('.vcp-return') &&
      find('.fd-search input').value === '下周' &&
      items().length === 1
    find('dialog.vcp-directory-sheet').dispatchEvent(new Event('cancel', { cancelable: true }))
    await until(() => !dir())
    await open()
    find('[data-dir=compare]').click()
    await until(() => find('.fd-base'))
    find('[data-dir=compare]').click()
    await until(dialog)
    const sourceButtons = ['source-a', 'source-b'].every(k => bounds(action(k)))
    const noOverflow = find('.fc-sources').scrollWidth <= find('.fc-sources').clientWidth + 1
    action('close').click()
    return verdict(
      {
        窄屏下独立目录和按钮完整可见: fit,
        独立目录定位后提供返回且Esc能关闭: controls && back,
        对比窗原文入口不挤出窄屏: sourceButtons && noOverflow,
      },
      { fit, controls, back, sourceButtons, noOverflow },
    )
  }

  async function exports() {
    await mount()
    const files = captureFiles()
    const source = card(
      '导出试样',
      '<script>window.ran=1</script><p>只读预览</p><button onclick="input(\'hello\')">继续</button><iframe src="https://invalid.example"></iframe>' +
        group(),
    )
    draw(message('print', source))
    await until(() => find('.vcp-row'))
    await open()
    const staticOnly = !find('.vcp-row iframe') && !find('[data-vcp-card]') && !window.ran
    const save = async (kind, n) => {
      find('[data-dir=export]').click()
      await until(() => button(kind))
      button(kind).click()
      await until(() => files.length === n, 6000)
      await until(() => find('[data-dir=export]'))
    }
    await save('HTML', 1)
    const html = await files[0].blob.text()
    await save('PNG', 2)
    const png = await pixels(files[1].blob)
    return verdict(
      {
        目录不激活脚本或回复: staticOnly && !window.ran && !find('iframe'),
        静态HTML含图表且不带执行入口:
          html.includes('只读预览') &&
          html.includes('data-folio-row') &&
          !/<script|<iframe|onclick|data-folio-reply=/i.test(html),
        离屏卡片导出PNG和HTML:
          files.map(f => f.filename).join() === '导出试样.html,导出试样.png' &&
          png.width > 500 &&
          png.height > 80,
        导出后清理临时宿主: !find('[data-vcp-card]') && !all('[inert]').some(el => el.shadowRoot),
      },
      { size: [png.width, png.height], files: files.map(f => f.filename) },
    )
  }
  async function native() {
    const active = { id: base, expanded: false }
    let attach,
      sub,
      cleanup,
      type,
      dispose = 0
    const calls = []
    const tabs = [
      { tabId: 'file', sessionId: base, kind: 'files' },
      { tabId: 'stranger', sessionId: 'unrelated', kind: 'dsh-folio-cards' },
    ]
    const right = {
      mounted: {
        getSnapshot: () => active.id,
        subscribe(fn) {
          sub = fn
          return () => {
            sub = null
          }
        },
      },
      openTabs: { getSnapshot: () => tabs },
      openTab(kind) {
        tabs.push({ tabId: 'directory', sessionId: active.id, kind })
        active.expanded = true
        calls.push('add')
      },
      focus(id) {
        calls.push('focus-' + id)
      },
      isExpanded: () => active.expanded,
      toggleExpanded() {
        active.expanded = !active.expanded
        calls.push('expand')
      },
    }
    fakeCtx.inject = (keys, fn) => {
      attach = () => {
        cleanup = fn({
          get: k =>
            k === 'sidebarRight'
              ? right
              : {
                  register(t) {
                    type = t
                    return () => {
                      dispose++
                    }
                  },
                },
        })
      }
      return { dispose: () => cleanup() }
    }
    const toolbar = await mount()
    draw(message('left', one), message('right', two), message('stranger', card('其他会话'), 'unrelated'))
    await until(() => all('.vcp-row').length === 3)
    const delayed = !registrations.has('sidebar.right.pane.tab')
    attach()
    const { comp, desc } = registrations.get('sidebar.right.pane.tab')
    const surface = document.createElement('div')
    surface.style.cssText = 'width:260px;height:510px'
    const slot = ReactDOM.createRoot(document.body.appendChild(surface))
    const page = (scope, visible = true, floating = false) =>
      slot.render(
        React.createElement(comp, {
          ...desc.inject(scope),
          useTabInfo: () => ({ tab: { id: 'directory', visible }, panel: { isFloating: floating } }),
        }),
      )
    page(base, false)
    await __wait(90)
    const hidden = !vendorFiles().some(f => f.name === 'folio-directory.js')
    const click = async () => {
      find('#dsh-folio-toggle').click()
      await until(() => find('[data-action=directory]'))
      find('[data-action=directory]').click()
      await until(() => !find('.vcp-popup'))
    }
    await click()
    page(base)
    await until(() => items().length === 2)
    const guide =
      type.guide[0].title() === '会话卡片' && type.kind === 'dsh-folio-cards' && type.id === desc.key
    const compact = all('.fd-item,.fd-actions').every(el => el.scrollWidth <= el.clientWidth + 1)
    const other = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    other.render(
      React.createElement(comp, {
        ...desc.inject('unrelated'),
        useTabInfo: () => ({ tab: { id: 'directory', visible: false }, panel: { isFloating: true } }),
      }),
    )
    await __wait(40)
    active.expanded = false
    await click()
    const sameId = active.expanded
    other.unmount()
    page(base, true, true)
    await __wait(70)
    active.expanded = false
    await click()
    const reused =
      calls.join() === 'add,focus-directory,expand,focus-directory' &&
      tabs.length === 3 &&
      tabs[0].kind === 'files'
    find('[data-dir=compare]').click()
    await until(() => find('.fd-base'))
    const quiet = find('.vcp-compare-hint').offsetWidth === 0
    find('[data-dir=compare]').click()
    await until(dialog)
    report().querySelector('[data-diff-row="1"]').click()
    action('source-a').click()
    await until(() => !!all('.vcp-row')[1].dataset.folioOrigin)
    find('[data-dir=source]').click()
    await until(() => !!all('.vcp-row')[0].dataset.folioOrigin)
    const followed = !!find('.vcp-return') && !dialog()
    if (followed) {
      find('.vcp-return button').click()
      await until(dialog)
    }
    const continued =
      followed && dialog().dataset.view === 'originals' && find('.fc-message').textContent.includes('D1')
    action('close')?.click()
    await until(() => !find('.fd-base'))
    find('[data-dir=compare]').click()
    await until(() => find('.fd-base'))
    page(base, false)
    await until(() => find('.vcp-compare-hint').offsetWidth > 0)
    active.id = 'unrelated'
    sub()
    page(active.id)
    await until(() => titles() === '其他会话')
    const separate = !find('.fd-base') && !find('.vcp-compare-hint')
    slot.unmount()
    cleanup()
    const released = !sub && !registrations.has('sidebar.right.pane.tab')
    await open()
    const fallback = !!find('dialog.vcp-directory-sheet[open]') && items().length === 2
    button('关闭目录').click()
    await until(() => !dir())
    attach()
    __H.dispose()
    toolbar.unmount()
    return verdict(
      {
        后装侧栏也能注册原生页面: delayed && guide && hidden,
        重复打开只聚焦本会话目录且浮窗不展开停靠栏: reused,
        其他会话相同编号的浮窗不影响展开: sameId,
        窄栏布局和提示跟随标签可见性: compact && quiet,
        从原文再次跳到另一条消息仍可恢复对比: continued,
        宿主保留旧消息DOM时仍按会话隔离: separate,
        卸载侧栏后可回退独立面板: released && fallback,
        再加载与销毁不泄漏订阅: !sub && dispose === 2 && !registrations.has('sidebar.right.pane.tab'),
      },
      { calls, compact, quiet, dispose },
    )
  }
  async function retry() {
    await mount()
    draw(message('retry', one))
    await until(() => find('.vcp-row'))
    await fetch('/__fail-directory-once')
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=directory]'))
    find('[data-action=directory]').click()
    await until(() => find('button.vcp-directory-empty'))
    const first = find('button.vcp-directory-empty').innerText
    find('button.vcp-directory-empty').click()
    await until(dir)
    const identity = !!items()[0] && titles() === '上周交付'
    button('关闭目录').click()
    await until(() => !dir())
    find('#dsh-folio-toggle').click()
    await until(() => find('[role=switch]'))
    find('[role=switch]').click()
    await until(() => find('[data-action=directory]').disabled)
    const blocked =
      find('[data-setting=render]')?.ariaChecked === 'false' && find('[data-action=directory]').disabled
    return verdict({
      目录资源失败可重试:
        first.includes('重试') &&
        identity &&
        performance
          .getEntriesByType('resource')
          .some(r => r.name.includes('folio-directory.js?') && r.name.includes('retry=1')),
      关闭渲染即停用目录: blocked && !find('.vcp-directory-sheet'),
    })
  }
  async function history() {
    await mount()
    const list = Array.from({ length: 160 }, (_, i) =>
      message('n' + i, card('交付报表 ' + i, group(Array.from({ length: 21 }, (_, j) => i + j)))),
    )
    const inert = message(
      'script',
      card(
        '文字 &lt;svg&gt;',
        '<img src="/must-not-load-directory-image"><style>.x {background:url(/must-not-load-directory-style)}</style><script>window.ran=1</script><iframe src="/must-not-load-directory-frame"></iframe>',
      ),
    )
    draw(...list, inert)
    await until(() => all('.vcp-row').length === 161)
    const start = performance.now()
    await open()
    await until(() => items().length === 161)
    const first = performance.now() - start
    const inactive = !find('[data-vcp-card]') && !window.ran && !find('.fd-about svg')
    const inertOnly = !performance
      .getEntriesByType('resource')
      .some(r => r.name.includes('/must-not-load-directory-'))
    const matching = performance.now()
    find('[data-dir=compare]', items()[1]).click()
    await until(() => all('[data-recommend=match]').length === 159)
    const elapsed = performance.now() - matching
    await input('交付报表 143')
    return verdict(
      {
        长会话元数据不挂载静态表面或脚本: inactive && inertOnly,
        检索与推荐不依赖卡片是否滚入过视窗:
          items().length === 1 && find('.fd-reason')?.textContent.includes('21 / 21'),
        目录不提前加载对比和导出模块: !vendorFiles().some(r =>
          /folio-(?:export|compare|diagrams)\.js/.test(r.name),
        ),
      },
      { first, elapsed, inactive, inertOnly, mounted: all('[data-vcp-card]').length },
    )
  }
  Object.assign(additionalScenarios, {
    DIRECTORY: catalogue,
    DIRECTORYLABELS: labels,
    FOLIOICON: coverIcon,
    FOLIOCOLORS: colors,
    DIRECTORYSTARS: favorites,
    DIRECTORYMATCH: match,
    DIRECTORYTRACE: source,
    DIRECTORYREMOVED: sourceRemoved,
    DIRECTORYMOBILE: mobile,
    DIRECTORYEXPORT: exports,
    DIRECTORYNATIVE: native,
    DIRECTORYRETRY: retry,
    DIRECTORYHISTORY: history,
  })
}
