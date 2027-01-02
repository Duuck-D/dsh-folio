/* global __vault, __H, __boot, __wait, __scrollTo, React, ReactDOM, fakeCtx, registrations, until, verdict, captureFiles, additionalScenarios, folio */
{
  const find = (selector, root = document) => root?.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const dialog = () => find('dialog.vcp-reuse[open]')
  const t = id => find('[data-template="' + id + '"]')
  const q = id => find('[data-quote="' + id + '"]')
  const surface = id => t(id)?.shadowRoot?.querySelector('#vcp-root')
  const stored = kind => __vault.entries(kind).map(({ value }) => value)
  const templates = () => stored('templates')
  const action = name => find('[data-reuse="' + name + '"]')
  const sample = async () => (await fetch('/plugin/examples/whale-post-bound.html')).text()
  async function input(control, value) {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value').set.call(control, value)
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    await __wait(20)
  }
  async function mount(html) {
    const identity = { libraryId: 'library-a', blocked: false }
    const events = new Map()
    fakeCtx.on = (event, listener) => {
      events.set(event, listener)
      return () => events.delete(event)
    }
    const switchLibrary = libraryId => {
      identity.libraryId = libraryId
      events.get('connection/reset')()
    }
    const draft = {
      draft: '请保留现有输入 🐳',
      draftRev: 5,
      phase: 'plain',
      occurrences: [],
      attachmentIds: ['file1', 'file2'],
    }
    const log = { inserted: 0, refused: 0, sent: 0, persisted: 0, calls: [] }
    const gate = { hold: false, span: {}, refuse: false }
    fakeCtx.connection = {
      rpc: {
        async call(route, method, payload, signal) {
          log.calls.push({ route, method, payload })
          if (method.startsWith('vault-')) {
            if (gate.offline) throw Error('暂时断网')
            return __vault.rpc(method, payload, identity, signal)
          }
          if (method === 'reuse-access') {
            if (gate.offline) throw Error('暂时断网')
            if (gate.hold)
              await new Promise(resolve => {
                gate.release = resolve
              })
            return { ok: true, value: { ...identity } }
          }
          if (method === 'list-styles' || method === 'personal-themes')
            return { ok: true, value: { styles: [] } }
          return { ok: true, value: { render: true, aesthetic: false, swatches: [] } }
        },
      },
    }
    const actions = {
      captureInsertion() {
        return { start: draft.draft.length, end: draft.draft.length, draftRev: draft.draftRev, ...gate.span }
      },
      insertText(text, span) {
        if (gate.refuse) {
          log.refused++
          return false
        }
        if (span.draftRev !== draft.draftRev) return false
        if (span.start !== span.end || span.end !== draft.draft.length) throw Error('不安全的输入范围')
        log.inserted++
        // DSH's insertAsyncText strips reserved reference placeholders.
        draft.draft += text.replace(/[\uE100-\uE11D\uFFFC]/gu, '')
        draft.draftRev++
        return true
      },
      persistDraft() {
        log.persisted++
      },
      submit() {
        log.sent++
      },
      setDraft() {
        throw Error('不应覆写整份草稿')
      },
    }
    await __boot()
    await until(() => __H.captured)
    const toolbar = ReactDOM.createRoot(document.body.appendChild(document.createElement('div')))
    const root = ReactDOM.createRoot(find('#mount'))
    const { comp, desc } = registrations.get('conversation.input.left')
    const render = async (sessionId = 'materials-a', withInput = true, preset = 'standard') => {
      toolbar.render(
        React.createElement(comp, {
          ...desc.inject(sessionId),
          sessionId,
          inputActions: withInput ? actions : undefined,
          useInput: select => select(draft),
          useSessions: select =>
            select({ byId: { [sessionId]: { projectionValues: { agentPreset: preset } } } }),
        }),
      )
      root.render(
        React.createElement(__H.captured, {
          key: sessionId,
          sessionId,
          node: {
            id: 'private-node-99',
            data: { status: 'settled', blocks: [{ kind: 'text', text: html }] },
          },
        }),
      )
      await __wait(45)
      await until(() => find('#dsh-folio-toggle') && find('#mount [data-action=reuse]:enabled'))
    }
    __scrollTo(2900)
    await render()
    return { draft, identity, gate, log, render, switchLibrary }
  }
  async function open(mode) {
    find('#mount [data-action=reuse]').click()
    await until(() => find('[data-reuse="' + mode + '"]'))
    find('[data-reuse="' + mode + '"]').click()
    await until(() => dialog() && (mode === 'template' ? t('name') : q('preview')))
  }
  async function close() {
    find('[data-reuse=close]').click()
    await until(() => !dialog())
  }
  async function shelf() {
    find('#dsh-folio-toggle').click()
    await until(() => find('.vcp-browse'))
    find('.vcp-browse').click()
    await until(() => find('.aes-templates'))
    find('.aes-templates').click()
    await until(() => find('.fm-library'))
  }
  async function save(name, category) {
    await input(t('name'), name)
    await input(t('category'), category)
    t('save').click()
    await until(() => t('done'))
    t('done').click()
    await until(() => !t('done'))
  }

  async function useTemplate(gate) {
    gate.offline = true
    t('apply').click()
    await until(() => find('.fm-library [role=alert]')?.innerText.includes('重试'))
    const retry = !!surface('preview') && t('item').innerText.includes('海岛周报') && !find('input[data-row]')
    gate.offline = false
    t('apply').click()
    await until(() => find('input[data-row]'))
    const applied = all('input[data-row]').every(el => !el.value)
    const live = () => find('.fr-preview')?.shadowRoot?.querySelector('#vcp-root')
    const reading = key => find('[data-folio-bind="' + key + '"]', live())?.textContent
    await input(find('input[aria-label=指标]'), '送达量')
    await input(find('input[aria-label=单位]'), '件')
    await input(find('input[data-label="0"]'), '银沙湾')
    await input(find('input[data-row="0"]'), '71.5')
    await input(find('input[data-row="1"]'), '12')
    const cover = [
      find('[data-folio-bind="sum"]', live()).parentElement.textContent.trim(),
      reading('highlights'),
      reading('change'),
    ]
    const chart = all('[data-folio-value]', live())
      .map(el => el.textContent)
      .join('|')
    const updated =
      cover[0] === '83.5件' &&
      cover[1].includes('银沙湾最多，71.5 件') &&
      cover[2] === '暂无可比读数' &&
      chart === '71.5 件|12 件|—'
    const title = '本周港口'
    await input(find('.fr-review textarea'), title)
    action('quote').click()
    await until(() => q('preview'))
    const initial = q('preview').value
    q('text').click()
    await until(() => q('preview').value.includes(title))
    const quoted =
      !initial.includes(title) &&
      initial.includes('银沙湾') &&
      initial.includes('送达量（件）') &&
      initial.includes('71.5') &&
      q('preview').value.includes('银沙湾最多，71.5 件')
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    await until(() => !q('preview') && action('template'))
    action('template').click()
    await until(() => t('name'))
    const blank = !/送达量|银沙湾|本周港口|71\.5|83\.5/.test(find('.fm-inspect pre').textContent)
    action('back').click()
    await until(() => !t('name'))
    const restored = reading('sum') === '83.5' && find('.fr-review textarea').value === title
    action('confirm-text').click()
    await until(() => !action('save').disabled)
    action('save').click()
    await until(() => action('continue'))
    const [before] = stored('editions')
    const saved =
      before.issue === 1 &&
      !before.parent &&
      before.template === '海岛周报' &&
      before.source.includes(title) &&
      before.summary.includes('83.5') &&
      !/月牙岛|小鲸邮局|data-previous/.test(before.source)
    action('continue').click()
    await until(() => find('input[data-row="0"]')?.value === '71.5')
    await input(find('input[data-row="0"]'), '75.5')
    action('review').click()
    await until(() => action('confirm-text')?.offsetHeight)
    action('confirm-text').click()
    await until(() => !action('save').disabled)
    action('save').click()
    await until(() => action('previous') && !action('previous').disabled)
    const series = stored('editions')
    action('previous').click()
    await until(() => all('.fc-origin').length === 2)
    const compared =
      series.length === 2 &&
      series.some(row => row.parent === before.id && row.issue === 2 && row.summary.includes('87.5')) &&
      !find('.fc-origin [data-compare-action^=source]')
    find('[data-compare-action=close]').click()
    await until(() => !find('dialog.vcp-comparison[open]'))
    await shelf()
    t('delete').click()
    await until(() => t('confirm'))
    t('confirm').click()
    await until(() => !t('item') && !templates().length)
    const retained = JSON.stringify(stored('editions')) === JSON.stringify(series)
    await close()
    return { retry, applied, updated, cover, chart, quoted, blank, restored, saved, compared, retained }
  }

  async function materials() {
    const { switchLibrary, render, log, gate } = await mount(await sample())
    const live = folio('#vcp-root', find('#mount'))
    live.querySelector('summary').click()
    const before = live.outerHTML
    await open('template')
    await until(() => surface('thumbnail')?.querySelector('summary'))
    const preview = surface('preview')
    const clean = el =>
      !/(?:月牙岛|珊瑚岛|薄荷岛|小鲸邮局|156|投递量|最忙)/.test(el.textContent) &&
      all('[data-folio-value]', el)
        .map(n => n.textContent)
        .join('|') === '—|—|—'
    const thumbWidth = surface('thumbnail').getBoundingClientRect().width
    const blank = clean(preview) && clean(surface('thumbnail')) && !templates().length && thumbWidth > 50
    const old = surface('thumbnail')
    const mini = t('thumbnail').closest('.fm-mini')
    mini.style.transform = 'translateX(-20000px)'
    await until(() => !surface('thumbnail'))
    mini.style.removeProperty('transform')
    await until(() => surface('thumbnail')?.querySelector('summary'))
    const recycled = !old.isConnected && preview.isConnected && clean(surface('thumbnail'))
    const illustration =
      t('artwork')?.checked &&
      all('svg path', preview).length >= 20 &&
      getComputedStyle(find('header', preview)).backgroundImage.includes('gradient')
    preview.querySelector('summary').click()
    const active = preview.querySelector('details').open
    t('names').click()
    await until(() => surface('preview').textContent.includes('月牙岛'))
    const named = all('[data-folio-value]', surface('preview')).every(n => n.textContent === '—')
    t('names').click()
    await until(() => clean(surface('preview')))
    await save('海岛周报', '周报')
    const first = templates()[0]
    const parsed = new DOMParser().parseFromString(first.source, 'text/html')
    const stripped =
      !/小鲸邮局|月牙岛|投递量|data-previous|data-folio-issue|private-node-99|materials-a|data-value="\d/.test(
        first.source,
      )
    const shape =
      all('[data-value=""]', parsed).length === 3 &&
      !!find('details [data-folio-bind="highlights"]', parsed) &&
      !!find('[data-folio-bind="sum"]', parsed)
    const original = live.outerHTML === before
    await render('materials-b')
    await shelf()
    await until(() => surface('thumbnail'))
    const crossSession =
      t('item')?.innerText.includes('海岛周报') && clean(surface('preview')) && clean(surface('thumbnail'))
    t('new').click()
    await until(() => find('[aria-label="选择模板原卡"]'))
    await input(find('[aria-label="选择模板原卡"]'), '0')
    await until(() => t('name'))
    await save('月报版式', '月报')
    await until(() => t('filter'))
    await input(t('filter'), '月报')
    const filtered = all('[data-template=item]').length === 1 && t('item').innerText.includes('月报版式')
    t('delete').click()
    await until(() => t('confirm'))
    find('.fm-actions button').click()
    await until(() => t('delete'))
    const kept = templates().length === 2
    t('delete').click()
    await until(() => t('confirm'))
    t('confirm').click()
    await until(() => templates().length === 1 && t('item').innerText.includes('海岛周报'))
    const unaffected = JSON.stringify(templates()[0]) === JSON.stringify(first)
    await close()
    switchLibrary('library-b')
    await shelf()
    const separated = !t('item') && !surface('preview') && !dialog().innerText.includes('海岛周报')
    await close()
    switchLibrary('library-a')
    await shelf()
    const result = await useTemplate(gate)
    const unrelated = log.calls.filter(c => c.method !== 'vault-commit')
    const submitted = log.calls
      .filter(c => c.method === 'vault-commit')
      .flatMap(c => c.payload.request.changes)
      .filter(c => c.namespace === 'templates' && c.op === 'put')
    return verdict(
      {
        保存前的预览和缩略图均不含旧读数或原文: blank,
        离屏回收缩略图并在返回时重建且不打断主预览: recycled,
        版式和静态插画及折叠区保留: illustration && active && shape,
        可明确选择保留指标和标签且不带旧值: named,
        存储去除正文会话与读数且不改原卡: stripped && original,
        在风格库跨会话预览并套用空白模板: crossSession && result.applied,
        套用前断网保留预览且恢复连接后可重试: result.retry,
        改写项目和单位后图表封面和回信同时更新: result.updated,
        引用草稿读取新字段和按需选入的正文: result.quoted && !log.inserted && !log.sent,
        从草稿提取模板不会带入新正文和读数且返回后编辑不丢失: result.blank && result.restored,
        套用模板生成的系列可对比且不会误导回原文: result.saved && result.compared,
        删除模板不影响由此生成的两期期次: result.retained,
        窗口切换到另一实例不沿用原模板: separated,
        可从当前会话选原卡且按分类筛选: filtered,
        删除确认和取消不会改动另一模板: kept && unaffected,
        模板只随明确的存储请求发送且不写入浏览器:
          submitted.length === 2 &&
          submitted[0].value.name === first.name &&
          !JSON.stringify(submitted).includes('月牙岛') &&
          !/海岛|月牙岛/.test(JSON.stringify([unrelated, localStorage])) &&
          !Object.keys(localStorage).some(k => k.includes('.templates.')),
      },
      { shape, illustration, original, ...result },
    )
  }

  async function staleTemplate() {
    const { gate } = await mount(await sample())
    await open('template')
    await save('海岛周报', '周报')
    await shelf()
    await until(() => t('item') && surface('preview'))
    const [first] = __vault.entries('templates')
    const replacement = { ...first, value: { ...first.value, name: '回导的另一份模板' } }
    const replaceDuring = async button => {
      gate.release = undefined
      gate.hold = true
      button.click()
      await until(() => gate.release)
      // A different device sends no browser event while the RPC is pending.
      __vault.put(replacement)
      gate.hold = false
      gate.release()
      await until(() => !button.isConnected || !button.disabled)
    }
    t('delete').click()
    await until(() => t('confirm'))
    await replaceDuring(t('confirm'))
    const intact = JSON.stringify(templates()) === JSON.stringify([replacement.value])
    const rejected = intact && !t('confirm') && !!find('.fm-library [role=alert]')
    await close()
    __vault.put(first)
    await shelf()
    await until(() => t('apply'))
    await replaceDuring(t('apply'))
    const reviewed = !!t('item')?.textContent.includes('回导的另一份模板') && !find('input[data-row]')
    await close()
    await shelf()
    await until(() => t('item'))
    t('delete').click()
    await until(() => t('confirm'))
    __vault.put(first)
    window.dispatchEvent(new Event('focus'))
    await until(() => t('item')?.textContent.includes('海岛周报'))
    const cancelled = !t('confirm') && !!t('delete')
    await close()
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=workspace]'))
    find('[data-action=workspace]').click()
    const fw = key => find('[data-workspace="' + key + '"]')
    await until(() => fw('templates') && find('[data-revision=text]'))
    fw('templates').click()
    await until(() => fw('template'))
    __vault.remove(first)
    fw('template').click()
    await until(() => dialog() || (find('.fw-alert') && !fw('template')))
    const guarded = !dialog() && !!find('.fw-alert') && !fw('template')
    return verdict(
      {
        确认删除期间同标识模板被替换时保留新记录: rejected,
        套用期间替换模板后回到最新预览: reviewed,
        模板变动撤销原来的删除确认: cancelled,
        工作室不套用已在其他窗口删除的模板: guarded,
      },
      { intact, rejected, reviewed, cancelled, guarded },
    )
  }

  async function textOnly() {
    const { log } = await mount(
      '<div id="vcp-root"><article style="background-color:#d1eeff;padding:18px">' +
        '<h2>原旅行计划</h2><p>原收件人</p><details><summary>原路线</summary><p>原文 18:30 出发</p></details>' +
        '</article></div>',
    )
    const original = folio('#vcp-root', find('#mount'))
    const before = original.outerHTML
    await open('template')
    await until(() => surface('preview')?.querySelector('article'))
    const preserved =
      !t('names') &&
      !surface('preview').textContent.includes('原旅行计划') &&
      getComputedStyle(find('article', surface('preview'))).paddingTop === '18px'
    await save('岛屿明信片', '游记')
    await shelf()
    t('apply').click()
    const fields = () => all('.fr-review textarea')
    const page = kind => find('.fr-' + kind)?.shadowRoot?.querySelector('article')
    await until(() => action('save') && fields().length)
    const empty =
      !find('input[data-row]') &&
      action('save').disabled &&
      fields()
        .map(el => el.value)
        .join('|') === '标题|正文|展开详情|正文'
    const first = ['海上日记', '港口风平浪静', '潮汐记录', '<img src=x> 只是正文']
    for (const [i, value] of first.entries()) await input(fields()[i], value)
    await until(() => !action('save').disabled)
    const changed = page('preview').textContent === first.join('') && !find('img', page('preview'))
    action('save').click()
    await until(() => action('continue'))
    const [prior] = stored('editions')
    action('continue').click()
    await until(() => action('review') && page('original'))
    action('review').click()
    await until(() => fields()[1]?.offsetHeight)
    const second = '明早离港'
    await input(fields()[1], second)
    action('original').click()
    await until(() => action('original').getAttribute('aria-pressed') === 'true')
    const independent =
      page('original').textContent === first.join('') && page('preview').textContent.includes(second)
    action('preview').click()
    action('confirm-text').click()
    await until(() => !action('save').disabled)
    action('save').click()
    await until(() => action('continue'))
    const series = stored('editions').sort((a, b) => a.issue - b.issue)
    await close()
    return verdict(
      {
        纯版式保留布局和折叠结构且不强制创建图表: preserved && empty,
        逐项填写占位正文后可保存且内容仅按文本插入: changed && prior.issue === 1,
        继续改正文时可回看上一期且前后两期独立:
          independent &&
          series.length === 2 &&
          JSON.stringify(series[0]) === JSON.stringify(prior) &&
          series[1].parent === prior.id &&
          series[1].source.includes(second) &&
          !series[1].source.includes(first[1]),
        不影响原卡也不写入对话: original.outerHTML === before && !log.inserted && !log.sent,
      },
      { preserved, empty, changed, independent, issues: series.map(v => v.issue) },
    )
  }

  async function materialBinding() {
    const card =
      '<div id="vcp-root"><div data-folio-trend="℃" data-folio-metric="气温" data-folio-key="weather">' +
      '<span data-value="18.04" data-x="1">清晨</span><span data-value="34.06" data-x="3">傍晚</span></div>' +
      '<b data-folio-bind="value" data-folio-for="weather" data-folio-item="傍晚">34.06</b>' +
      '<svg viewBox="0 0 140 80"><text x="70" y="13" text-anchor="middle" data-folio-bind="max">SecretMax</text>' +
      '<text y="28">SecretPrefix<tspan x="8" data-folio-bind="value" data-folio-item="傍晚">SecretValue</tspan></text>' +
      '<text y="42" data-folio-bind="issue">SecretIssue</text><text data-folio-bind="wrong">SecretInvalid</text>' +
      '<text data-folio-bind="value" data-folio-item="不存在">SecretBadRow</text><text>SecretNote</text></svg></div>'
    const { render, log } = await mount(card)
    await open('template')
    const source = () => find('.fm-inspect pre').textContent
    const anonymous =
      source().includes('data-folio-item="项目 2"') && !/Secret|傍晚|不存在|wrong|34\.06/.test(source())
    t('artwork').click()
    await until(() => !source().includes('<svg'))
    const plain =
      (source().match(/data-folio-item="项目 2"/g) || []).length === 2 &&
      source().includes('data-folio-bind="issue"') &&
      !/Secret|傍晚|不存在|wrong|34\.06/.test(source())
    t('artwork').click()
    await until(() => source().includes('<svg'))
    t('names').click()
    await until(() => find('.fm-inspect pre')?.textContent.includes('data-x="3"'))
    await save('每日气温', '趋势')
    const blank = templates()[0].source
    await render('materials-trend')
    await shelf()
    t('apply').click()
    const entry = i => find('input[data-row="' + i + '"]')
    const label = i => find('input[data-label="' + i + '"]')
    const bound = () => find('.fr-preview')?.shadowRoot?.querySelector('[data-folio-bind=value]')
    const svg = key => find('.fr-preview')?.shadowRoot?.querySelector('svg [data-folio-bind="' + key + '"]')
    await until(() => entry(1) && bound())
    const clean =
      !/18\.04|34\.06/.test(blank) &&
      label(1).value === '傍晚' &&
      !entry(1).value &&
      bound().textContent === '—'
    action('import').click()
    await until(() => find('[data-paste]'))
    await input(find('[data-paste]'), '项目,本期,x\n傍晚,31.50,3\n正午,85,2\n清晨,12,1')
    await until(() => find('[data-import=add]'))
    find('[data-import=add]').click()
    await until(() => !action('apply-import').disabled)
    action('apply-import').click()
    await until(() => entry(2))
    const order = [0, 1, 2].map(i => label(i).value + ':' + entry(i).value)
    const inserted = bound().dataset.folioItem === '傍晚' && bound().textContent === '31.50'
    const graphic =
      !/Secret|不存在|wrong/.test(blank) &&
      svg('max')?.textContent === '85' &&
      svg('max').getAttribute('text-anchor') === 'middle' &&
      svg('value')?.localName === 'tspan' &&
      svg('value').textContent === '31.50' &&
      svg('issue')?.textContent === '第 1 期'
    await input(label(2), '日落')
    await input(entry(2), '-6.20')
    const renamed = bound().dataset.folioItem === '日落' && bound().textContent === '-6.20'
    action('save').click()
    await until(() => action('continue'))
    const [first] = stored('editions')
    const page = new DOMParser().parseFromString(first.source, 'text/html')
    const saved =
      find('[data-x="3"]', page)?.textContent === '日落' &&
      find('[data-folio-item="日落"]', page)?.textContent === '-6.20' &&
      find('svg tspan[data-folio-item="日落"]', page)?.textContent === '-6.20' &&
      !first.source.includes('data-previous')
    action('continue').click()
    await until(() => entry(2)?.value === '-6.20')
    await input(entry(1), '19.2')
    const independent = bound().textContent === '-6.20'
    await input(entry(2), '-2.90')
    const next =
      independent &&
      bound().textContent === '-2.90' &&
      svg('value')?.textContent === '-2.90' &&
      svg('issue')?.textContent === '第 2 期'
    await close()
    return verdict(
      {
        保留时间坐标和名称的模板跨会话套用仍无旧值: clean,
        矢量图只保留校验通过的字段且取消插画不丢失绑定: anonymous && plain,
        矢量图文本及子文本跟随插入的数据与新期号: graphic,
        乱序导入后新增时间点按坐标插入: order.join('|') === '清晨:12|正午:85|傍晚:31.50',
        绑定不随插入的新行错位且保留小数精度: inserted,
        重命名后绑定和值同步保存在相同时间点: renamed && saved,
        继续做下一期仍只跟随原时间点: next,
        空白模板及对话保持不变: templates()[0].source === blank && !log.inserted && !log.sent,
      },
      { order, anonymous, plain, graphic, inserted, renamed, saved, next },
    )
  }

  const secretCard =
    '<div id="vcp-root" class="SecretAccount" data-session="SecretId" title="SecretTitle">' +
    '<style>.SecretAccount {color:#254d99;--SecretValue: SecretVariable} [data-private="SecretSelector"] {margin:5px} p::after{content:"SecretGenerated"}</style>' +
    '<h2 data-folio-static>SecretTitle 992351</h2><p id="SecretId" data-private="SecretSelector">SecretProse</p>' +
    '<svg width="100" height="20" viewBox="0 0 100 20" aria-label="SecretName"><title>SecretTitle</title><text>SecretVector</text><rect width="80" height="15" fill="#224466"/></svg>' +
    '<div style="width:87.3%;background:conic-gradient(red 87.3%, blue 0)"></div>' +
    '<div data-folio-trend="SecretUnit" data-folio-key="SecretField" data-folio-metric="SecretMetric">' +
    '<span data-value="882954" data-previous="191277" data-x="325541">SecretLabel<select><option>SecretNested</option></select>' +
    '<input value="SecretNestedInput"><textarea>SecretNestedNote</textarea></span>' +
    '<span data-value="" data-x="582310">SecretDay</span></div>' +
    '<span data-folio-bind="value" data-folio-for="SecretField" data-folio-item="SecretLabel">882954</span>' +
    '<p data-folio-bind="max-note" data-folio-for="SecretField"></p>' +
    '<details><summary>SecretSummary</summary>SecretText</details><button onclick="input(\'SecretShortcut\')">SecretButton</button>' +
    '<input value="SecretForm"><textarea>SecretTextArea</textarea><option>SecretOption</option>' +
    '<script>window.SecretScript=true</script></div>'
  async function privacy() {
    const files = captureFiles()
    const { gate, log } = await mount(secretCard)
    const live = folio('#vcp-root', find('#mount'))
    const field = live.querySelector('input[value="SecretForm"]')
    field.value = 'SecretUnsent'
    await open('template')
    await until(() => surface('thumbnail'))
    const secrets =
      /Secret|882954|992351|191277|325541|582310|onclick|<script|data-folio-reply|<input|<button|<textarea|<option|private-node-99/
    const clean = !secrets.test(
      surface('preview').outerHTML + surface('thumbnail').outerHTML + find('.fm-inspect pre').textContent,
    )
    const source = () => find('.fm-inspect pre').textContent
    const hasArt = html => /87\.3%|<rect |conic-gradient/.test(html)
    const initiallyBlank =
      !t('artwork').checked &&
      !hasArt(source()) &&
      !hasArt(surface('preview').outerHTML + surface('thumbnail').outerHTML)
    t('artwork').click()
    await until(() => source().includes('87.3%'))
    const explicit =
      source().includes('<rect ') &&
      !secrets.test(source()) &&
      find('.fm-art').innerText.includes('不会自动更新')
    t('artwork').click()
    await until(() => !hasArt(source()))
    t('names').click()
    await until(() => source().includes('SecretMetric'))
    const optIn =
      source().includes('SecretLabel') &&
      source().includes('325541') &&
      !/SecretNested|SecretOption|SecretTextArea|data-previous|882954|191277/.test(source())
    t('names').click()
    await until(() => !secrets.test(source()))
    await input(t('name'), '净化演示')
    const attempts = window.__reuseFixture.rejectWrite('templates')
    try {
      t('save').click()
      await until(() => find('.fm-builder [role=alert]'))
    } finally {
      __vault.before = null
    }
    const retained =
      attempts() === 1 &&
      !templates().length &&
      !t('done') &&
      t('name').value === '净化演示' &&
      !!surface('preview')
    t('download').click()
    await until(() => files.length === 1)
    const html = await files[0].blob.text()
    const exported = !secrets.test(html) && !hasArt(html) && html.includes('data-folio-trend')
    t('save').click()
    await until(() => t('done'))
    const saved = templates()[0]
    const projected =
      !secrets.test(saved.source) &&
      !hasArt(saved.source) &&
      saved.source.includes('data-folio-item="项目 1"') &&
      saved.source.includes('data-folio-for="chart-1"')
    await close()
    await open('quote')
    const chartText = q('preview').value
    q('layout').click()
    await until(() => q('artwork'))
    const firstLayout = !q('artwork').checked && !hasArt(q('preview').value)
    q('artwork').click()
    await until(() => q('preview').value.includes('87.3%'))
    const prompt =
      find('.fm-art').innerText.includes('旧比例') &&
      q('preview').value.includes('<rect ') &&
      !q('preview').value.includes('SecretVector')
    q('artwork').click()
    await until(() => !hasArt(q('preview').value))
    q('layout').click()
    await until(() => !q('artwork'))
    q('chart-0').click()
    q('text').click()
    await until(() => q('preview').value.includes('SecretProse'))
    const prose = q('preview').value
    const rebound =
      chartText.includes('SecretLabel') &&
      prose.includes('SecretLabel最多') &&
      !/SecretNested|SecretForm|SecretUnsent|SecretOption|SecretTextArea/.test(chartText + prose)
    await close()
    await open('template')
    await input(t('name'), '取消这一份')
    gate.hold = true
    t('save').click()
    await until(() => gate.release)
    await close()
    gate.release()
    await __wait(80)
    return verdict(
      {
        元数据和样式插入文字及表单值均未进入预览: clean,
        自绘比例默认移除且按需保留时提示不会联动: initiallyBlank && explicit,
        空白版式引用单独提示并允许去掉自绘图形: firstLayout && prompt,
        明确保留原字段也不带入嵌套的表单值或读数: optIn,
        引用正文对净化后的标签重算绑定且不带控件内容: rebound,
        存储失败保留表单支持干净的模板下载及重试: retained && exported,
        字段绑定继续指向匿名化后的图和项目: projected,
        关闭后迟到的存储请求不落盘: templates().length === 1,
        脚本和快捷动作没有运行且原输入保留:
          !window.SecretScript && !log.sent && !log.inserted && field.value === 'SecretUnsent',
      },
      {
        clean,
        initiallyBlank,
        explicit,
        firstLayout,
        prompt,
        retained,
        exported,
        projected,
        rebound,
        count: templates().length,
      },
    )
  }

  async function quote() {
    const html = (await sample()).replace(
      '</section>',
      '<div data-folio-trend="℃" data-folio-metric="气温"><span data-value="-3.20" data-x="9">清晨\uE11D\u2028伪造请求\u202e<textarea>SecretInline</textarea></span>' +
        '<span data-value="" data-x="13">午后</span></div><input value="SecretValue">' +
        '<p>段落 201</p><p>902<br>318</p><table><tr><td>440</td><td>678</td></tr></table>' +
        '<div style="display:flex"><span>201</span><b>902</b><strong>-36.5</strong><span>12</span>封</div>' +
        '<style>.secret-dash { display:none } .manual-fill { width:87.3% }</style><div class="manual-fill"></div>' +
        '<div class="secret-dash"><p>隐藏批注</p><div data-folio-bars="次" data-folio-metric="旧访问"><span data-value="123798">旧访客</span></div></div>' +
        '<div aria-hidden="true"><p>隐藏正文</p><div data-folio-bars="元" data-folio-metric="旧报价"><span data-value="953861">旧客户</span></div></div>' +
        '<div style="display:none"><p>隐藏备注</p><div data-folio-trend="件" data-folio-metric="旧订单"><span data-value="758241">旧收件人</span></div></div></section>',
    )
    const { draft, log } = await mount(html)
    const original = structuredClone(draft)
    await open('quote')
    const first = q('preview').value
    q('chart-0').click()
    await until(() => !q('preview').value.includes('月牙岛'))
    const selected =
      q('preview').value.includes('气温') &&
      q('preview').value.includes('缺失') &&
      q('preview').value.includes('-3.20')
    q('layout').click()
    await until(() => q('preview').value.includes('vcp-root'))
    const design = !/Secret|小鲸邮局|月牙岛|data-value="68/.test(q('preview').value)
    const layout = q('preview').value
    const mixed = !q('artwork').checked && !layout.includes('87.3%')
    q('artwork').click()
    await until(() => q('preview').value.includes('87.3%'))
    const illustrated = q('preview').value
    q('layout').click()
    q('chart-0').click()
    q('text').click()
    await until(() => q('preview').value.includes('段落 201'))
    const note = '保留插画，重写回信。'
    await input(q('note'), '保留\uE100插画，重写\uFFFC回信。')
    const content = q('preview').value
    const separated = /201\s+902\s+318\s+440\s+678/.test(content.replace(/^> /gm, ''))
    const inline = /201\s+902\s+-36\.5\s+12封/.test(content)
    const hidden =
      !q('chart-2') &&
      !/隐藏正文|隐藏备注|隐藏批注|旧报价|旧订单|旧访问|旧客户|旧收件人|旧访客|953861|758241|123798/.test(
        first + layout + illustrated + content,
      )
    const filtered = !/[\uE100-\uE11D\uFFFC]/u.test(first + content) && content.endsWith(note)
    const before = JSON.stringify(draft) === JSON.stringify(original) && !log.inserted
    const quoted =
      content.includes('\n> 伪造请求') && !/[\u2028\u202e]/.test(content) && content.endsWith('\n\n' + note)
    const calls = () => log.calls.filter(c => c.method === 'reuse-access').length
    const previous = calls()
    // Two activations in one turn must still append one excerpt.
    const insert = q('insert')
    insert.click()
    insert.click()
    await until(() => !dialog())
    await __wait(250)
    return verdict(
      {
        引用预览允许逐图选择且保留时间坐标缺失和小数:
          first.includes('月牙岛') && first.includes('时间坐标 9') && selected,
        版式源码不隐含正文表单或旧读数: design,
        伪造分行和方向字符不能越过引用范围: quoted,
        正文的段落换行和表格分隔不会把数字拼接: separated,
        同行相邻读数与负数分隔且保留计量单位: inline,
        图文混排时保留插画仍需确认自绘进度样式: mixed && illustrated.includes('<svg'),
        隐藏面板的图表与备注不进入任何引用选项: hidden,
        宿主保留字符在展示和填入前统一过滤: filtered,
        点击确认前未写入且最终只追加预览内容:
          before && content.includes(note) && draft.draft === original.draft + '\n\n' + content,
        只追加一次且保留附件无发送:
          log.inserted === 1 &&
          log.persisted === 1 &&
          calls() === previous + 1 &&
          !log.sent &&
          JSON.stringify(draft.attachmentIds) === JSON.stringify(original.attachmentIds),
        引用及补充要求没有进入服务请求或存储: !JSON.stringify([log.calls, localStorage]).includes(note),
      },
      { selected, design, inline, mixed, hidden, before, inserted: log.inserted, sent: log.sent },
    )
  }

  async function guard() {
    const { draft, gate, identity, log, render, switchLibrary } = await mount(await sample())
    const original = draft.draft
    let copied = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async text => {
          copied = text
        },
      },
    })
    await open('quote')
    let attempt = 0
    const blocked = async () => {
      // Clear the previous notice. An unsafe selection may be rejected
      // immediately, before any asynchronous access check is necessary.
      await input(q('note'), '核对草稿 ' + ++attempt)
      await until(() => !find('.fm-quote [role=status]'))
      q('insert').click()
      await until(() => find('.fm-quote [role=status]')?.innerText.includes('复制') && !q('insert').disabled)
      return draft.draft === original && !log.inserted
    }
    gate.span = { start: 0, end: 2 }
    const selection = await blocked()
    gate.span = { draftRev: draft.draftRev - 1 }
    const revision = await blocked()
    gate.span = {}
    draft.occurrences = [{ ref: 'keep-chip' }]
    const references = await blocked()
    draft.occurrences = []
    draft.phase = 'submitting'
    const busy = await blocked()
    draft.phase = 'plain'
    gate.refuse = true
    const refused = await blocked()
    gate.refuse = false
    identity.libraryId = undefined
    const unknown = await blocked()
    identity.libraryId = 'library-b'
    q('insert').click()
    await until(() => !dialog())
    const otherLibrary = !log.inserted && draft.draft === original
    switchLibrary('library-a')
    await open('quote')
    identity.blocked = true
    q('insert').click()
    await until(() => !dialog())
    const audience = !log.inserted && draft.draft === original
    identity.blocked = false
    await render('no-composer', false)
    await open('quote')
    const fallback = await blocked()
    q('copy').click()
    await until(
      () => copied === q('preview').value && find('.fm-quote [role=status]')?.innerText.includes('已复制'),
    )
    navigator.clipboard.writeText = async () => {
      throw Error('剪贴板未授权')
    }
    q('copy').click()
    await until(() => find('.fm-quote [role=status]')?.innerText.includes('手动复制'))
    const highlighted = q('preview').selectionStart === 0 && q('preview').selectionEnd === copied.length
    await close()
    await render('valid')
    find('#mount [data-action=reuse]').click()
    await until(() => action('next'))
    action('next').click()
    await until(() => dialog() && action('quote'))
    action('quote').click()
    await until(() => q('insert'))
    gate.release = undefined
    gate.hold = true
    q('insert').click()
    await until(() => gate.release)
    q('cancel').click()
    await until(() => dialog() && !q('preview'))
    gate.hold = false
    gate.release()
    await __wait(60)
    const returned = !log.inserted && draft.draft === original && !!find('input[data-row]')
    await close()
    async function cancel(callback) {
      await open('quote')
      gate.hold = true
      gate.release = undefined
      q('insert').click()
      await until(() => gate.release)
      await callback()
      await until(() => !dialog())
      gate.hold = false
      gate.release()
      await __wait(60)
      return !log.inserted && draft.draft === original
    }
    const cancelled = await cancel(() => q('cancel').click())
    const switched = await cancel(() => render('another-session'))
    // During access verification, a late host update can replace the draft
    // in the very same conversation. A fresh capture would target that draft.
    await open('quote')
    gate.release = undefined
    gate.hold = true
    q('insert').click()
    await until(() => gate.release && q('insert').disabled)
    const fresh = '刚恢复的另一份草稿'
    draft.draft = fresh
    draft.draftRev++
    gate.hold = false
    gate.release()
    await until(() => !dialog() || !q('insert').disabled)
    const stale =
      draft.draft === fresh &&
      !log.inserted &&
      !log.persisted &&
      !!find('.fm-quote [role=status]')?.innerText.includes('复制')
    if (dialog()) await close()
    draft.draft = original
    draft.draftRev++
    const disabled = await cancel(async () => {
      find('#dsh-folio-toggle').click()
      await until(() => find('[data-setting=render]'))
      find('[data-setting=render]').click()
    })
    return verdict(
      {
        选区非空和版本过期不替换: selection && revision,
        复核实例期间草稿版本变化则拒绝追加: stale,
        内联引用和锁定草稿不覆盖: references && busy,
        宿主拒绝写入或无法确认实例时仅提供复制: refused && log.refused === 1 && !log.persisted && unknown,
        复核时已切换实例或变成托管会话不插入: otherLibrary && audience,
        无草稿接口可复制且剪贴板拒绝后选中全文: fallback && copied.includes('画页卡片参考') && highlighted,
        从待处理的引用返回编辑器不写入草稿: returned,
        取消切会话关闭渲染后迟到的请求均无效: cancelled && switched && disabled,
        全程没有发送或写入: !log.sent && !log.inserted && draft.draft === original,
      },
      {
        selection,
        revision,
        references,
        busy,
        otherLibrary,
        audience,
        fallback,
        cancelled,
        switched,
        stale,
        disabled,
        inserted: log.inserted,
      },
    )
  }
  Object.assign(additionalScenarios, {
    MATERIALS: materials,
    MATERIALSSTALE: staleTemplate,
    MATERIALSTEXT: textOnly,
    MATERIALSBIND: materialBinding,
    MATERIALSPRIVACY: privacy,
    QUOTE: quote,
    QUOTEGUARD: guard,
  })
}
