/* global __vault, __wait, until, verdict, captureFiles, additionalScenarios, vendorFiles, fakeCtx */
{
  const { find, all, input, action, source, scope, menu, mount, sample, begin, save, records, edit, snapshot } =
    window.__reuseFixture
  const ui = key => find('[data-revision="' + key + '"]')
  const tool = key => find('[data-library="' + key + '"]')
  const page = () => find('dialog.vcp-collection[open]')?.dataset.page
  const shot = selector => find('.fl-preview')?.shadowRoot?.querySelector(selector)
  const title = () => shot('h2 span')?.textContent.trim()
  const known = async () =>
    __vault.entries('works').length +
    __vault.entries('frames').length +
    (await indexedDB.databases()).filter(r => r.name.startsWith('dsh.dsh-folio.collection.')).length
  const alert = () => find('.rv-editor [role=alert]')
  const text = '星海邮差的夜班'
  const ask = '温柔一点，保留邮差。'
  const ports = () => {
    const api = fakeCtx.connection.rpc
    const call = api.call
    const jobs = []
    const stops = []
    api.call = async (ns, method, payload, signal) => {
      if (method === 'cancel-revision') {
        stops.push(payload)
        return { ok: true, value: true }
      }
      if (method !== 'suggest-revision') return call(ns, method, payload, signal)
      const job = Promise.withResolvers()
      jobs.push({ ...job, payload, signal })
      return job.promise
    }
    return { jobs, stops }
  }
  const { storeFor: store, rejectWrite } = window.__reuseFixture
  async function launch(ready = true) {
    await until(menu)
    menu().click()
    await until(() => action('revise'))
    action('revise').click()
    if (ready) await until(() => ui('region') && shot('[data-folio-region]'))
  }
  async function leave() {
    tool('close').click()
    await until(() => !page())
  }
  async function press(name) {
    const target = ui(name)
    if (!target || target.disabled) throw Error('控件不可用 ' + name + ' ' + find('.rv-side')?.innerText)
    target.click()
    await __wait(30)
  }
  async function query(model, idea = ask) {
    await input(ui('idea'), idea)
    const start = model.jobs.length
    const btn = ui('ask')
    btn.click()
    btn.click()
    await until(() => model.jobs.length > start)
    return model.jobs[start]
  }
  async function accept(job, value = { kind: 'title', text }) {
    job.resolve({ ok: true, value })
    await until(() => ui('proposal') || alert())
    if (alert()) throw Error(alert().innerText)
  }
  async function choose(kind) {
    const option = find('option[data-kind="' + kind + '"]', ui('region'))
    if (!option) throw Error('缺少区域 ' + kind)
    await input(ui('region'), option.value)
    await until(() => shot('[data-revision-focus]')?.dataset.folioRegion === option.value)
  }
  const clean = frame =>
    !/(data-folio-region|data-revision-focus|<script|<iframe|data-folio-reply|data-revision=|<input)/i.test(
      frame,
    )
  async function flow() {
    const files = captureFiles()
    await mount(await sample())
    const model = ports()
    const initial = source().outerHTML
    const lazy = !vendorFiles().some(r => r.name === 'folio-revision.js')
    if (!(await fetch('/__parallel-revision')).ok) throw Error('无法启用并行加载检查')
    await launch()
    const parallel = ['folio-collection.js', 'folio-revision.js'].every(
      name => vendorFiles().filter(file => file.name === name).length === 1,
    )
    const healthy = ui('save').disabled && !model.jobs.length && !(await known())
    const kinds = all('option', ui('region')).map(o => o.dataset.kind)
    const q = await query(model)
    const single = model.jobs.length === 1 && ui('stop') && !ui('ask')
    await accept(q)
    const result =
      title() === text &&
      shot('h2 [data-folio-bind=issue]')?.textContent === '第 12 期' &&
      shot('.delivered strong').textContent === '156' &&
      !shot('[data-folio-region]') &&
      !(await known())
    await press('before')
    const compare = title() === '小鲸邮局' && ui('save').disabled
    await press('after')
    await press('keep')
    const retained = title() === text && !ui('undo').disabled
    await press('before')
    const readOnly =
      title() === '小鲸邮局' && !!ui('resume') && !ui('idea').getClientRects().length && ui('save').disabled
    await press('resume')
    const resumed = title() === text && !!ui('idea').getClientRects().length
    await press('undo')
    const undone = title() === '小鲸邮局' && ui('save').disabled
    await press('redo')
    shot('[data-folio-bars] [data-folio-value]').click()
    await until(() => ui('region').selectedOptions[0].dataset.kind === 'chart')
    const chart = await query(model, '像夏天的森林')
    await accept(chart, { kind: 'chart', color: '#076949', variant: 'solid' })
    const changed =
      title() === text && getComputedStyle(shot('[data-folio-fill]')).backgroundColor === 'rgb(7, 105, 73)'
    await press('keep')
    await choose('illustration')
    const layout = shot('.sky').getAttribute('viewBox')
    const art = await query(model, '日落')
    const colors = art.payload.region.colors.map((_, i) => (i % 2 ? '#85134A' : '#F3AA41'))
    await accept(art, { kind: 'illustration', colors })
    const painted = !!shot('.sky [fill="#F3AA41"]') && shot('.sky').getAttribute('viewBox') === layout
    await input(ui('name'), ' 夏日邮局 ')
    const confirm = ui('save')
    confirm.click()
    confirm.click()
    await until(() => page() === 'view' && tool('html') && !tool('html').disabled)
    const db = await store()
    const list = await db.list()
    const work = list[0]
    const stored = await db.read(work)
    db.close()
    tool('html').click()
    await until(() => files.length)
    const html = await files[0].blob.text()
    const htmlTree = new DOMParser().parseFromString(html, 'text/html')
    const artifact = htmlTree.querySelector('#vcp-root')?.outerHTML || ''
    const exported =
      clean(artifact) &&
      !htmlTree.querySelector('script,iframe,textarea,button') &&
      html.includes(text) &&
      html.includes('F3AA41') &&
      html.includes('folio-still')
    await leave()
    return verdict(
      {
        '仅点创作时加载，预览不新建数据库': lazy && healthy,
        从卡片点创作时作品库和选区并行加载且各请求一次: parallel,
        '可点选标题、图表和插画':
          kinds.includes('title') && kinds.includes('chart') && kinds.includes('illustration'),
        重复请求只调一次模型: !!single,
        '提案仅改标题，图标、期号、合计与原稿保留': result && compare,
        '多选区连续保留、撤销及重做': retained && undone && changed,
        对照原卡时不误发当前稿选区: readOnly && resumed,
        插画颜色改变且几何不动: painted,
        模型仅收到各自选择的内容:
          q.payload.region.text === '小鲸邮局' &&
          q.payload.idea === ask &&
          Object.keys(chart.payload.region).sort().join() === 'chart,kind' &&
          Object.keys(art.payload.region).sort().join() === 'colors,kind' &&
          model.jobs.length === 3,
        双击确认仅一份独立作品:
          list.length === 1 &&
          work.title === '夏日邮局' &&
          !work.series &&
          !work.origin &&
          !work.sourceName &&
          work.issue === 12,
        '导出和存档无选区、脚本与界面标记': exported && clean(stored.source) && stored.source.includes(text),
        没有改动原消息或新增期次: source().outerHTML === initial && records() === '[]',
      },
      {
        kinds,
        changed,
        painted,
        exported,
        title: work.title,
        checkExport: [
          clean(artifact),
          html.includes(text),
          html.includes('F3AA41'),
          html.includes('folio-still'),
        ],
        stored: clean(stored.source),
        counts: [list.length, model.jobs.length],
      },
    )
  }
  async function privacy() {
    const card =
      '<div id="vcp-root" data-folio-region="fake"><style>.secret{display:none}</style>' +
      '<h2><svg width="18" height="14"><rect fill="#123456" width="12" height="12"/></svg>晚班<small>第 2 期</small></h2>' +
      '<div hidden>secret-hidden</div><p class="secret">secret-note</p>' +
      '<button onclick="input(\'secret-click\')">secret-btn</button><input value="secret-input">' +
      '<p>另一段 secret-text</p><div data-folio-bars="件" data-folio-metric="secret-title"><span data-value="2741">secret-item</span></div>' +
      '<script>window.__privateDraft=1</script></div>'
    await mount(card)
    const model = ports()
    await launch()
    const sanitized =
      !shot('script,button,input,[hidden],[data-folio-region=fake],.secret') &&
      !ui('region').innerText.includes('secret-note') &&
      !window.__privateDraft
    const first = await query(model)
    const narrow =
      first.payload.region.text === '晚班' && !/secret|2741|第 2 期/.test(JSON.stringify(first.payload))
    first.resolve({ ok: true, value: { kind: 'title', text: '<img src=x onerror=alert(0)>' } })
    await until(alert)
    const rejected = !ui('proposal') && ui('save').disabled && !shot('img') && ui('idea').value === ask
    const second = await query(model)
    second.resolve({ ok: true, value: { kind: 'title', text: '另一个标题', selector: 'body' } })
    await until(alert)
    const extra = !ui('proposal') && ui('save').disabled
    await choose('chart')
    const job = await query(model, '暖色')
    const chart =
      JSON.stringify(job.payload.region) === '{"kind":"chart","chart":"bars"}' &&
      !/secret|2741/.test(JSON.stringify(job.payload))
    job.resolve({ ok: true, value: { kind: 'chart', color: 'url(#bad)', variant: 'gradient' } })
    await until(alert)
    const invalid = !ui('proposal') && !window.__privateDraft
    await choose('text')
    const last = await query(model, '只留一句话')
    await accept(last, { kind: 'text', text: '独自去寄信。' })
    const quoted =
      last.payload.region.text === '另一段 secret-text' &&
      shot('p').textContent === '独自去寄信。' &&
      !/secret-item|secret-title/.test(JSON.stringify(last.payload))
    await leave()
    return verdict(
      {
        '只读副本移除表单、脚本、隐藏文字和伪造标记': sanitized,
        '只发送选择的标题，不含其他正文、图标或期号': narrow,
        '拒绝 HTML 和多余选择器，允许原地重试': rejected && extra,
        '图表改色仅发送图形类型，不发送指标、标签、数值': chart,
        非法颜色不能进入建议预览: invalid,
        仅显式选择的一段正文可被改写: quoted,
        关闭未确认建议不写库: !(await known()),
      },
      { sanitized, narrow, rejected, extra, chart, invalid, quoted },
    )
  }
  async function stale() {
    const html = await sample()
    const { holdAccess, render, switchLibrary, identity } = await mount(html)
    const model = ports()
    await launch()
    const first = await query(model)
    render('other-session', snapshot(html, 'two'))
    await until(() => !page() && model.stops.length === 1)
    first.resolve({ ok: true, value: { kind: 'title', text } })
    await launch()
    const fresh = title() === '小鲸邮局' && !ui('proposal') && !ui('idea').value
    const second = await query(model)
    switchLibrary('library-b')
    await until(() => !page() && model.stops.length === 2)
    second.resolve({ ok: true, value: { kind: 'title', text } })
    await launch()
    const isolated = title() === '小鲸邮局' && !ui('proposal') && !ui('idea').value
    const gate = holdAccess()
    await input(ui('idea'), '权限先于请求')
    ui('ask').click()
    await until(gate.captured)
    identity.preset = 'aurabot-team'
    render('other-session', snapshot(html, 'two'))
    await until(() => !page() && !menu())
    gate.release()
    await __wait(80)
    const bot = model.jobs.length === 2 && !menu() && !action('revise')
    identity.preset = 'standard'
    render('other-session', snapshot(html, 'two'))
    await launch()
    const later = await query(model)
    identity.blocked = true
    later.resolve({ ok: true, value: { kind: 'title', text } })
    await until(() => !page())
    return verdict(
      {
        切换会话与实例都主动取消在途建议:
          model.stops[0]?.requestId === first.payload.requestId &&
          model.stops[1]?.requestId === second.payload.requestId,
        请求和取消都绑定原实例且不依赖账户:
          [first.payload, second.payload, model.stops[0], model.stops[1]].every(
            request => request?.libraryId === 'library-a' && !('owner' in request || 'account' in request),
          ) && later.payload.libraryId === 'library-b',
        迟到的建议不污染其他会话或实例: fresh && isolated,
        '确认权限前切入 AuraBot 不发出请求且入口消失': bot,
        请求返回时权限已撤销则不展示建议: !page() && !ui('proposal'),
        没有隐式记录: !(await known()),
      },
      { fresh, isolated, bot, jobs: model.jobs.length, stops: model.stops.length },
    )
  }
  async function cancel() {
    const { holdAccess } = await mount(await sample())
    const model = ports()
    await launch()
    const gate = holdAccess()
    await input(ui('idea'), ask)
    ui('ask').click()
    await until(gate.captured)
    await press('stop')
    gate.release()
    await __wait(80)
    const waiting = !model.jobs.length && !model.stops.length && ui('idea').value === ask
    const first = await query(model)
    await press('stop')
    const retry = await query(model)
    await accept(retry)
    first.resolve({ ok: true, value: { kind: 'title', text: '过期结果' } })
    await __wait(80)
    const late =
      title() === text &&
      model.stops.length === 1 &&
      model.stops[0].requestId === first.payload.requestId &&
      first.payload.requestId !== retry.payload.requestId
    await press('discard')
    const cleared = !ui('proposal') && ui('save').disabled && title() === '小鲸邮局'
    await accept(await query(model))
    const pending = holdAccess()
    ui('save').click()
    await until(pending.captured)
    await leave()
    pending.release()
    await __wait(100)
    const db = await store()
    const list = await db.list()
    db.close()
    return verdict(
      {
        权限返回前可停止且没有模型调用: waiting,
        '按请求取消，旧响应不覆盖重试后的预览': late && first.signal?.aborted && !retry.signal?.aborted,
        放弃建议恢复原卡并禁用保存: cleared,
        '写入权限检查中关闭，没有残留作品': !list.length,
      },
      { waiting, late, cleared, count: list.length },
    )
  }
  async function resume() {
    const { identity } = await mount('<div id="vcp-root"><h2>封面</h2></div>')
    const model = ports()
    await launch()
    await press('manual')
    await input(ui('text'), '2027')
    await press('try')
    await press('keep')
    const numeric = shot('h2')?.textContent === '2027' && !ui('save')?.disabled
    await input(ui('text'), '🐳')
    const locked = ui('save').disabled && !!ui('reset') && ui('region').disabled
    await press('try')
    await press('adjust')
    await input(ui('text'), '  ')
    await press('try')
    const invalid = ui('save').disabled && !!alert() && shot('h2').textContent === '2027'
    await press('reset')
    const reset = !ui('save').disabled && ui('text').value === '2027'
    await input(ui('text'), '🐳')
    await press('try')
    await press('keep')
    await input(ui('name'), '保留这份草稿')
    const visible = () => document.dispatchEvent(new Event('visibilitychange'))
    const start = __vault.calls.length
    identity.offline = true
    visible()
    await until(() => tool('retry'))
    const hidden = !ui('text') && !shot('h2')
    identity.offline = false
    tool('retry').click()
    await until(() => ui('text') && shot('h2'))
    const recovered =
      ui('name').value === '保留这份草稿' && shot('h2').textContent === '🐳' && !ui('save').disabled
    const rpc = fakeCtx.connection.rpc
    const call = rpc.call
    const slow = Promise.withResolvers()
    let checks = 0
    rpc.call = async (...args) => {
      if (args[1] === 'reuse-access' && ++checks === 1) return slow.promise
      return call(...args)
    }
    visible()
    await until(() => checks === 1)
    visible()
    await until(() => checks === 2)
    await __wait(60)
    slow.reject(Error('模拟前一次身份检查迟到'))
    await __wait(100)
    const retained = page() === 'revise' && ui('name')?.value === '保留这份草稿' && !tool('retry')
    await press('undo')
    const undo = shot('h2')?.textContent === '2027'
    await press('redo')
    const restored = shot('h2')?.textContent === '🐳'
    const noIndex = !__vault.calls
      .slice(start)
      .some(({ request }) => request.op === 'list' && request.namespace === 'works')
    await leave()
    return verdict(
      {
        '仅有标题的卡可改成数字和表情，仍能继续编辑': numeric && restored,
        保留多处修改后未预览内容及无效文本不会丢失或误存: locked && invalid,
        明确放弃后可以保存上一稿: reset,
        '切回离线时暂停编辑并移除可见内容，重连保留选区与草稿': hidden && recovered,
        旧权限请求晚失败不能关闭已恢复的编辑器: retained,
        恢复后仍可撤销与重做: undo && restored,
        从对话直接创作时重连无需列出作品: noIndex,
        手动创作与恢复均不调模型或新建作品库: !model.jobs.length && !(await known()),
      },
      { numeric, locked, invalid, reset, hidden, recovered, retained, undo, restored },
    )
  }
  async function retry() {
    await mount(await sample())
    const model = ports()
    await fetch('/__fail-revision-once')
    await launch(false)
    await until(() => ui('retry'))
    const first = !ui('idea') && !model.jobs.length
    await press('retry')
    await until(() => ui('idea'))
    const again = performance
      .getEntriesByType('resource')
      .some(r => r.name.includes('folio-revision.js?') && r.name.includes('retry=1'))
    const failed = await query(model)
    failed.resolve({ ok: true, value: { error: { code: 'unavailable', message: '没有可用模型' } } })
    await until(alert)
    const preserved = ui('idea').value === ask && alert().textContent === '没有可用模型' && !ui('proposal')
    await press('manual')
    await input(ui('text'), text)
    await press('try')
    const attempts = rejectWrite('frames')
    try {
      await press('save')
      await until(alert)
    } finally {
      __vault.before = null
    }
    const db = await store()
    const intact =
      attempts() === 1 &&
      title() === text &&
      !!ui('proposal') &&
      !ui('save').disabled &&
      !(await db.list()).length
    await press('save')
    await until(() => page() === 'view' && title() === text)
    const saved = (await db.list()).length === 1
    db.close()
    await leave()
    return verdict(
      {
        可重试缺失的按需模块: first && again,
        模型不可用时保留输入并能转本地编辑: preserved,
        '正文配额失败会同时回滚索引，仍可复核建议': intact,
        重试保存仅创建一份作品且不再次调用模型: saved && model.jobs.length === 1,
      },
      { first, again, preserved, intact, saved },
    )
  }
  async function mobile() {
    await mount(await sample())
    const model = ports()
    await launch()
    function fit() {
      return ['.vcp-collection', '.fl-body', '.rv-editor', '.rv-paper', '.rv-side', '.rv-main'].map(sel => {
        const box = find(sel)
        return [sel, box.scrollWidth, box.clientWidth]
      })
    }
    const fitWidth = fit()
    const svg = shot('svg.sky')
    const box = svg.getBoundingClientRect()
    const host = find('.fl-preview').shadowRoot
    const hit = host.elementFromPoint(box.x + box.width * 0.43, box.y + box.height * 0.55)
    hit?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
    await until(() => ui('region').selectedOptions[0].dataset.kind === 'illustration')
    const picked = shot('[data-revision-focus]') === svg
    await press('manual')
    const colors = all('[data-revision=color]')
    await input(colors[0], '#952544')
    await press('try')
    const view = fit()
    const viewport = find('.rv-paper')
    const panel = ui('region').getBoundingClientRect()
    const overlap =
      viewport.getBoundingClientRect().bottom > panel.top ||
      getComputedStyle(viewport).overflowY !== 'auto' ||
      !ui('region').contains(document.elementFromPoint(panel.x + panel.width / 2, panel.y + panel.height / 2))
    const changed =
      !!shot('svg.sky [fill="#952544"]') &&
      title() === '小鲸邮局' &&
      shot('.delivered strong').textContent === '156'
    await press('before')
    const before = !shot('svg.sky [fill="#952544"]')
    await press('after')
    await press('keep')
    const undo = !ui('undo').disabled && !!shot('svg.sky [fill="#952544"]')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true, bubbles: true }))
    await until(() => !page())
    return verdict(
      {
        窄屏选区与建议预览均不横向溢出:
          fitWidth.concat(view).every(([, w, h]) => w <= h + 1) && innerWidth === 375,
        '长预览单独滚动，未遮挡选区控件': !overlap,
        暗色与减少动态效果偏好:
          matchMedia('(prefers-color-scheme:dark)').matches &&
          matchMedia('(prefers-reduced-motion:reduce)').matches,
        '通过坐标点中负层级插画，无需下拉框': picked,
        '手动更改一种颜色，保留标题与图表': changed && colors.length === 12,
        '切回原稿，再保留修改': before && undo,
        'Esc 关闭不写入、不请求': !(await known()) && !model.jobs.length,
      },
      { fitWidth, view, picked, changed, before, undo },
    )
  }
  async function copy() {
    await mount(await sample())
    const model = ports()
    await begin()
    await edit(0, 72)
    await save()
    const prior = records()
    action('revise').click()
    await until(() => ui('region') && shot('h2'))
    const start =
      shot('[data-folio-bind=issue]')?.textContent === '第 13 期' &&
      shot('.delivered strong')?.textContent === '160'
    async function commit(value) {
      await press('manual')
      await input(ui('text'), value)
      await press('try')
      await press('save')
      await until(() => page() === 'view' && tool('revise') && !tool('revise').disabled)
    }
    await commit('海上邮局')
    const db = await store()
    const [first] = await db.list()
    const old = await db.read(first)
    tool('revise').click()
    await until(() => ui('region') && title() === '海上邮局')
    // A successful, unchanged revision probe cannot substitute for an
    // identity check. Fail only the latter, then recover without clicking.
    await input(ui('idea'), ask)
    const revision = __vault.revision()
    const rpc = fakeCtx.connection.rpc
    const call = rpc.call
    rpc.call = async (...args) => {
      if (args[1] === 'reuse-access') throw Error('模拟身份服务不可用')
      return call(...args)
    }
    document.dispatchEvent(new Event('visibilitychange'))
    await until(() => tool('retry'))
    const paused = !ui('idea') && !shot('h2')
    rpc.call = call
    document.dispatchEvent(new Event('visibilitychange'))
    await until(() => ui('idea') && title() === '海上邮局' && !tool('retry'))
    const recovered = ui('idea').value === ask && !model.jobs.length && __vault.revision() === revision
    await commit('珊瑚岛邮局')
    const both = await db.list()
    const last = both.find(row => row.id !== first.id)
    const fresh = await db.read(last)
    const conserved =
      title() === '珊瑚岛邮局' &&
      shot('.delivered strong')?.textContent === '160' &&
      old.source.includes('海上邮局') &&
      fresh.source.includes('珊瑚岛邮局') &&
      old.source === (await db.read(first)).source
    const independent =
      both.length === 2 &&
      both.every(
        row =>
          !row.origin && !row.series && !row.branch && !row.parent && row.issue === 13 && row.revision === 1,
      )
    tool('revise').click()
    await until(() => ui('region') && title() === '珊瑚岛邮局')
    const inflight = await query(model)
    await db.remove(last)
    await until(() => page() === 'gallery' && model.stops.length === 1)
    inflight.resolve({ ok: true, value: { kind: 'title', text } })
    await __wait(90)
    const remainder = await db.list()
    db.close()
    await leave()
    return verdict(
      {
        '复用副本可直接创作，保留第 13 期和 160 封': start,
        '已存作品版本不变也重验身份，暂停后再次切回可恢复输入': paused && recovered,
        在新版上继续创作不改写上版与关联读数: conserved,
        '两次确认为两个独立作品，系列仍只有原期次': independent && prior === records(),
        '自动命名保留版本编号，期号单独展示':
          first.title === '小鲸邮局 · 新版' && last.title === '小鲸邮局 · 新版 2',
        '跨标签移除来源会中止建议，不复活已删除的作品':
          remainder.length === 1 && remainder[0].id === first.id && !ui('proposal') && inflight.signal?.aborted,
        '原对话仍是第 12 期、156 封':
          source().querySelector('[data-folio-bind=issue]')?.textContent === '第 12 期' &&
          source().querySelector('.delivered strong').textContent === '156',
      },
      {
        start,
        conserved,
        independent,
        counts: [both.length, remainder.length],
        prior: prior === records(),
        stopped: !!inflight.signal?.aborted,
      },
    )
  }
  async function folds() {
    const files = captureFiles()
    await mount(
      '<div id="vcp-root"><style>@keyframes tick{to{opacity:0.3}}</style><span>周一至周三</span><h2>小鲸电台</h2>' +
        '<marquee>今日公告</marquee><details><summary>来信</summary><details><summary>第二封</summary>' +
        '<p style="animation:tick 3s infinite!important">来自北海的一封信</p></details></details></div>',
    )
    const model = ports()
    await launch()
    const headline =
      ui('region').selectedOptions[0].dataset.kind === 'title' &&
      ui('original').textContent.includes('小鲸电台')
    const option = all('option', ui('region')).find(o => o.textContent.includes('来自北海'))
    await input(ui('region'), option.value)
    const revealed = () => shot('details[open] details[open] p')?.getBoundingClientRect().height > 0
    const picked = revealed() && !!shot('p[data-revision-focus]')
    await press('manual')
    await input(ui('text'), '来自冰原的一封信')
    await press('try')
    const preview = revealed() && shot('p').textContent === '来自冰原的一封信' && !shot('[data-revision-focus]')
    await press('before')
    const original = revealed() && shot('p').textContent === '来自北海的一封信'
    await press('after')
    await press('save')
    await until(() => page() === 'view' && tool('html') && !tool('html').disabled)
    const result =
      !shot('details[open]') &&
      !source().querySelector('details[open]') &&
      shot('p').textContent === '来自冰原的一封信'
    const still = !shot('marquee') && getComputedStyle(shot('p')).animationName === 'none'
    tool('html').click()
    await until(() => files.length)
    const html = await files[0].blob.text()
    const tree = new DOMParser().parseFromString(html, 'text/html')
    const clean =
      !tree.querySelector('marquee,details[open],[data-revision-focus],[data-folio-region]') &&
      tree.body.textContent.includes('今日公告') &&
      tree.body.textContent.includes('来自冰原的一封信') &&
      html.includes('folio-still') &&
      !tree.querySelector('p')?.style.animation
    await leave()
    return verdict(
      {
        有日期在前时仍优先选中正文标题: headline,
        选区位于两层折叠正文时自动展开: picked,
        建议预览与修改前都能看到所选段落: preview && original,
        '预览展开不写回作品、原卡及下载文件': result && clean,
        滚动公告与强制动画导出为静态内容: still && clean,
        手工调整无模型请求: model.jobs.length === 0,
      },
      { picked, preview, original, result, still, clean },
    )
  }
  async function theme() {
    const files = captureFiles()
    const html =
      '<div id="vcp-root"><h2>投递周报</h2><img alt="灯" width="8" height="8" src="data:image/gif;base64,R0lGODlhAQABAIAAAP8AAAAA/yH/C05FVFNDQVBFMi4wAwEAAAAh+QQABQAAACwAAAAAAQABAAACAkQBACH5BAAFAAAALAAAAAABAAEAAAICTAEAOw==">' +
      '<div data-folio-bars="封" data-folio-metric="昨晚"><span data-value="2">甲</span></div>' +
      '<div data-folio-bars="封" data-folio-metric="今夜"><span data-value="8">乙</span></div></div>'
    await mount(html)
    const model = ports()
    await launch()
    await until(
      () =>
        shot('img')?.src.startsWith('data:image/png;') && shot('[data-folio-layer=theme]')?.textContent.trim(),
    )
    const snapshot = () => {
      const css = selector => getComputedStyle(shot(selector))
      return [
        shot('[data-folio-layer=theme]').textContent,
        css('#vcp-root').backgroundColor,
        css('#vcp-root').padding,
        css('h2').fontSize,
        css('h2').color,
        css('[data-folio-metric=今夜] [data-folio-fill]').background,
        shot('img').src,
      ].join('/')
    }
    const before = snapshot()
    await choose('chart')
    const job = await query(model, '只改昨晚的颜色')
    await accept(job, { kind: 'chart', color: '#7257AD', variant: 'solid' })
    await until(() => shot('img')?.src.startsWith('data:image/png;'))
    const proposed =
      before === snapshot() &&
      getComputedStyle(shot('[data-folio-metric=昨晚] [data-folio-fill]')).backgroundColor ===
        'rgb(114, 87, 173)'
    await press('save')
    await until(
      () =>
        page() === 'view' &&
        shot('img')?.src.startsWith('data:image/png;') &&
        tool('html') &&
        !tool('html').disabled,
    )
    const preserved = before === snapshot() && shot('#vcp-root').dataset.vcpStyle === 'auto'
    tool('html').click()
    await until(() => files.length)
    const body = await files[0].blob.text()
    const doc = new DOMParser().parseFromString(body, 'text/html')
    const frozen = doc.querySelector('img')?.src === shot('img').src && !body.includes('data:image/gif')
    const untouched =
      source().querySelector('img').src.startsWith('data:image/gif') &&
      !source().querySelector('[class*=folio-paint-]')
    await leave()
    return verdict(
      {
        '首次修改无样式图表保留自动主题、标题和相邻图表': proposed,
        另存后重新渲染的主题和其他图表仍相同: preserved,
        '详情下载与预览共用静止帧，原文动图未被替换': frozen && untouched,
      },
      { proposed, preserved, frozen, untouched },
    )
  }
  Object.assign(additionalScenarios, {
    REVISIONTHEME: theme,
    REVISION: flow,
    REVISIONPRIVACY: privacy,
    REVISIONSTALE: stale,
    REVISIONCANCEL: cancel,
    REVISIONRESUME: resume,
    REVISIONMOBILE: mobile,
    REVISIONRETRY: retry,
    REVISIONCOPY: copy,
    REVISIONFOLDS: folds,
  })
}
