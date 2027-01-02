/* global __vault, __wait, until, verdict, captureFiles, pixels, additionalScenarios, vendorFiles, fakeCtx */
{
  const {
    find,
    all,
    action,
    item,
    menu,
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
  } = window.__reuseFixture
  const dialog = () => find('dialog.vcp-collection[open]')
  const control = (key, root = dialog()) => find('[data-library="' + key + '"]', root)
  const list = () => all('.fl-grid article')
  const preview = selector => find('.fl-preview')?.shadowRoot?.querySelector(selector)
  const untouchedStore = async () =>
    !(await indexedDB.databases()).some(row => row.name.startsWith('dsh.dsh-folio.collection.')) &&
    !__vault.calls.some(
      ({ request }) =>
        ['works', 'frames'].includes(request.namespace) ||
        (request.keys ?? request.changes ?? []).some(row => ['works', 'frames'].includes(row.namespace)),
    )
  const { storeFor, frameReads, rejectWrite } = window.__reuseFixture
  async function library() {
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=collection]'))
    find('[data-action=collection]').click()
    await until(() => control('count'))
  }
  async function start(ready = true) {
    await until(menu)
    menu().click()
    await until(() => action('collect'))
    action('collect').click()
    if (ready) await until(() => control('name') && preview('#vcp-root'))
  }
  async function quit() {
    control('close').click()
    await until(() => !dialog())
  }
  async function persist(count) {
    const submit = control('save')
    if (!submit || submit.disabled) throw Error('无法存入 ' + dialog()?.innerText)
    submit.click()
    submit.click()
    await until(() => list().length === count)
  }
  async function see(root) {
    control('view', root || dialog()).click()
    await until(() => control('name') && preview('#vcp-root'))
  }
  async function remove(count) {
    control('delete').click()
    await until(() => control('confirm-delete'))
    control('confirm-delete').click()
    await until(() => control('count')?.textContent === String(count))
  }
  async function collection() {
    const files = captureFiles()
    const whale = await sample()
    const { identity, render } = await mount(whale)
    identity.title = '一组周报'
    render(scope, snapshot(whale))
    await begin()
    await edit(0, 92)
    await save()
    await close()
    await directory()
    await until(() => item(13) && find('.fd-star', item(12)))
    find('.fd-star', item(12)).click()
    await until(() => find('.fd-star', item(12))?.ariaPressed === 'true')
    const baseline = records()
    const stars = () => JSON.stringify(__vault.entries('stars'))
    const marked = stars()
    const lazy = (await untouchedStore()) && !vendorFiles().some(r => r.name === 'folio-collection.js')
    find('[data-dir=collection]').click()
    await until(() => control('empty'))
    const empty = control('count').textContent === '0'
    await quit()
    await closeDirectory()
    await start()
    const title = control('source-name').value
    await input(control('name'), '不会落盘')
    await quit()
    const store = await storeFor()
    const cancelled = (await store.list()).length === 0
    await start()
    await input(control('name'), '  岛屿周报  ')
    await input(control('edit-category'), ' 邮务 ')
    await input(control('tags'), '邮局,海岛，邮局、BLUE；ｂｌｕｅ')
    const tags = all('.fl-inspector .fl-tags > span').map(e => e.textContent)
    await input(control('source-name'), '  岛屿组  ')
    await persist(1)
    await until(() => find('.fl-mini')?.shadowRoot?.querySelector('#vcp-root'))
    const first = (await store.list())[0]
    const card = find('.fl-mini')
    const actual = card.getBoundingClientRect().width
    const thumbnail =
      card.offsetWidth === 640 &&
      Math.abs(actual - card.parentElement.clientWidth) < 2 &&
      !!card.parentElement.inert
    const saved =
      first.title === '岛屿周报' &&
      first.category === '邮务' &&
      first.sourceName === '岛屿组' &&
      first.tags.join('/') === '邮局/海岛/BLUE' &&
      tags.join('/') === first.tags.join('/')
    await quit()
    await start()
    const once = !!control('existing') && control('save').disabled
    control('existing').click()
    await until(() => control('delete') && preview('.night'))
    const current = !!control('trace') && control('name').value === '岛屿周报'
    control('trace').click()
    await until(() => !dialog())
    const traced = !!source()?.querySelector('.night')
    identity.title = '另一组周报'
    render('other-private', snapshot(whale.replace('小鲸邮局', '远方邮局'), 'another'))
    await until(() => source()?.textContent.includes('远方邮局') && menu())
    await start()
    await input(control('name'), '岛屿周报')
    await persist(2)
    const other = (await store.list()).find(w => w.id !== first.id)
    const independent =
      other.key !== first.key && other.series !== first.series && other.origin.scope !== first.origin.scope
    await quit()
    await library()
    await input(control('search'), '  ｂＬｕＥ  岛屿  封  ')
    const found = list().length === 1 && list()[0].dataset.work === first.id
    await input(control('search'), '')
    await input(control('sort'), 'oldest')
    const ordered = list()[0]?.dataset.work === first.id
    await input(control('source'), first.origin.scope)
    const sourceFilter = list().length === 1 && list()[0].dataset.work === first.id
    await input(control('source'), '')
    all('[data-library=category]')
      .find(x => x.textContent.includes('邮务'))
      .click()
    await until(() => list().length === 1)
    control('tag').click()
    await until(() => control('tag').ariaPressed === 'true')
    await input(control('search'), '火山')
    const none = !!control('no-match')
    find('button', control('no-match')).click()
    await until(() => list().length === 2)
    await input(control('sort'), 'oldest')
    await input(control('search'), '投递量')
    await input(control('source'), first.origin.scope)
    all('[data-library=category]')
      .find(el => el.textContent.includes('邮务'))
      .click()
    await until(() => list().length === 1)
    control('tag').click()
    await until(() => control('tag').ariaPressed === 'true')
    await see(find('.fl-tile[data-work="' + first.id + '"]'))
    const recalled =
      !control('trace') &&
      dialog().innerText.includes('切回来源会话') &&
      preview('.delivered strong').textContent === '156'
    control('html').click()
    await until(() => files.length === 1 && !control('png').disabled)
    control('png').click()
    await until(() => files.length === 2 && !control('delete').disabled)
    const html = await files[0].blob.text()
    const png = await pixels(files[1].blob)
    const exports =
      html.includes('小鲸邮局') &&
      !html.includes('岛屿组') &&
      !html.includes('data-library') &&
      png.width > 500 &&
      png.height > 300
    await input(control('name'), '新名字')
    await input(control('tags'), 'A，乙')
    await input(control('edit-category'), '图册')
    control('detach').click()
    await until(() => !control('source-name'))
    await persist(2)
    const filters =
      control('search').value === '投递量' &&
      control('sort').value === 'oldest' &&
      control('source').value === '' &&
      control('category').ariaPressed === 'true' &&
      !find('[data-library=tag][aria-pressed=true]')
    const edited = (await store.list()).find(w => w.id === first.id)
    const detached =
      edited.title === '新名字' &&
      edited.tags.join('/') === 'A/乙' &&
      edited.category === '图册' &&
      !edited.origin &&
      !edited.sourceName &&
      !edited.series &&
      !edited.parent &&
      edited.revision === 2
    await input(control('source'), 'detached')
    await see()
    control('delete').click()
    await until(() => control('cancel-delete'))
    control('cancel-delete').click()
    await until(() => control('delete'))
    const untouched = (await store.list()).length === 2
    await remove(1)
    const cleared = control('source').value === '' && list().length === 1 && !control('no-match')
    await quit()
    const remaining = await store.list()
    const unchanged =
      baseline === records() &&
      marked !== '[]' &&
      marked === stars() &&
      remaining.length === 1 &&
      remaining[0].id === other.id &&
      (await store.read(other)).source.includes('远方邮局')
    store.close()
    return verdict(
      {
        目录中添加星标或做下一期不加载作品库模块也不读写作品: lazy,
        已有星标和已存期次不会自动收录: empty,
        取消收录不会落盘且会话标题可覆写: cancelled && title === '一组周报',
        '名称分类去空白，标签全半角去重，连点不重复': saved,
        '缩略图按完整布局缩小一次，禁用内部交互': thumbnail,
        同一来源提示打开已有作品且可回到原文: once && current && traced,
        另一会话同名同数据的卡片不会串入原系列: independent,
        '跨会话组合检索、排序及来源筛选': found && ordered && sourceFilter,
        分类标签结合搜索可清空并恢复全部作品: none,
        跨会话打开副本不误定位同名卡: recalled,
        '单张导出保留正文，不包含库内来源和操作控件': exports,
        修改与解除关联只更新此作品: detached,
        分类和标签失效时只清除失效条件并保留搜索和排序: filters,
        删除所筛来源的最后一张作品后显示其余作品: cleared,
        '取消删除不变，确认只删除一份库内副本': untouched && unchanged,
      },
      {
        title,
        tags,
        actual,
        ordered,
        sourceFilter,
        found,
        thumbnail,
        once,
        current,
        traced,
        untouched,
        unchanged,
      },
    )
  }

  async function lifecycle() {
    const html = await sample()
    const { switchLibrary, accountChanged, identity, render, holdAccess, methods } = await mount(
      html,
      'settled',
      'AuraBot-private',
    )
    await directory()
    await until(() => find('.fd-item'))
    const bot =
      !menu() &&
      !find('[data-dir=collection],[data-dir=collect]') &&
      !methods.includes('reuse-access') &&
      (await untouchedStore())
    await closeDirectory()
    identity.preset = 'standard'
    render(scope, snapshot(html))
    await start()
    const delayed = holdAccess()
    control('save').click()
    await until(delayed.captured)
    switchLibrary('library-b')
    await until(() => !dialog())
    delayed.release()
    const a = await storeFor(),
      b = await storeFor('library-b')
    await __wait(80)
    const reset = !(await a.list()).length && !(await b.list()).length
    await start()
    const block = holdAccess()
    control('save').click()
    await until(block.captured)
    identity.preset = 'aurabot'
    render(scope, snapshot(html))
    await until(() => !dialog() && !menu())
    block.release()
    await __wait(60)
    const stopped = !(await b.list()).length
    identity.preset = 'standard'
    render(scope, snapshot(html))
    await start()
    const late = holdAccess()
    control('save').click()
    await until(late.captured)
    render('new-session', snapshot(html, 'moved'))
    await until(() => !dialog())
    late.release()
    await __wait(60)
    const moved = !(await b.list()).length
    await start()
    await input(control('name'), 'B 的作品')
    await persist(1)
    accountChanged()
    await quit()
    await library()
    const shared =
      list().length === 1 &&
      list()[0].ariaLabel === 'B 的作品' &&
      dialog().textContent.includes('实例保存 · 共享访问')
    switchLibrary('library-a')
    await until(() => !dialog())
    await library()
    const isolated = !!control('empty') && !dialog().innerText.includes('B 的作品')
    await quit()
    switchLibrary('library-b')
    await __wait(60)
    await library()
    await see()
    const first = (await b.list())[0]
    // An independent connection invalidates the view without broadcasting content.
    const second = await b.update({ ...first, title: '另一窗口已保存' })
    await until(() => !control('save') && dialog().innerText.includes('其他窗口'))
    const conflict = !find('.fl-preview') && !control('delete') && !control('name')
    find('.fl-paper button').click()
    await until(() => control('name')?.value === second.title && preview('#vcp-root'))
    const replacement = { ...second, title: '同一版号的另一份备份' }
    const frame = await b.read(second)
    const post = BroadcastChannel.prototype.postMessage
    try {
      BroadcastChannel.prototype.postMessage = () => {}
      await b.remove(second)
    } finally {
      BroadcastChannel.prototype.postMessage = post
    }
    await b.addMany([{ work: replacement, frame }], undefined, {
      revision: __vault.revision('library-b'),
      changes: [],
    })
    await until(() => !control('save') && dialog().innerText.includes('其他窗口'))
    find('.fl-paper button').click()
    await until(() => control('name')?.value === replacement.title && preview('#vcp-root'))
    const restored = !!control('delete') && !control('confirm-delete')
    await b.remove((await b.list())[0])
    await until(() => dialog().innerText.includes('已从作品库删除'))
    const removed = !find('.fl-preview,.fl-inspector') && !control('delete') && !control('save')
    find('.fl-paper button').click()
    await until(() => control('empty'))
    await quit()
    await start()
    await persist(1)
    identity.blocked = true
    control('refresh').click()
    await until(() => !dialog())
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=directory]'))
    const denied = !find('[data-action=collection]') && (await b.list()).length === 1
    a.close()
    b.close()
    return verdict(
      {
        '已识别 Bot 不渲染作品库入口或请求身份': bot,
        切换实例阻止在途保存: reset,
        '切入 Bot 撤销尚未写入的确认': stopped,
        切换会话取消在途存入: moved,
        同一实例切换账号仍可读作品且有共享提示: shared,
        不同实例的作品互不可见: isolated,
        其他窗口修改后不允许旧副本覆盖: conflict,
        同版号回导的作品须重新核对且能打开新详情: restored,
        '其他窗口删除时移除预览、写入口和旧详情': removed,
        '权限撤销时关闭个人库，不删除任何作品': denied,
      },
      { bot, reset, stopped, moved, isolated, conflict, removed, denied },
    )
  }
  async function privacy() {
    const html =
      '<div id="vcp-root" data-private="secret-data"><style>.memo{display:none}.row{background:url(/secret-asset)}</style>' +
      '<style>:root{--card-ink:rgb(23,45,67)}.md\\:grid{color:var(--card-ink);background:url(/secret-mixed)}' +
      '.w-1\\/2{padding-left:17px}.p-2\\.5{padding-top:11px}.md\\:root{padding-right:13px}' +
      '@layer paper{.group{& > .memo-nested{display:none}.md\\:grid{--art:u\\72l(/secret-var);' +
      'background-image:image-set("/secret-set" 1x);padding-bottom:19px}}}</style>' +
      '<div class="group"><span class="memo-nested">secret-note-nested</span>' +
      '<span class="md:grid w-1/2 p-2.5 md:root">排版</span></div><span class="memo-nested">保留同名</span>' +
      '<h2 hidden>secret-heading</h2><div class="memo">secret-note</div><p aria-hidden="true">secret-hint</p>' +
      '<div class="floating" style="position:fixed;inset:0;z-index:2147483647">装饰</div>' +
      '<input type="text" value="secret-form"><textarea>secret-text</textarea><select><option>secret-option</option></select>' +
      '<button onclick="input(\'secret-reply\')">secret-button</button><a href="https://example.invalid/secret-link">说明</a>' +
      '<p>保留的正文</p><div data-folio-bars="件" data-folio-metric="件数"><span data-value="23">样品</span></div>' +
      '<script>parent.postMessage({fixture:"secret-script"},"*")</script></div>'
    let events = 0
    window.addEventListener('message', e => {
      if (e.data?.fixture === 'secret-script') events++
    })
    // CSSOM may serialize background defaults as the CSS keyword "initial".
    // Use a distinct message ID so we can check all stored text, including CSS.
    const messageId = 'privacy-message-4b2978'
    const { identity, methods } = await mount(html, 'settled', 'standard', messageId)
    await until(() => find('.vcp-run button'))
    find('.vcp-run button').click()
    await until(() => events === 1 && menu())
    const frame = find('#mount iframe')
    const before = performance.getEntriesByType('resource').filter(r => r.name.includes('secret-asset')).length
    await start()
    const fixed = preview('.floating').getBoundingClientRect()
    const surface = find('.fl-preview').getBoundingClientRect()
    const isolated =
      fixed.left >= surface.left - 1 && fixed.right <= surface.right + 1 && fixed.bottom <= surface.bottom + 1
    const inert =
      !preview('script,button,iframe,textarea,select,input,[data-folio-reply],[href],[hidden]') &&
      !!preview('p') &&
      control('name').value === '件数'
    await input(control('source-name'), 'secret-session-title')
    control('detach').click()
    await until(() => !control('source-name'))
    await persist(1)
    await until(() => find('.fl-mini')?.shadowRoot?.querySelector('p'))
    const store = await storeFor()
    const work = (await store.list())[0]
    const card = await store.read(work)
    const text = JSON.stringify([work, card])
    const filters = {
      privateDataRemoved: !text.includes('secret-'),
      sessionIdRemoved: !text.includes(scope),
      messageIdRemoved: !text.includes(messageId),
      originRemoved: !work.origin,
      parentRemoved: !work.parent,
      seriesRemoved: !work.series,
      bodyPreserved: card.source.includes('保留的正文'),
      chartValuePreserved: card.source.includes('data-value="23"'),
    }
    const filterFailures = Object.keys(filters).filter(key => !filters[key])
    const filtered = filterFailures.length === 0
    const limited =
      !JSON.stringify([work, __vault.entries('works'), localStorage]).includes('保留的正文') &&
      !(await indexedDB.databases()).some(db => db.name.startsWith('dsh.dsh-folio.collection.')) &&
      __vault.entries('frames').length === 1
    await see()
    const styles = getComputedStyle(preview('.group span'))
    const preserved =
      styles.color === 'rgb(23, 45, 67)' &&
      styles.padding === '11px 13px 19px 17px' &&
      !preview('.group .memo-nested') &&
      preview('.memo-nested')?.textContent === '保留同名'
    const noNetwork =
      before === performance.getEntriesByType('resource').filter(r => r.name.includes('secret-asset')).length
    const original = frame.isConnected && events === 1 && !find('iframe', dialog())
    const pending = methods.length
    identity.offline = true
    control('delete').click()
    await until(() => control('confirm-delete'))
    control('confirm-delete').click()
    await until(() => find('.fl-error') && methods.length > pending)
    const failed = (await store.list()).length === 1 && !!control('confirm-delete')
    identity.offline = false
    control('confirm-delete').click()
    await until(() => control('empty'))
    const removed = !(await store.list()).length
    store.close()
    return verdict(
      {
        '静态预览剔除脚本、控件、动作和隐藏标题': inert,
        固定定位的装饰不越过作品预览遮挡操作区: isolated,
        '写入时净化外链、隐藏字段、来源和非展示数据': filtered,
        '重开后保留转义类名与根变量，嵌套隐藏规则仅移除命中的内容': preserved,
        '搜索索引和 localStorage 不写入卡片正文': limited,
        再次浏览不继承单卡脚本授权也不发起外部请求: original && noNetwork,
        '授权失败的删除不生效，重试后清理副本': failed && removed,
      },
      { inert, filtered, filterFailures, limited, noNetwork, original, events, failed, removed, methods },
    )
  }

  async function retry() {
    const { identity, holdAccess } = await mount(await sample())
    const notice = () => find('dialog.vcp-reuse-notice[open]')
    identity.offline = true
    await start(false)
    await until(() => notice()?.textContent.includes('无法连接 DSH'))
    const denied = (await untouchedStore()) && !dialog()
    find('button:last-child', notice()).click()
    await until(() => !notice())
    identity.offline = false
    // A failed dynamic import must be removed from the client's cache.
    // The first failure above may have loaded the vendor successfully; use
    // a fresh page for the network-specific assertion in COLLECTIONCHUNK.
    __vault.before = ({ request }) => {
      if (request.op === 'list' && request.namespace === 'works') throw Error('DSH 存储暂时不可用')
    }
    try {
      await start(false)
      await until(() => control('retry'))
    } finally {
      __vault.before = null
    }
    const unavailable = dialog().innerText.includes('存储') && !control('save')
    control('retry').click()
    await until(() => control('name'))
    await input(control('name'), '重试保留输入')
    await input(control('tags'), '一，二')
    const attempts = rejectWrite('frames')
    try {
      control('save').click()
      await until(() => find('.fl-error') && !control('save').disabled)
    } finally {
      __vault.before = null
    }
    const store = await storeFor()
    const retryable =
      attempts() === 1 &&
      !__vault.entries('frames').length &&
      control('name').value === '重试保留输入' &&
      control('tags').value === '一，二' &&
      !(await store.list()).length
    await persist(1)
    const record = (await store.list())[0]
    await quit()
    const late = holdAccess()
    await start(false)
    await until(late.captured)
    find('button:last-child', notice()).click()
    await until(() => !notice())
    late.release()
    await __wait(120)
    const noReopen =
      !notice() && !dialog() && record.title === '重试保留输入' && record.tags.join(',') === '一,二'
    store.close()
    return verdict({
      无法连接实例时不打开作品库: denied,
      实例存储不可用时说明原因并可重试: unavailable,
      '正文写入失败整笔回滚，保留名称和标签': retryable,
      重试成功且关闭后的迟到响应不重新开库: noReopen,
    })
  }
  async function chunk() {
    await mount(await sample())
    await fetch('/__fail-collection-once')
    await start(false)
    const retry = () => find('dialog.vcp-reuse-notice[open] button:first-of-type')
    await until(() => retry()?.textContent === '重试')
    const notOpened = await untouchedStore()
    retry().click()
    await until(() => control('name'))
    const loaded = performance
      .getEntriesByType('resource')
      .some(r => r.name.includes('folio-collection.js?') && r.name.includes('retry=1'))
    return verdict({
      作品库加载失败不读作品: notOpened,
      重试绕过失败模块缓存: loaded && !!preview('#vcp-root'),
    })
  }
  async function seedMany(count) {
    const whale = await sample()
    const { methods } = await mount(whale)
    const store = await storeFor()
    const template = { source: whale, page: false, streaming: false, override: '' }
    for (let i = 0; i < count; i++) {
      const n = i + 1
      await store.add(
        {
          id: n.toString(16).padStart(32, '0'),
          key: 'archive-' + n,
          revision: 1,
          created: n,
          updated: n,
          title: '邮局 ' + n,
          category: '周报 ' + n,
          tags: ['归档 ' + n],
          sourceName: '',
          metrics: ['投递量 · 封'],
          summary: '合计 156 封',
        },
        template,
      )
    }
    store.close()
    return methods
  }
  async function manyPages() {
    const count = 181
    const methods = await seedMany(count)
    const stage = key => find('[data-stage="' + key + '"]')
    const page = () => find('.fls-paper[data-ready] .fl-preview')?.shadowRoot?.getElementById('vcp-root')
    await library()
    await until(() => list().length === 36)
    const selected = () => all('.fl-pick[aria-pressed=true]').length
    for (let i = 0; i < 12; i++) {
      control('pick', list()[i]).click()
      await until(() => selected() === i + 1)
    }
    const remaining = all('.fl-pick:disabled').length
    const stale = []
    const titles = []
    const frameIds = frameReads()
    control('presentation').click()
    await until(page)
    const first = frameIds().length
    stage('start').click()
    await until(() => find('.fl-stage[data-playing]'))
    let max = 0
    for (let i = 0; i < 12; i++) {
      if (i) {
        const prev = page()
        stage('next').click()
        await until(() => page() && !prev.isConnected)
        stale.push(prev)
      }
      titles.push(find('.fls-title strong').textContent)
      max = Math.max(max, all('.fl-stage .fl-preview').length)
    }
    const last = stage('next').disabled
    const reads = frameIds().map(id => parseInt(id, 16))
    stage('end').click()
    await until(() => stage('start'))
    control('back').click()
    await until(() => control('presentation'))
    const retained = selected()
    await quit()
    const expected = Array.from({ length: 12 }, (_, i) => count - i)
    return verdict(
      {
        '181 张作品中选满 12 张，当前页其他作品暂停选择': remaining === 24,
        '只读首张，按顺序逐页读取 12 份正文': first === 1 && reads.join() === expected.join(),
        只挂载一页且翻页后释放旧画面: max === 1 && stale.every(n => !n.isConnected),
        '标题与顺序一致，末页不循环': last && titles.join() === expected.map(n => '邮局 ' + n).join(),
        '退出后保留选择，全程无需模型': retained === 12 && !methods.includes('suggest-revision'),
      },
      { count, remaining, first, max, reads, titles, retained, stale: stale.filter(n => n.isConnected).length },
    )
  }
  async function many() {
    const count = 181
    const methods = await seedMany(count)
    const reads = frameReads()
    const mounted = () => all('.fl-mini').filter(el => el.shadowRoot?.querySelector('#vcp-root'))
    const start = performance.now()
    await library()
    await until(() => list().length === 36 && mounted().length > 0)
    // Wait for visible tiles and any previews prefetched just below them.
    // Match by ID so duplicate reads still fail the count check below.
    const results = find('.fl-results')
    await until(() => {
      const bottom = results.getBoundingClientRect().bottom
      const pending = all('.fl-placeholder', results).some(el => el.getBoundingClientRect().top < bottom)
      const ready = new Set(mounted().map(el => el.closest('.fl-tile').dataset.work))
      return !pending && reads().every(id => ready.has(id))
    })
    const firstMs = Math.round(performance.now() - start)
    const initial = reads().length
    const dom = mounted()
    const firstId = list()[0].dataset.work
    const loading =
      control('count').textContent === String(count) && initial > 0 && initial < 18 && dom.length === initial
    const checks = methods.filter(m => m === 'reuse-access').length
    const facetCount = k => all('[data-library="' + k + '"]').length
    const bounded = facetCount('category') === 19 && facetCount('tag') === 36
    control('more-tags').click()
    await until(() => facetCount('tag') === count)
    control('more-tags').click()
    await until(() => facetCount('tag') === 36)
    const efficient = reads().length === initial
    control('pick', list()[0]).click()
    await until(() => control('pick', list()[0]).ariaPressed === 'true')
    results.scrollTop = results.scrollHeight
    await until(() => mounted().length && dom.every(el => !el.isConnected))
    const offscreen = mounted().length < 18 && !find('.fl-mini', list()[0]) && reads().length < 36
    const atEnd = reads().length
    control('next-page').click()
    await until(() => list()[0]?.dataset.work !== firstId && results.scrollTop === 0 && mounted().length)
    const second = mounted().length
    control('pick', list()[0]).click()
    await until(() => !control('collage').disabled)
    const paged = list().length === 36 && second < 18 && control('pick', list()[0]).textContent === '2'
    const before = reads().length
    await input(control('search'), '没有这样的作品')
    await until(() => control('no-match'))
    const filtered = mounted().length === 0 && reads().length === before
    await input(control('search'), '邮局 181')
    await until(() => list().length === 1 && mounted().length === 1)
    const single =
      reads().length === before + 1 && list()[0].dataset.work === firstId && control('pick').textContent === '1'
    const access = methods.filter(m => m === 'reuse-access').length
    await quit()
    return verdict(
      {
        '181 张作品只列一页且只读取首屏附近的正文': loading,
        '大量标签分类初始折叠，展开和收起不重读缩略图': bounded && efficient,
        '滚动到底部销毁离屏缩略图，未读取整页正文': offscreen,
        '翻页回到顶部，跨页选择保留顺序': paged,
        '无结果时不读正文，唯一结果只匹配一个副本': filtered && single,
        '滚动筛选不额外逐卡复核会话，关闭后回收所有缩略图': checks === access && !mounted().length,
      },
      { count, initial, firstMs, firstMounted: dom.length, atEnd, second, filtered, single, checks, access },
    )
  }
  async function revisit() {
    const opened = []
    const previous = fakeCtx.get
    fakeCtx.get = key =>
      key === 'uiWorkspace'
        ? {
            openSession(id) {
              opened.push(id)
            },
          }
        : previous(key)
    const html = await sample()
    const { identity, render, holdAccess } = await mount(html)
    await start()
    await input(control('source-name'), '同名会话')
    await persist(1)
    await quit()
    const update = () => render('new-session', snapshot(html, 'other'))
    identity.history = { wrong: { title: '同名会话' } }
    update()
    await __wait(60)
    await library()
    await see()
    const missing = !control('visit') && !control('trace')
    identity.history[scope] = { title: '同名会话', projectionValues: { agentPreset: 'aurabot-extension' } }
    update()
    await __wait(80)
    const bot = !control('visit')
    identity.history[scope] = { title: '已经改名' }
    identity.accessBySession = { [scope]: { blocked: true } }
    update()
    await until(() => control('visit'))
    control('visit').click()
    await until(() => find('.fl-error') && !control('visit').disabled)
    const blocked = opened.length === 0 && !!dialog()
    identity.accessBySession[scope] = { libraryId: 'library-c' }
    control('visit').click()
    await __wait(80)
    const mismatch = opened.length === 0 && !!find('.fl-error')
    identity.accessBySession[scope] = { libraryId: identity.libraryId }
    control('visit').click()
    await until(() => !dialog() && opened.length)
    const valid = opened.length === 1 && opened[0] === scope
    await library()
    await see()
    const pending = holdAccess(scope)
    control('visit').click()
    await until(pending.captured)
    const other = await storeFor()
    await other.remove((await other.list())[0])
    await until(() => dialog().innerText.includes('已从作品库删除'))
    pending.release()
    await __wait(100)
    const cancelled =
      opened.length === 1 && !!dialog() && !control('visit') && !control('source-name') && !control('name')
    other.close()
    return verdict({
      没有来源记录时不根据同名标题猜会话: missing,
      '已知 Bot 预设不显示跨会话跳转': bot,
      宿主拒绝来源或实例不匹配时留在库内: blocked && mismatch,
      会话改名后仍能通过标识找到唯一来源: valid,
      来源检查期间其他窗口删除作品会取消跳转并隐藏原信息: cancelled,
    })
  }
  async function cancelWrite() {
    const html = await sample()
    const { holdAccess, render } = await mount(html)
    await start()
    await input(control('name'), '第一张')
    await persist(1)
    await quit()
    render(scope, snapshot(html.replace('小鲸邮局', '另一张周报'), 'another'))
    await until(() => source()?.textContent.includes('另一张周报'))
    await start()
    await input(control('name'), '第二张')
    await persist(2)
    const store = await storeFor()
    const records = await store.list()
    const byTitle = title => list().find(el => el.ariaLabel === title)
    async function cancel(action) {
      await see(byTitle('第一张'))
      if (action === 'save') await input(control('name'), '不应保存')
      else {
        control('delete').click()
        await until(() => control('confirm-delete'))
      }
      const pending = holdAccess()
      control(action).click()
      await until(pending.captured)
      if (action === 'save') control('back').click()
      else
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await until(() => byTitle('第二张'))
      await see(byTitle('第二张'))
      pending.release()
      await __wait(100)
      const unchanged =
        JSON.stringify(await store.list()) === JSON.stringify(records) &&
        control('name')?.value === '第二张' &&
        preview('.delivered strong')?.textContent === '156'
      control('back')?.click()
      await until(() => list().length)
      return unchanged
    }
    const update = await cancel('save')
    const deletion = await cancel('confirm-delete')
    const intent = new AbortController()
    let stopped = false
    __vault.before = ({ request }) => {
      const changes = request.changes || []
      if (
        changes.some(c => c.op === 'delete' && c.namespace === 'works') &&
        changes.some(c => c.op === 'delete' && c.namespace === 'frames')
      )
        intent.abort()
    }
    try {
      await store.remove(records[0], intent.signal)
    } catch (e) {
      stopped = e.message.includes('取消')
    } finally {
      __vault.before = null
    }
    const intact =
      intent.signal.aborted &&
      (await store.list()).length === 2 &&
      (await store.read(records[0])).source.includes('156')
    store.close()
    return verdict({
      '权限检查期间返回取消修改，不打断另一张作品': update,
      '确认删除后在检查期间按 Esc 不删除也不切回图库': deletion,
      '主机提交前取消事务，索引与正文均未删除': stopped && intact,
    })
  }
  Object.assign(additionalScenarios, {
    COLLECTIONCANCEL: cancelWrite,
    COLLECTIONSOURCE: revisit,
    COLLECTION: collection,
    COLLECTIONLIFE: lifecycle,
    COLLECTIONPRIVACY: privacy,
    COLLECTIONRETRY: retry,
    COLLECTIONCHUNK: chunk,
    COLLECTIONMANY: many,
    COLLECTIONSTAGEMANY: manyPages,
  })
}
