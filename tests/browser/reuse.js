/* global __vault, __H, __boot, __wait, __scrollTo, React, ReactDOM, fakeCtx, registrations, until, verdict, captureFiles, pixels, whaleArtwork, additionalScenarios, vendorFiles, folio */
{
  const find = (selector, root = document) => root?.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const editor = () => find('dialog.vcp-reuse[open]')
  const action = key => find('[data-reuse="' + key + '"]')
  const item = number => find('.fd-item[data-issue="' + number + '"]')
  const menu = () => find('#mount [data-action=reuse]:enabled')
  const field = index => find('.fr-fields [data-row="' + index + '"]')
  const preview = selector => find('.fr-preview')?.shadowRoot?.querySelector(selector)
  const original = selector => find('.fr-original')?.shadowRoot?.querySelector(selector)
  const rows = () =>
    all('.fr-fields input[data-row]')
      .map(x => x.value)
      .join('|')
  const bars = root =>
    all('[data-folio-value]', root)
      .map(el => el.textContent)
      .join('|')
  const source = () => folio('#vcp-root', find('#mount'))
  const records = (libraryId = 'library-a') => JSON.stringify(__vault.entries('editions', libraryId))
  // A second connection uses only host RPCs and never shares the UI's in-memory cache.
  async function storeFor(libraryId = 'library-a') {
    const { CollectionStore } = await import('/plugin/lib/core.js')
    return new CollectionStore(
      __vault.call(libraryId),
      { scope, libraryId, blocked: false },
      async () => {},
      new AbortController().signal,
    )
  }
  function frameReads() {
    const start = __vault.calls.length
    return () =>
      __vault.calls
        .slice(start)
        .filter(({ request }) => request.op === 'get')
        .flatMap(({ request }) => request.keys.filter(k => k.namespace === 'frames').map(k => k.id))
  }
  // Simulate a rejected transaction before any part of it reaches the DSH store.
  function rejectWrite(namespace) {
    let attempts = 0
    __vault.before = ({ request }) => {
      if (request.changes?.some(change => change.namespace === namespace)) {
        attempts++
        throw Error('DSH 存储空间不足')
      }
    }
    return () => attempts
  }
  const scope = 'weekly-local'
  const snapshot = (text, id = 'initial', status = 'settled') => ({
    id,
    data: { time: 1700000000000, status, blocks: [{ kind: 'text', text }] },
  })
  const sample = async () => {
    const res = await fetch('/plugin/examples/whale-post-bound.html')
    if (!res.ok) throw Error('缺少带绑定的邮局示例')
    return res.text()
  }
  async function mount(text, initial = 'settled', preset = 'standard', messageId = 'initial') {
    const identity = { libraryId: 'library-a', blocked: false, preset }
    const methods = []
    const listeners = new Map()
    fakeCtx.on = (event, fn) => {
      listeners.set(event, fn)
      return () => listeners.delete(event)
    }
    const accountChanged = () => listeners.get('account-ui/change')?.({}, true)
    const switchLibrary = libraryId => {
      identity.libraryId = libraryId
      listeners.get('connection/reset')?.()
    }
    // Simulate a library change between the user's Save click and the
    // host's identity reply. Never delay the real browser's timer queue.
    let intercept
    function holdAccess(target) {
      const pending = Promise.withResolvers()
      let captured = false
      intercept = () => {
        captured = true
        return pending.promise
      }
      intercept.target = target
      return { captured: () => captured, release: pending.resolve }
    }
    const { version } = await (await fetch('/plugin/package.json')).json()
    const prefs = { render: true, aesthetic: false, swatches: [], hostVersion: version }
    fakeCtx.connection = {
      rpc: {
        async call(ns, method, input, signal) {
          methods.push(method)
          if (method.startsWith('vault-')) return __vault.rpc(method, input, identity, signal)
          if (method === 'reuse-access') {
            if (!input.sessionId || ns !== '/dsh-folio') throw Error('缺少会话范围')
            if (identity.offline) throw Error('测试服务离线')
            const value = { ...identity, ...identity.accessBySession?.[input.sessionId] }
            const wait = intercept
            if (wait && (!wait.target || wait.target === input.sessionId)) {
              intercept = undefined
              await wait()
            }
            return { ok: true, value }
          }
          if (method === 'set-state') Object.assign(prefs, input)
          return { ok: true, value: { ...prefs } }
        },
      },
    }
    await __boot()
    await until(() => __H.captured)
    const root = ReactDOM.createRoot(find('#mount'))
    const toolbar = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    const { comp, desc } = registrations.get('conversation.input.left')
    function render(sessionId = scope, ...nodes) {
      const useSessions = select =>
        select({
          byId: {
            ...identity.history,
            [sessionId]: { title: identity.title, projectionValues: { agentPreset: identity.preset } },
          },
        })
      toolbar.render(React.createElement(comp, { ...desc.inject(sessionId), sessionId, useSessions }))
      draw(sessionId, ...nodes)
    }
    function draw(sessionId, ...nodes) {
      root.render(
        React.createElement(
          React.Fragment,
          null,
          ...nodes.map(node => React.createElement(__H.captured, { key: node.id, sessionId, node })),
        ),
      )
    }
    __scrollTo(2900)
    render(scope, snapshot(text, messageId, initial))
    await until(() => source() && find('#dsh-folio-toggle'))
    return { render, draw, toolbar, identity, methods, switchLibrary, accountChanged, holdAccess }
  }
  async function begin() {
    await until(menu)
    menu().click()
    await until(() => action('next'))
    action('next').click()
    await until(() => editor() && preview('#vcp-root') && (field(0) || find('select[data-chart]')))
  }
  async function directory() {
    if (find('dialog.vcp-directory-sheet[open]')) return
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=directory]'))
    find('[data-action=directory]').click()
    await until(() => find('dialog.vcp-directory-sheet[open] .vcp-directory'))
  }
  async function closeDirectory() {
    find('dialog.vcp-directory-sheet[open] [aria-label="关闭目录"]')?.click()
    await until(() => !find('dialog.vcp-directory-sheet[open]'))
  }
  async function close() {
    action('close').click()
    await until(() => !editor())
  }
  async function input(control, text) {
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value').set
    setter.call(control, text)
    control.dispatchEvent(new Event(control.localName === 'select' ? 'change' : 'input', { bubbles: true }))
    await __wait(25)
  }
  const edit = (index, value) => input(field(index), String(value))
  const summary = () => preview('.delivered strong')?.textContent
  const letter = () => preview('details p')?.textContent
  async function save(twice = false, timeout) {
    const button = action('save')
    if (!button || button.disabled) throw Error('无法保存 ' + editor().innerText)
    button.click()
    if (twice) button.click()
    try {
      await until(() => action('continue')?.matches(':enabled'), timeout)
    } catch (error) {
      const message = find('.fr-status', editor())?.textContent || '无状态提示'
      const count = JSON.parse(records()).length
      throw Error(error.message + ' · 保存期次 ' + count + ' · ' + message, { cause: error })
    }
  }

  async function continuous() {
    const files = captureFiles()
    const { methods } = await mount(await sample())
    const live = source()
    live.querySelector('summary').click()
    await until(() => live.querySelector('details[open] p')?.offsetHeight)
    const before = live.outerHTML
    const lazy = !vendorFiles().some(r => r.name === 'folio-reuse.js')
    await begin()
    const baseline =
      bars(live) === '68 封|52 封|36 封' &&
      live.querySelector('.night p').textContent.includes('多 38 封') &&
      rows() === '68|52|36'
    preview('summary').click()
    await edit(0, 72)
    await edit(1, 44)
    await edit(2, 40)
    const same =
      summary() === '156' &&
      preview('.night p').textContent.includes('持平') &&
      letter().includes('珊瑚岛变化最大') &&
      bars(preview('#vcp-root')) === '72 封|44 封|40 封'
    action('diff').click()
    await until(() => find('.fr-diff')?.offsetHeight)
    const changes = find('.fr-diff').innerText
    action('original').click()
    await until(() => original('#vcp-root')?.offsetHeight)
    const old =
      original('.delivered strong').textContent === '156' &&
      original('details p').textContent.includes('多 22 封')
    action('preview').click()
    await until(() => preview('#vcp-root')?.offsetHeight)
    await edit(2, 80)
    const next =
      summary() === '196' &&
      preview('.night p').textContent.includes('多 40 封') &&
      /薄荷岛.*80 封.*多 44 封/.test(letter()) &&
      preview('details').open &&
      records() === '[]'
    await save(true)
    if (!preview('details').open) preview('summary').click()
    await until(() => preview('details[open] p')?.offsetHeight)
    action('html').click()
    await until(() => files.length === 1)
    const html = new DOMParser().parseFromString(await files[0].blob.text(), 'text/html')
    const exported =
      html.querySelector('.delivered strong')?.textContent === '196' &&
      html.querySelector('details[open] p')?.textContent === letter() &&
      bars(html) === '72 封|44 封|80 封' &&
      !html.querySelector('.fr-fields,[data-reuse],input,button,script,iframe')
    await until(() => !action('png').disabled)
    action('png').click()
    await until(() => files.length === 2, 8000)
    const image = await pixels(files[1].blob)
    const artwork = whaleArtwork(image)
    action('continue').click()
    await until(() => rows() === '72|44|80')
    await edit(1, 90)
    const last =
      summary() === '242' &&
      preview('.night p').textContent.includes('多 46 封') &&
      /珊瑚岛.*90 封.*多 46 封/.test(letter()) &&
      original('.delivered strong').textContent === '196'
    await save()
    await close()
    const stable = live === source() && before === live.outerHTML && all('.vcp-row').length === 1
    await directory()
    await until(() => item(14) && item(13))
    const series =
      !!item(12) && all('.fd-item[data-saved]').length === 2 && all('[data-dir=series]').length === 1
    const heading =
      find('[data-dir=series] strong')?.textContent === '小鲸邮局' &&
      find('.fd-about strong', item(14)).textContent === '小鲸邮局' &&
      find('.fd-meta b', item(14)).textContent.includes('第 14 期')
    find('[data-dir=series]').click()
    await until(() => !item(14)?.offsetHeight)
    find('[data-dir=series]').click()
    await until(() => item(13)?.offsetHeight)
    find('[data-dir=compare]', item(13)).click()
    await until(() => find('.fd-base'))
    find('[data-dir=compare]', item(14)).click()
    const report = () => find('.fc-report')?.shadowRoot
    await until(() => find('[data-diff-row]', report()))
    const diff = all('[data-diff-row]', report())
    const titles = all('.fc-source b').map(x => x.textContent)
    diff[1].click()
    await until(() => all('.fc-card').length === 2)
    const linked = all('.fc-card').map(
      host => host.shadowRoot.querySelector('[data-folio-highlight=row]')?.textContent,
    )
    find('[data-compare-action=close]').click()
    await until(() => !find('dialog.vcp-comparison[open]'))
    await directory()
    await until(() => item(13) && item(14))
    const summaries = [13, 14].map(n => find('.fd-summary', item(n))?.textContent)
    const indexed = summaries[0]?.includes('196') && summaries[1]?.includes('242')
    find('[data-dir=delete]', item(13)).click()
    await until(() => find('[data-dir=confirm-delete]'))
    find('[data-dir=confirm-delete]').click()
    await until(() => !item(13) && item(14))
    find('[data-dir=previous]', item(14)).click()
    await until(() => find('.fd-status')?.textContent.includes('上期已删除'))
    find('[data-dir=view]', item(14)).click()
    await until(() => summary() === '242')
    const survived = bars(preview('#vcp-root')) === '72 封|90 封|80 封' && letter().includes('多 46 封')
    await close()
    return verdict(
      {
        编辑器按需加载且以原始数据为准: lazy && baseline,
        总量持平仍重算分布与回信: same && /\+4.*[-−]8.*\+4/s.test(changes),
        切回原卡保留上期结论: old,
        再改一个数封面和展开的回信联动且尚未落盘: next,
        导出仅有预览内容且保留展开态: exported,
        导出图片包含小鲸月亮和海浪: artwork.visible,
        预览导出的文件名保留正确期号: files.every(f => f.filename.includes('第 13 期')),
        对比标题分别显示所选期号:
          titles.length === 2 && titles[0].includes('第 13 期') && titles[1].includes('第 14 期'),
        下一期使用刚保存的数据: last,
        原消息节点文字与展开态均未改变: stable,
        独立面板可折叠系列且连点没有重复创建: series && indexed,
        系列名与各期期号分开显示: heading,
        删除上期提示来源失效且本期数据与回信仍完整: survived,
        两期快照可手选对比并联动: linked.join('|') === '珊瑚岛44 封|珊瑚岛90 封',
        没有请求模型: !methods.includes('ai-generate'),
      },
      {
        changes,
        linked,
        titles,
        summaries,
        methods,
        files: files.map(f => f.filename),
        artwork,
        png: [image.width, image.height],
      },
    )
  }

  async function imports() {
    const dual =
      '<div id="vcp-root" data-folio-issue="5">' +
      '<h2 data-folio-static>投递和气温</h2>' +
      '<div data-folio-key="post" data-folio-bars="封" data-folio-metric="投递量" data-folio-aggregate="sum">' +
      '<span data-value="13">甲岛</span><span data-value="0">乙岛</span><span data-value="6">丙岛</span></div>' +
      '<b class="sum" data-folio-bind="sum" data-folio-for="post">19</b>' +
      '<b class="amt" data-folio-bind="value" data-folio-for="post" data-folio-item="乙岛"></b>' +
      '<div data-folio-trend="°C" data-folio-metric="气温">' +
      '<span data-value="-3" data-x="1">甲岛</span><span data-value="2" data-x="3">乙岛</span>' +
      '<span data-value="" data-x="7">丙岛</span><span data-value="5" data-x="11">丁岛</span></div>' +
      '<p class="max" data-folio-bind="max-note" data-folio-for="气温"></p></div>'
    await mount(dual)
    await begin()
    const chart = () => find('select[data-chart]')
    const paste = async text => {
      action('import').click()
      await until(() => find('[data-paste]'))
      await input(find('[data-paste]'), text)
    }
    const apply = async () => {
      await until(() => action('apply-import') && !action('apply-import').disabled)
      action('apply-import').click()
      await until(() => !find('[data-paste]'))
    }
    const pick = async key => {
      const box = find('[data-import="' + key + '"]')
      if (!box.checked) box.click()
      await until(() => find('[data-import="' + key + '"]').checked)
    }
    const choose = async id => {
      if (chart().value !== id) await input(chart(), id)
      await until(() => chart().value === id)
    }
    const explicit = chart().value === ''
    await choose('0')
    const pasteIntoField = text => {
      const clipboard = new DataTransfer()
      clipboard.setData('text/plain', text)
      const event = new ClipboardEvent('paste', { clipboardData: clipboard, bubbles: true, cancelable: true })
      field(0).dispatchEvent(event)
      return event.defaultPrevented
    }
    const blankLabel = pasteIntoField('\t5')
    await until(() => find('.fr-import')?.textContent.includes('标签为空'))
    const guarded = blankLabel && action('apply-import').disabled && rows() === '13|0|6'
    action('cancel-import').click()
    await until(() => !find('[data-paste]'))
    const blankValue = pasteIntoField('丙岛\t')
    await apply()
    const cleared = blankValue && rows() === '13|0|'
    const intercepted = pasteIntoField(
      '项目\t本期\t单位\t指标\n丙岛\t-3.20\t封\t投递量\n甲岛\t0\t封\t投递量\n乙岛\t5\t封\t投递量',
    )
    await until(() => find('[data-paste]')?.value.includes('-3.20'))
    const staged = intercepted && chart().disabled && rows() === '13|0|' && preview('.sum').textContent === '13'
    await apply()
    const reordered =
      action('save').disabled &&
      !!action('confirm-charts') &&
      rows() === '0|5|-3.20' &&
      preview('.amt').textContent === '5' &&
      preview('.sum').textContent === '1.8' &&
      preview('.max').textContent.includes('丁岛')
    await paste('甲岛,1,封,投递量\n甲岛,2,封,投递量\n乙岛,8,吨,投递量\n丙岛,7,封,返件量\n丁岛,无,封,投递量')
    const reasons = find('.fr-import').textContent
    const conflicts =
      action('apply-import').disabled &&
      ['标签重复', '单位不同', '指标不同', '数值无效'].every(s => reasons.includes(s))
    action('cancel-import').click()
    await until(() => !find('[data-paste]'))
    const canceled = rows() === '0|5|-3.20'
    await paste('甲岛,8,封\n乙岛,4,件\n北岛,2,封')
    await pick('skip')
    await pick('missing')
    await pick('add')
    await apply()
    const policy = rows() === '8|5||2' && bars(preview('#vcp-root')) === '8 封|5 封|—|2 封'
    await choose('1')
    const unchanged = rows() === '-3|2||5'
    action('import').click()
    await until(() => find('.fr-import input[type=file]'))
    const csv =
      '\ufeff单位,本期,项目,x,指标,备注\r\n°C,-2.50,丁岛,11,气温,"a,b"\r\n°C,,丙岛,7,气温,\r\n°C,0,乙岛,3,气温,\r\n°C,-1,甲岛,1,气温,'
    const chooseFile = bytes => {
      const selection = new DataTransfer()
      selection.items.add(new File([bytes], '温度.csv', { type: 'text/csv' }))
      const file = find('.fr-import input[type=file]')
      file.files = selection.files
      file.dispatchEvent(new Event('change', { bubbles: true }))
    }
    chooseFile(new Uint8Array([0xc0, 0x80]))
    await until(() => find('.fr-import [role=alert]')?.textContent.includes('UTF-8'))
    const unreadable = action('apply-import').disabled && rows() === '-3|2||5'
    chooseFile(csv)
    await until(() => find('[data-paste]')?.value.includes('-2.50'))
    await apply()
    const loaded =
      rows() === '-1|0||-2.50' &&
      preview('.max').textContent.includes('乙岛最高') &&
      preview('.sum').textContent === '15'
    const complete = !action('save').disabled && !action('confirm-charts')
    const geometry = preview('[data-folio-graph] path')?.getAttribute('d')
    const gap =
      preview('[data-folio-point="1"]')?.style.left === '20%' &&
      !preview('[data-folio-point="2"]') &&
      /^M0\.000 .+ L120\.000 .+ M600\.000 /.test(geometry)
    await edit(0, 0)
    const tied = /甲岛.*乙岛.*并列最高/.test(preview('.max').textContent)
    for (const index of [0, 1, 3]) await edit(index, '')
    const missing = preview('.max').textContent === '暂无读数'
    await edit(1, '1+1')
    const invalid =
      field(1).getAttribute('aria-invalid') === 'true' && action('save').disabled && action('html').disabled
    await edit(1, 0)
    await choose('0')
    return verdict(
      {
        多图明确选择且预览不先覆盖草稿: explicit && staged,
        单行开头或末尾的制表符分别保留空标签和缺值: guarded && cleared,
        乱序粘贴按指标单位和标签对齐并保留零与小数: reordered,
        冲突明确列出且无法静默套用: conflicts && canceled,
        跳过冲突保留本期可显式处理缺失和新增: policy,
        第二张图数据独立更改后仍能切回: unchanged && complete && rows() === '8|5||2',
        输入无效算式时禁止落盘和导出: invalid && !action('save').disabled,
        乱码文件无法应用且可重选有效文件: unreadable,
        实际文件输入解析带引号和BOM的CSV: loaded,
        并列最高和全缺失均更新结论: tied && missing,
        折线沿用非等距坐标且空值保留断点: gap,
        原图不变: bars(source()) === '13 封|0 封|6 封',
      },
      { reasons, geometry, rows: rows() },
    )
  }

  async function guard() {
    const files = captureFiles()
    const card =
      '<div id="vcp-root"><h2>旧报第 68 期</h2>' +
      '<div data-folio-bars="封" data-folio-metric="投递量" data-folio-aggregate="sum">' +
      '<span data-value="68">月牙岛</span><span data-value="52">珊瑚岛</span></div>' +
      '<details><summary>回信</summary><p>月牙岛最多，68 封。</p></details>' +
      '<b data-folio-bind="globalThis.modified=1">旧判断</b>' +
      '<form><input value="模板以外的表单值"><button onclick="input(&apos;不要发送&apos;)">回复</button></form>' +
      '<a href="https://example.invalid/">链接</a></div>'
    const { render } = await mount(card)
    const live = source()
    live.querySelector('input').value = '只在消息里'
    live.querySelector('details').open = true
    await begin()
    await edit(1, 90)
    const protectedCopies = [original('#vcp-root'), preview('#vcp-root')].every(
      root =>
        !root.querySelector('iframe,script,[onclick],a[href],[data-folio-reply]') &&
        root.querySelector('input')?.disabled &&
        !root.querySelector('input').value &&
        root.querySelector('button')?.disabled,
    )
    const unchanged =
      preview('h2').textContent === '旧报第 68 期' &&
      preview('details p').textContent.includes('68 封') &&
      !window.modified
    if (!action('save').disabled) action('save').click()
    await __wait(90)
    const rejected = !!editor() && !action('continue') && records() === '[]'
    if (!find('.fr-review textarea')?.offsetHeight) action('review').click()
    await until(() => find('.fr-review textarea')?.offsetHeight)
    const texts = all('.fr-review textarea')
    const old = texts.find(x => x.value.includes('月牙岛最多'))
    const reviewed = texts.some(x => x.value === '旧判断') && texts.some(x => x.value.includes('68 期'))
    await input(old, '珊瑚岛更多。<b>90</b>')
    const plain = preview('details p').textContent === '珊瑚岛更多。<b>90</b>' && !preview('details p b')
    const confirm = async () => {
      if (!action('confirm-text')?.offsetHeight) action('review').click()
      await until(() => action('confirm-text')?.offsetHeight)
      action('confirm-text').click()
      await until(() => action('save') && !action('save').disabled)
    }
    await confirm()
    // A check of the old sentence must never authorize a different reading.
    await edit(0, 120)
    if (!action('save').disabled) action('save').click()
    await __wait(90)
    const recheck = !!editor() && !action('continue') && records() === '[]'
    await edit(0, 68)
    await confirm()
    const tries = rejectWrite('editions')
    try {
      action('save').click()
      await until(() => tries() > 0 && action('save') && !action('save').disabled)
    } finally {
      __vault.before = null
    }
    const retained =
      records() === '[]' &&
      rows() === '68|90' &&
      preview('details p').textContent.includes('珊瑚岛更多') &&
      /失败|存储|无法|空间/.test(editor().innerText)
    action('html').click()
    await until(() => files.length === 1)
    const exported = new DOMParser().parseFromString(await files[0].blob.text(), 'text/html')
    const recovery =
      bars(exported) === '68 封|90 封' &&
      !exported.querySelector('script,[onclick],[data-folio-reply]') &&
      exported.querySelector('details p')?.textContent === '珊瑚岛更多。<b>90</b>'
    await save()
    await close()
    const safe = !/只在消息里|模板以外的表单值|不要发送/.test(records())
    const preserved =
      source() === live &&
      live.querySelector('details').open &&
      live.querySelector('input').value === '只在消息里' &&
      live.querySelector('details p').textContent === '月牙岛最多，68 封。'
    const events = []
    window.addEventListener('message', e => {
      if (e.data?.fixture === 'reuse-script') events.push(e.data.fixture)
    })
    const scripted =
      '<div id="vcp-root"><div data-folio-bars="封" data-folio-metric="投递量"><span data-value="24">南岛</span></div>' +
      '<script>parent.postMessage({fixture:"reuse-script"},"*")</script></div>'
    render(scope, snapshot(scripted, 'scripted'))
    await until(() => find('.vcp-run button'))
    find('.vcp-run button').click()
    await until(() => events.length === 1 && menu())
    const frame = find('#mount iframe')
    await begin()
    await edit(0, 50)
    await __wait(150)
    const once =
      events.length === 1 &&
      frame.isConnected &&
      !find('iframe', editor()) &&
      !preview('script') &&
      bars(preview('#vcp-root')) === '50 封'
    await close()
    return verdict(
      {
        原卡和预览副本移除动作与表单值: protectedCopies,
        不求值或替换正文数字且未核对不能保存: unchanged && rejected && reviewed,
        已核对文案再次改数后需重新核对: recheck,
        手改回信只进入文字节点: plain,
        配额不足仍保留草稿且允许导出: retained && recovery,
        重试成功仍不复制快捷回复和表单内容: safe,
        原卡表单回信与展开状态不受编辑影响: preserved,
        单卡脚本授权不会转移或再次执行: once,
      },
      { tries, events },
    )
  }

  async function lifecycle() {
    const files = captureFiles()
    const html =
      '<div id="vcp-root" data-folio-issue="12"><h2 data-folio-static>同名周报</h2>' +
      '<b data-folio-bind="sum">15</b><div data-folio-bars="件" data-folio-metric="交付量" data-folio-aggregate="sum">' +
      '<span data-value="6">东</span><span data-value="9">西</span></div></div>'
    const { render, switchLibrary, identity, holdAccess } = await mount(html, 'running')
    const pending = !menu()
    const first = snapshot(html)
    const other = snapshot(html, 'twin')
    render(scope, first)
    await begin()
    await edit(0, 16)
    await close()
    const cancelled = records() === '[]' && bars(source()) === '6 件|9 件'
    await begin()
    await edit(0, 16)
    __scrollTo(0)
    await until(() => !source())
    const recycled = rows() === '16|9' && preview('b').textContent === '25'
    await save()
    await close()
    await directory()
    await until(() => item(13))
    const originalRecord = records()
    find('[data-dir=next]', item(12)).click()
    await until(() => rows() === '6|9')
    await edit(1, 0)
    await save()
    action('html').click()
    await until(() => files.length === 1)
    const branchName = /第 13 期.*分支 1/.test(files[0].filename)
    await close()
    await directory()
    await until(() => find('.fd-item[data-branch]'))
    const branched =
      all('.fd-item[data-issue="13"]').length === 2 && !!find('.fd-item[data-issue="13"][data-branch]')
    const branch = find('.fd-item[data-branch]')
    find('[data-dir=delete]', branch).click()
    await until(() => find('[data-dir=confirm-delete]'))
    find('[data-dir=confirm-delete]').click()
    await until(() => !find('.fd-item[data-branch]'))
    const isolated = records() === originalRecord && item(13).textContent.includes('16')
    // Same source, timestamp and title, but a different host message ID.
    render(scope, other)
    await __wait(60)
    await directory()
    await until(() => item(13))
    find('[data-dir=source]', item(13)).click()
    await until(() => /未加载|已变更/.test(find('.fd-status')?.textContent || ''))
    const missing = find('.fd-status').textContent
    const noGuess = /未加载|已变更/.test(missing) && !find('[data-folio-origin]') && !source()
    find('[data-dir=view]', item(13)).click()
    await until(() => preview('b')?.textContent === '25')
    const snapshotVisible = bars(preview('#vcp-root')) === '16 件|9 件'
    await close()
    await closeDirectory()
    __scrollTo(2900)
    render(scope, first)
    await until(menu)
    await begin()
    await edit(0, 24)
    render('new-session', first)
    await until(() => !editor())
    await directory()
    await until(() => find('.fd-item'))
    await __wait(80)
    const switched = !find('.fd-item[data-saved]') && records() === originalRecord
    await closeDirectory()
    render(scope, first)
    await until(menu)
    await directory()
    await until(() => item(13))
    find('[data-dir=next]', item(13)).click()
    await until(() => rows() === '16|9')
    await edit(1, 44)
    const pendingSave = holdAccess()
    action('save').click()
    await until(pendingSave.captured)
    switchLibrary('library-b')
    await until(() => !editor())
    pendingSave.release()
    await directory()
    await until(() => find('.fd-item'))
    await __wait(80)
    const otherLibrary =
      !find('.fd-item[data-saved]') && records() === originalRecord && records('library-b') === '[]'
    await closeDirectory()
    switchLibrary('library-a')
    await directory()
    await until(() => item(13))
    const restored = records() === originalRecord
    // Hold a host delete to verify that pending RPCs never announce success early.
    function holdDelete() {
      const pending = Promise.withResolvers()
      let captured = false
      __vault.before = ({ request }) => {
        if (request.changes?.some(c => c.op === 'delete' && c.namespace === 'editions')) {
          captured = true
          return pending.promise
        }
      }
      return { captured: () => captured, release: pending.resolve }
    }
    find('[data-dir=next]', item(13)).click()
    await until(() => rows() === '16|9')
    await save()
    await close()
    await directory()
    await until(() => item(13) && item(14))
    const deleteGate = holdDelete()
    find('[data-dir=delete]', item(13)).click()
    await until(() => find('[data-dir=confirm-delete]'))
    find('[data-dir=confirm-delete]').click()
    await until(deleteGate.captured)
    await __wait(60)
    const announceKept =
      !!item(13) && !!find('[data-dir=confirm-delete]')?.disabled && __vault.entries('editions').length === 2
    deleteGate.release()
    __vault.before = null
    await until(() => !item(13) && item(14))
    find('[data-dir=previous]', item(14)).click()
    await until(() => find('.fd-status')?.textContent.includes('上期已删除'))
    await __wait(120)
    const previousStatusKept = !!find('.fd-status')?.textContent.includes('上期已删除')
    const switchGate = holdDelete()
    find('[data-dir=delete]', item(14)).click()
    await until(() => find('[data-dir=confirm-delete]'))
    find('[data-dir=confirm-delete]').click()
    await until(switchGate.captured)
    render('other-session', first)
    await until(() => !item(14))
    switchGate.release()
    __vault.before = null
    await __wait(120)
    const switchIsolated = !find('.fd-status')?.textContent.includes('已删除本期')
    await closeDirectory()
    const previousMenu = menu()
    render(scope, first)
    await until(() => menu() && menu() !== previousMenu)
    identity.blocked = true
    menu().click()
    await until(() => action('next'))
    action('next').click()
    await until(() => find('.vcp-compare-hint')?.textContent.includes('不支持'))
    const blocked = !editor() && !field(0)
    find('.vcp-compare-hint button:last-child').click()
    return verdict(
      {
        未完成消息无法复用: pending,
        放弃不落盘且不改原卡: cancelled,
        离屏原卡回收不丢失独立草稿: recycled,
        从历史原卡创建同号分支: branched,
        分支导出文件名包含期号和分支号: branchName,
        删除分支后原快照逐字节不变: isolated,
        来源卸载时不跳到同名同内容的消息: noGuess,
        无原文也可独立查看快照: snapshotVisible,
        切换会话清理草稿和系列: switched,
        实例更替时隔离已存数据并取消未完成的保存: otherLibrary && restored,
        删除期间等待回执完成且不覆盖上期已删除提示: announceKept && previousStatusKept,
        删除未完成时切换会话不泄漏旧删除提示: switchIsolated,
        宿主明确禁用时不进入编辑器: blocked,
      },
      { missing, rows: rows(), announceKept, previousStatusKept, switchIsolated },
    )
  }

  async function access() {
    const html = await sample()
    const { switchLibrary, accountChanged, render, holdAccess, identity } = await mount(html)
    await begin()
    await save()
    action('continue').click()
    await until(() => field(0) && action('save'))
    await save()
    await close()
    const before = records()
    // Recreate the cold-cache state of a fresh page without clearing storage.
    accountChanged()
    switchLibrary(identity.libraryId)
    render(scope)
    await until(() => !menu())
    const count = () => find('[data-action=directory] small')?.textContent
    const first = holdAccess()
    find('#dsh-folio-toggle').click()
    await until(first.captured)
    const pending = count() === '读取中…'
    first.release()
    await until(() => count() === '2 张')
    const retry = () => find('[data-dir=retry]')
    const warning = () => find('.fd-access')?.textContent
    let failed
    __vault.put(__vault.entries('editions')[0])
    __vault.before = ({ request }) => {
      if (request.op === 'list' && request.namespace === 'editions') throw Error('DSH 存储不可用')
    }
    try {
      find('[data-action=directory]').click()
      await until(() => retry() && warning().includes('存储'))
      failed = !item(13) && !find('.vcp-directory').innerText.includes('本会话暂无卡片')
    } finally {
      __vault.before = null
    }
    const next = holdAccess()
    retry().click()
    await until(() => next.captured() && retry()?.disabled)
    next.release()
    await until(() => !retry() && item(13) && item(14))
    const restored = all('.fd-item').length === 2 && before === records()
    // A failed background refresh should leave the transcript cards usable.
    render(scope, snapshot(html))
    await until(() => item(12))
    identity.offline = true
    window.dispatchEvent(new Event('focus'))
    await until(() => retry() && warning().includes('DSH'))
    const offline =
      !item(13) && all('.fd-item').length === 1 && !!find('[data-dir=export]') && !!find('[data-dir=next]')
    identity.offline = false
    const delayed = holdAccess()
    retry().click()
    await until(delayed.captured)
    switchLibrary('library-b')
    await until(() => !find('.vcp-directory'))
    delayed.release()
    find('#dsh-folio-toggle').click()
    await until(() => count() === '1 张')
    find('[data-action=directory]').click()
    await until(() => find('[data-dir=next]'))
    const isolated = !item(13) && !retry() && before === records()
    return verdict({
      切换账户后重新读取同一实例的两期快照:
        pending &&
        restored &&
        __vault.calls.every(c => !('owner' in c || 'account' in c || 'expectedOwner' in c)),
      读取服务端期次失败不会误报为空会话: failed,
      重试中防止重复提交且恢复后立即回看: restored,
      无法确认实例时明确说明且保留原文入口: offline,
      切换实例后迟到的重试不能恢复旧期次: isolated,
    })
  }

  async function hosts() {
    const html = await sample()
    const { draw, toolbar } = await mount(html)
    const { comp, desc } = registrations.get('conversation.input.left')
    function extraToolbar() {
      const root = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
      root.render(React.createElement(comp, desc.inject(scope)))
      return root
    }
    await begin()
    await edit(0, 82)
    const draft = editor()
    const duplicate = extraToolbar()
    await until(() => all('.vcp-open').length === 2)
    const stable = editor() === draft && rows() === '82|52|36'
    duplicate.unmount()
    await until(() => all('.vcp-open').length === 1)
    const retained = editor() === draft && rows() === '82|52|36'
    await save()
    await close()
    const saved = records()
    await directory()
    await until(() => item(13))
    find('[data-dir=view]', item(13)).click()
    await until(() => action('continue') && summary() === '170')
    await close()
    await closeDirectory()
    await begin()
    await edit(0, 83)
    draw(scope)
    await until(() => !menu())
    const detached = !!editor() && rows() === '83|52|36'
    await close()
    // A standalone Reader may have no composer at all. Its fallback editor
    // must release the one shared request when the source itself disappears.
    toolbar.unmount()
    draw(scope, snapshot(html, 'standalone'))
    await begin()
    await edit(0, 84)
    const standalone = editor()
    const late = extraToolbar()
    await until(() => find('#dsh-folio-toggle'))
    const stayed = editor() === standalone && rows() === '84|52|36'
    late.unmount()
    draw(scope)
    await until(() => !editor() && !menu())
    draw(scope, snapshot(html, 'replacement'))
    await begin()
    const reopened = rows() === '68|52|36' && records() === saved
    await close()
    return verdict({
      重叠工具栏不重新挂载编辑器或重置读数: stable && retained,
      卸载第二个工具栏后仍能从目录回看且原文卸载不丢草稿: detached,
      独立卡片编辑时新增工具栏不夺取草稿: stayed,
      独立宿主卸载后下张卡能正常复用: reopened,
    })
  }

  async function mobile() {
    const files = captureFiles()
    const { render } = await mount(await sample())
    const raw = window.localStorage
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('private', 'SecurityError')
      },
    })
    await begin()
    const panel = editor()
    const fields = find('.fr-fields')
    const box = panel.getBoundingClientRect()
    const previewBox = find('.fr-preview').getBoundingClientRect()
    const stacked = fields.getBoundingClientRect().top >= previewBox.bottom - 1
    const fit =
      innerWidth === 375 &&
      box.width <= innerWidth &&
      box.x >= 0 &&
      panel.scrollWidth <= panel.clientWidth + 1 &&
      fields.scrollWidth <= fields.clientWidth + 1 &&
      preview('#vcp-root').scrollWidth <= previewBox.width + 1
    const enter = shiftKey =>
      document.activeElement.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', shiftKey, bubbles: true, cancelable: true }),
      )
    field(1).focus()
    enter(false)
    const advanced = document.activeElement === field(2)
    enter(true)
    const returned = document.activeElement === field(1)
    enter(false)
    const keyboard =
      advanced && returned && document.activeElement === field(2) && field(2).ariaLabel === '薄荷岛 本期'
    await edit(2, 80)
    const dark = matchMedia('(prefers-color-scheme: dark)').matches
    const mobilePreview = summary() === '200' && letter().includes('薄荷岛') && preview('svg.sky')
    const tries = rejectWrite('editions')
    try {
      action('save').click()
      await until(() => tries() && !action('save').disabled && /存储|空间|失败/.test(panel.innerText))
    } finally {
      __vault.before = null
    }
    const denied = !action('continue') && records() === '[]' && rows() === '68|52|80'
    action('html').click()
    await until(() => files.length === 1)
    const exported = (await files[0].blob.text()).includes('薄荷岛最多')
    document.activeElement.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
    )
    await until(() => !editor())
    const focus = document.activeElement === menu()
    await begin()
    await save()
    const serverOnly =
      JSON.parse(records()).length === 1 && !Object.keys(raw).some(k => k.includes('.editions.'))
    await close()
    Object.defineProperty(window, 'localStorage', { configurable: true, value: raw })
    await begin()
    const fresh = rows() === '68|52|36'
    render('other', snapshot(await sample()))
    await until(() => !editor())
    return verdict(
      {
        窄屏深色面板无水平溢出: fit && dark,
        窄屏编辑区位于预览下方: stacked,
        输入按键与字段标签对应: keyboard && !!mobilePreview,
        服务端拒绝写入时仍可预览导出: denied && exported,
        禁用浏览器本地存储仍可保存期次到实例: serverOnly,
        Escape还原焦点且重开没有残留草稿: focus && fresh,
      },
      { width: innerWidth, panel: box.toJSON(), preview: previewBox.toJSON(), fit, dark, focus },
    )
  }
  async function audience() {
    const html = await sample()
    const { identity, render, methods, holdAccess } = await mount(html, 'settled', 'aurabot-private')
    const setPreset = value => {
      identity.preset = value
      render(scope, snapshot(html))
    }
    identity.offline = true
    await directory()
    await until(() => find('.fd-item'))
    const initial =
      !menu() && !find('[data-dir=next],[data-dir=quote],[data-dir=retry]') && !methods.includes('reuse-access')
    await closeDirectory()
    setPreset('standard')
    await begin()
    const local = action('save').disabled && !action('html').disabled
    await close()
    identity.offline = false
    await begin()
    await save()
    await close()
    const baseline = records()
    await begin()
    await edit(0, 81)
    const pending = holdAccess()
    action('save').click()
    await until(pending.captured)
    setPreset('AuraBot-subagent')
    await until(() => !editor() && !menu())
    pending.release()
    await directory()
    await until(() => find('.fd-item'))
    const protectedSeries = !find('.fd-item[data-saved]') && !find('[data-dir=next]') && baseline === records()
    await closeDirectory()
    setPreset('standard')
    await until(menu)
    await directory()
    await until(() => item(13))
    const restored = !!find('[data-dir=next]', item(13)) && baseline === records()
    await closeDirectory()
    return verdict({
      断连时已识别的Bot也不显示复用或引用入口: initial,
      普通会话断连仍可静态预览与导出: local,
      切到Bot清理工作台且在途保存不会写入: protectedSeries,
      返回原会话只展示原有期次: restored,
    })
  }
  async function retry() {
    const { holdAccess } = await mount(await sample())
    await directory()
    await until(() => find('[data-dir=next]'))
    await fetch('/__fail-reuse-once')
    find('[data-dir=next]').click()
    const retryButton = () => find('dialog.vcp-reuse-notice[open] button:first-of-type')
    await until(() => retryButton()?.textContent === '重试')
    const rect = retryButton().getBoundingClientRect()
    const accessible =
      document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === retryButton()
    retryButton().click()
    await until(() => field(0))
    const loaded =
      rows() === '68|52|36' &&
      performance
        .getEntriesByType('resource')
        .some(r => r.name.includes('folio-reuse.js?') && r.name.includes('retry=1'))
    await close()
    await directory()
    await until(() => find('[data-dir=next]'))
    const pending = holdAccess()
    find('[data-dir=next]').click()
    await until(pending.captured)
    find('dialog.vcp-reuse-notice[open] button:last-child').click()
    await until(() => !find('.vcp-reuse-notice'))
    pending.release()
    await __wait(80)
    const closed = !editor() && !find('.vcp-reuse-notice') && records() === '[]'
    return verdict({
      资源加载失败时可在弹出的目录上方点击重试: accessible,
      重试绕过失败缓存并读取正确数据: loaded,
      关闭等待窗口后不重开编辑器: closed,
    })
  }
  async function legacy() {
    const files = captureFiles()
    const html =
      '<div id="vcp-root" data-folio-issue="12">' +
      '<style>.hero::before{content:"★"} @media(min-width:1px){.hero::after{content:"总计 68 封"}}</style>' +
      '<h2 class="hero" data-folio-static>明信片</h2>' +
      '<time datetime="2026-01-01">1 月 1 日</time>' +
      '<input placeholder="预计 68 封" value="临时表单">' +
      '<select><option>上次共 68 封</option></select>' +
      '<div data-folio-bars="封" data-folio-metric="数量" data-folio-aggregate="sum">' +
      '<span data-value="68">月牙岛 68 封</span><span data-value="8">编号 18 封</span></div>' +
      '<output data-folio-bind="value" data-folio-item="月牙岛 68 封">68</output></div>'
    await mount(html)
    await begin()
    await edit(0, 72)
    const guarded = action('save').disabled && preview('output').textContent === '72'
    const caption = el => getComputedStyle(el, '::after').content
    const captions =
      caption(source().querySelector('.hero')).includes('总计 68 封') &&
      !caption(preview('.hero')).includes('68') &&
      getComputedStyle(preview('.hero'), '::before').content.includes('★') &&
      editor().textContent.includes('样式生成的文字')
    action('review').click()
    await until(() => find('.fr-review textarea')?.offsetHeight)
    const slot = name => all('.fr-review textarea').find(x => x.value === name)
    const checked =
      !!slot('上次共 68 封') && !!slot('预计 68 封') && !!slot('月牙岛 68 封') && !slot('编号 18 封')
    await input(slot('月牙岛 68 封'), '月牙岛')
    await input(slot('1 月 1 日'), '1 月 8 日')
    await input(slot('上次共 68 封'), '本次共 72 封')
    await input(slot('预计 68 封'), '预计 72 封')
    const linked =
      !preview('time').hasAttribute('datetime') &&
      preview('output').dataset.folioItem === '月牙岛' &&
      preview('output').textContent === '72' &&
      preview('input').placeholder === '预计 72 封' &&
      preview('option').textContent === '本次共 72 封' &&
      field(0).closest('.fr-field').textContent.includes('新增') &&
      source().querySelector('time').getAttribute('datetime') === '2026-01-01'
    await save()
    action('html').click()
    await until(() => files.length === 1)
    const doc = new DOMParser().parseFromString(await files[0].blob.text(), 'text/html')
    const fresh =
      doc.querySelector('output').textContent === '72' &&
      !doc.querySelector('#vcp-root').outerHTML.includes('68 封')
    return verdict(
      {
        上期读数出现在项名时先核对再另存: guarded && checked,
        表单提示选项日期和行绑定随确认更新: linked,
        不复制样式生成的旧结论且保留装饰: captions,
        导出本期不残留上期读数: fresh,
      },
      { checked, guarded, linked, captions, fresh },
    )
  }
  async function fields() {
    const html =
      '<div id="vcp-root"><small data-folio-bind="issue">第 89 期</small>' +
      '<time data-folio-bind="issue">旧期号</time><p data-folio-static data-folio-bind="notValid" title="提示 21" aria-label="读数 21">旧结论</p>' +
      '<div data-folio-bars="件" data-folio-metric="数量"><span data-value="1">甲</span><span data-value="20">甲</span></div></div>'
    const { render } = await mount(html)
    await begin()
    const ambiguous =
      action('save').disabled &&
      all('.fr-fields .fr-field:not(.fr-labels)').every(
        r => r.textContent.includes('无法配对') && !r.querySelector('small'),
      )
    await input(find('[aria-label="上期期号"]'), '12')
    await input(find('[data-label="1"]'), '乙')
    action('review').click()
    await until(() => find('.fr-review textarea')?.offsetHeight)
    const review = all('.fr-review textarea')
      .map(x => x.value)
      .join('|')
    const issue = preview('small').textContent === '第 13 期' && review === '旧期号|旧结论|提示 21|读数 21'
    const attributes = all('.fr-review textarea').slice(-2)
    await input(attributes[0], '新提示')
    await input(attributes[1], '本期 " onclick="doNotRun()')
    const spoken =
      preview('p').title === '新提示' &&
      preview('p').getAttribute('aria-label') === '本期 " onclick="doNotRun()' &&
      !preview('p').hasAttribute('onclick')
    action('confirm-text').click()
    await until(() => !action('save').disabled)
    await save()
    const written = preview('small').textContent === '第 13 期' && !preview('time[data-folio-bind]')
    await close()
    const files = captureFiles()
    const plain =
      '<div id="vcp-root"><h2>静态版式</h2><details open><summary>旧摘要</summary><p>原文 88</p></details></div>'
    render(scope, snapshot(plain, 'static'))
    await until(() => source()?.querySelector('h2')?.textContent === '静态版式' && menu())
    menu().click()
    await until(() => action('next'))
    action('next').click()
    await until(() => preview('h2'))
    const fallback = !action('save') && !action('html').disabled && action('diff').disabled && !!action('quote')
    action('html').click()
    await until(() => files.length === 1)
    const sourceHTML = await files[0].blob.text()
    const exported = sourceHTML.includes('原文 88') && !sourceHTML.includes('data-folio-issue')
    return verdict(
      {
        重名不取错上期读数或展示虚假增减: ambiguous,
        期号自动绑定且无法识别的结构显式核对: issue && written,
        辅助读数和悬停文字需核对且手改只作用于原属性: spoken,
        无图静态原文可引用与导出但不伪造新期号: fallback && exported,
      },
      { review, ambiguous, written, issue, fallback, exported },
    )
  }
  window.__reuseFixture = {
    find,
    all,
    editor,
    action,
    item,
    menu,
    field,
    preview,
    bars,
    source,
    scope,
    snapshot,
    sample,
    mount,
    begin,
    directory,
    closeDirectory,
    close,
    input,
    edit,
    save,
    records,
    storeFor,
    frameReads,
    rejectWrite,
  }
  Object.assign(additionalScenarios, {
    REUSE: continuous,
    REUSEIMPORT: imports,
    REUSEGUARD: guard,
    REUSELIFE: lifecycle,
    REUSEACCESS: access,
    REUSEHOST: hosts,
    REUSEMOBILE: mobile,
    REUSEBOT: audience,
    REUSERETRY: retry,
    REUSEFIELDS: fields,
    REUSELEGACY: legacy,
  })
}
