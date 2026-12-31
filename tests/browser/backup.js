/* global __vault, __wait, until, verdict, captureFiles, additionalScenarios */
{
  const { find, all, menu, action, mount, sample, scope, edit, input, begin, save, close, records, preview } =
    window.__reuseFixture
  const dialog = () => find('dialog.vcp-collection[open]')
  const control = id => find('[data-library="' + id + '"]', dialog())
  const b = id => find('[data-backup="' + id + '"]', dialog())
  const message = () => find('.fl-backup-status')?.textContent || ''
  const template = id => find('[data-template="' + id + '"]')
  const libraryId = 'library-a'
  const entries = () => ['templates', 'editions', 'stars'].flatMap(name => __vault.entries(name))
  const clearRecords = () => {
    for (const entry of entries()) __vault.remove(entry)
  }
  async function open() {
    if (!dialog()) {
      find('#dsh-folio-toggle').click()
      await until(() => find('[data-action=collection]'))
      find('[data-action=collection]').click()
    }
    await until(() => control('backup'))
    control('backup').click()
    await until(() => b('range'))
  }
  async function quit() {
    control('close').click()
    await until(() => !dialog())
  }
  async function choose(data) {
    const picker = b('file')
    const dt = new DataTransfer()
    dt.items.add(
      new File([typeof data === 'string' ? data : JSON.stringify(data)], 'Folio.json', {
        type: 'application/json',
      }),
    )
    picker.files = dt.files
    picker.dispatchEvent(new Event('change', { bubbles: true }))
    await __wait(30)
    await until(
      () => find('.fl-backup[aria-busy=false]') && (b('preview') || find('.fl-backup-status [role=alert]')),
    )
  }
  async function download(files) {
    const before = files.length
    b('download').click()
    await until(() => files.length > before && !b('download').disabled)
    return JSON.parse(await files.at(-1).blob.text())
  }
  // Allow the initial host request and the lazy collection bundle to load.
  const readyTimeout = 8000
  async function saveIssue(index, value, total, count) {
    await begin()
    await edit(index, value)
    await until(
      () => preview('.delivered strong')?.textContent === total && action('save')?.matches(':enabled'),
    )
    await save(false, readyTimeout)
    if (JSON.parse(records()).length !== count) throw Error('期次未按预期写入 ' + count)
    await close()
  }
  async function fixture() {
    const files = captureFiles()
    const session = await mount(await sample())
    await saveIssue(2, 80, '200', 1)
    await saveIssue(1, 60, '164', 2)
    menu().click()
    await until(() => action('template'))
    action('template').click()
    await until(() => template('name'))
    await input(template('name'), '小鲸模板')
    template('save').click()
    await until(() => template('done'))
    template('done').click()
    await until(() => !find('dialog.vcp-reuse[open]'))
    menu().click()
    await until(() => action('collect'))
    action('collect').click()
    await until(
      () =>
        dialog()?.dataset.page === 'collect' &&
        control('name')?.matches(':enabled') &&
        control('save')?.matches(':enabled') &&
        find('.fl-preview', dialog())?.shadowRoot?.querySelector('#vcp-root'),
      readyTimeout,
    )
    await input(control('name'), '夜航')
    await input(control('edit-category'), '邮局')
    await input(control('tags'), '旅行、插画')
    control('save').click()
    await until(() => control('pick'))
    const store = await window.__reuseFixture.storeFor(libraryId)
    const initial = (await store.list())[0]
    await store.update({ ...initial, title: '月光下的夜航' })
    await until(() => find('article[aria-label="月光下的夜航"]'))
    return { session, store, files }
  }
  async function relatedRecords(store, files, work, frame) {
    const { Library, revisionWork } = await import('/plugin/lib/core.js')
    const library = new Library(__vault.call(), () => {})
    const other = 'other-backup-conversation'
    const access = await library.access(other)
    const original = '<div id="vcp-root" data-folio-issue="1"><h2>海岸来信</h2></div>'
    const card = await library.save(access, {
      id: 'letter-1',
      title: '海岸来信',
      summary: '',
      source: original,
      issue: 1,
    })
    const variation = {
      ...revisionWork(work, '1'.repeat(32), '月牙岛的清晨', Date.now()),
      designParent: work.id,
      designFrom: work.key,
      designOrigin: work.origin,
    }
    const version = await store.add(variation, frame, undefined, work)
    await open()
    const both = await download(files)
    b('links').click()
    b('editions').click()
    await until(() => !b('links').checked && !b('editions').checked)
    const unlinked = await download(files)
    const isolated =
      !JSON.stringify(both).includes(other) &&
      both.editions.length === 3 &&
      new Set(both.editions.map(e => e.scope)).size === 2 &&
      !unlinked.editions.length &&
      unlinked.works.every(
        ({ work }) => !work.designOrigin && !work.designParent && !work.designFrom && !work.origin,
      )
    await quit()
    await library.remove(access, card)
    await store.remove(version)
    await open()
    await choose(both)
    const mixed =
      b('preview')?.textContent.includes('新增 2 条') && b('preview').textContent.includes('相同 4 条')
    b('confirm').click()
    await until(() => message().includes('已恢复 2 条'))
    await library.access(other)
    const restored = (await store.list()).find(w => w.id === version.id)
    const history =
      library.saved(other).length === 1 &&
      library.saved(other)[0].title === '海岸来信' &&
      restored.designFrom === work.key &&
      restored.designParent === work.id &&
      restored.designOrigin.scope === work.origin.scope
    control('back').click()
    await until(() => find('article[aria-label="月牙岛的清晨"]'))
    find('[data-library=view]', find('article[aria-label="月牙岛的清晨"]')).click()
    await until(() => control('detach') && control('history'))
    control('detach').click()
    await until(() => control('detach').checked && !control('save').disabled)
    control('save').click()
    await until(() => control('pick'))
    const items = await store.list()
    const separate = items.find(w => w.id === version.id)
    const detached =
      !separate.designOrigin &&
      !separate.designFrom &&
      !separate.designParent &&
      separate.revision === version.revision + 1 &&
      items.find(w => w.id === work.id).revision === work.revision
    library.reset()
    return { isolated, mixed, history, detached }
  }
  async function backup() {
    const oldKeys = ['templates', 'editions', 'stars'].map(
      kind => 'dsh.dsh-folio.' + kind + '.v1.other-user.another',
    )
    for (const key of oldKeys) localStorage.setItem(key, 'foreignData')
    sessionStorage.setItem('dsh.dsh-folio.draft.v1.secret', 'privateDraft')
    const { store, files, session } = await fixture()
    await open()
    b('measure').click()
    await until(() => b('size'))
    const usage = b('size').textContent.includes('KiB') && !files.length
    const data = await download(files)
    const raw = JSON.stringify(data)
    const filtered =
      !raw.includes(libraryId) &&
      !('account' in data || 'libraryId' in data) &&
      oldKeys.every(key => localStorage.getItem(key) === 'foreignData') &&
      !/foreignData|privateDraft/.test(JSON.stringify(__vault.calls)) &&
      !raw.includes(scope) &&
      !raw.includes('foreignData') &&
      !raw.includes('privateDraft')
    const shape =
      data.format === 'dsh-folio-backup' &&
      data.version === 2 &&
      data.stars.length === 0 &&
      data.works.length === 1 &&
      data.works[0].work.revision === 2 &&
      data.editions.length === 2 &&
      data.editions.some(row => row.record.branch === 1) &&
      data.templates[0]?.name === '小鲸模板'
    const recent = b('recent').textContent !== '暂无记录'
    await choose(data)
    const same = b('preview')?.textContent.includes('相同 4 条') && b('confirm').disabled
    b('cancel').click()
    await quit()
    const [work] = await store.list()
    await store.remove(work)
    clearRecords()
    await open()
    await choose(data)
    const pending =
      b('preview')?.textContent.includes('新增 4 条') && !entries().length && !(await store.list()).length
    b('cancel').click()
    await until(() => !b('confirm'))
    const cancelled = !entries().length && !(await store.list()).length
    await choose(data)
    b('confirm').click()
    b('confirm').click()
    await until(() => message().includes('已恢复 4 条'))
    const [saved] = await store.list()
    const frame = await store.read(saved)
    const works =
      JSON.stringify(saved) === JSON.stringify(work) &&
      saved.tags.join('/') === '旅行/插画' &&
      frame.source.includes('月牙岛')
    const persisted =
      entries().length === 3 &&
      data.editions.every(({ record, scope }) => {
        const value = __vault
          .entries('editions')
          .find(row => row.scope === scope && row.id === record.id)?.value
        return (
          value?.issue === record.issue &&
          value.series === record.series &&
          value.branch === record.branch &&
          value.source.includes('data-folio-bind')
        )
      })
    await choose(data)
    const duplicate = b('preview')?.textContent.includes('相同 4 条') && b('confirm').disabled
    const changed = await store.update({ ...saved, title: '实例更新' })
    await choose(data)
    const conflict =
      b('preview')?.textContent.includes('冲突 1 条') &&
      b('confirm').disabled &&
      (await store.list())[0].revision === changed.revision
    const preview = b('preview')?.textContent
    await quit()
    const related = await relatedRecords(store, files, changed, frame)
    store.close()
    await quit()
    // Import intentionally into another DSH instance. Do not infer a target
    // from the JSON, transfer a draft, or silently overwrite a newer item.
    session.switchLibrary('library-b')
    const existing = { ...data.templates[0], name: '新实例已改名' }
    __vault.put({ namespace: 'templates', id: existing.id, value: existing }, 'library-b')
    const baseline = __vault.revision('library-b')
    await open()
    await choose(data)
    const checked =
      b('preview')?.textContent.includes('新增 3 条 · 相同 0 条 · 冲突 1 条') &&
      __vault.revision('library-b') === baseline
    b('confirm').click()
    await until(() => message().includes('已恢复 3 条'))
    const migrated =
      checked &&
      __vault.entries('templates', 'library-b')[0]?.value.name === existing.name &&
      __vault.entries('works', 'library-b').length === 1 &&
      __vault.entries('frames', 'library-b')[0]?.value.source === frame.source &&
      __vault.entries('editions', 'library-b').length === 2 &&
      __vault.revision('library-b') === baseline + 1 &&
      __vault.entries('templates')[0]?.value.name === '小鲸模板'

    return verdict(
      {
        保留多会话归属且导出可排除设计关联: related.isolated,
        部分恢复只新增缺少的记录且恢复设计关联: related.mixed && related.history,
        解除设计关联保留原卡与独立版本: related.detached,
        可单独统计当前实例的内容大小: usage,
        下载只含实例已存内容且不上传浏览器旧数据: filtered && shape,
        显示最近请求下载时间且未清除时判为相同: recent && same,
        '空库可恢复，确认前和取消后均无写入': pending && cancelled,
        '连续确认后作品标识、版本、标签与静态副本都保留': works,
        '期次恢复到原会话，分支、系列和绑定字段保留': persisted,
        跨实例恢复先核对且只新增不覆盖: migrated,
        '再次导入全部判重，更新过的实例记录不会被覆盖': duplicate && conflict,
      },
      {
        shape,
        filtered,
        recent,
        same,
        pending,
        cancelled,
        works,
        persisted,
        migrated,
        duplicate,
        conflict,
        related,
        preview,
      },
    )
  }
  async function guard() {
    const { store, files, session } = await fixture()
    const { directory, closeDirectory } = window.__reuseFixture
    await quit()
    await directory()
    const star = () => find('.fd-item:not([data-saved]) .fd-star:enabled')
    await until(star)
    star().click()
    await until(() => star()?.ariaPressed === 'true')
    const [mark] = __vault.entries('stars')
    await closeDirectory()
    await open()
    const data = await download(files)
    const originalMark =
      data.stars.length === 1 &&
      data.stars[0].id === mark.id &&
      data.stars[0].scope === mark.scope &&
      !JSON.stringify(data.stars).includes(scope)
    const [work] = await store.list()
    await quit()
    await store.remove(work)
    clearRecords()
    await open()
    await choose('not json')
    const invalid = message().includes('文件有误') && !b('confirm')
    await choose({ ...data, account: 'foreign' })
    const foreign = message().includes('文件有误') && !b('confirm')
    const forged = structuredClone(data)
    forged.editions[0].scope = 'bad.scope'
    await choose(forged)
    const key = message().includes('文件有误') && !entries().length && !(await store.list()).length
    await choose(data)
    const attempts = window.__reuseFixture.rejectWrite('editions')
    const previousRevision = __vault.revision()
    try {
      b('confirm').click()
      await until(() => message().includes('空间不足'))
    } finally {
      __vault.before = null
    }
    const rolled =
      attempts() === 1 &&
      __vault.revision() === previousRevision &&
      !__vault.entries('frames').length &&
      !entries().length &&
      !(await store.list()).length
    await choose(data)
    const stale = data.editions.at(-1)
    const target = { namespace: 'editions', scope: stale.scope, id: stale.record.id }
    const newer = { ...stale.record, title: '其他窗口刚保存的版本' }
    __vault.put({ ...target, value: newer })
    b('confirm').click()
    await until(() => message().includes('已变化'))
    const preserved =
      entries().length === 1 &&
      JSON.stringify(entries()[0].value) === JSON.stringify(newer) &&
      !(await store.list()).length
    __vault.remove(target)
    // Simulate a second device changing the library between the last
    // revision check and the host receiving our multi-namespace commit.
    await choose(data)
    const beforeRace = __vault.revision()
    let namespaces
    __vault.before = ({ request }) => {
      if (!request.changes || namespaces) return
      namespaces = new Set(request.changes.map(change => change.namespace))
      __vault.put(mark)
    }
    try {
      b('confirm').click()
      await until(() => message().includes('服务端资料已变化'))
    } finally {
      __vault.before = null
    }
    const atomic =
      ['frames', 'works', 'templates', 'editions', 'stars'].every(name => namespaces.has(name)) &&
      __vault.revision() === beforeRace + 1 &&
      JSON.stringify(entries()) === JSON.stringify([mark]) &&
      !__vault.entries('frames').length &&
      !(await store.list()).length
    __vault.remove(mark)
    const note = structuredClone(data)
    const html =
      '<div id="vcp-root"><script>window.__backupInjected=1</script><img src="/backup-remotetest" onerror="bad()"><iframe src="/ext"></iframe><h3>保留</h3></div>'
    note.works[0].frame.source = html
    note.templates[0].source = html
    note.editions[0].record.source = html
    await choose(note)
    b('confirm').click()
    await until(() => message().includes('已恢复 5 条'))
    // This restore kept the original metadata but replaced the body. An
    // earlier selection must not be allowed to act on the restored copy.
    const [restored] = await store.list()
    const staleBlocked =
      JSON.stringify(restored) === JSON.stringify(work) &&
      (await store.remove(work).then(
        () => false,
        e => e.message.includes('已被修改或删除'),
      ))
    const payload = JSON.stringify([await store.read(restored), ...entries().map(row => row.value)])
    const safe =
      !/script>|onerror|backup-remotetest|iframe/.test(payload) &&
      payload.includes('保留') &&
      !window.__backupInjected
    await quit()
    await directory()
    await until(() => star()?.ariaPressed === 'true')
    const markRestored = JSON.stringify(__vault.entries('stars')) === JSON.stringify([mark])
    await closeDirectory()
    await store.remove(restored)
    clearRecords()
    await open()
    await choose(data)
    const gate = session.holdAccess()
    b('confirm').click()
    await until(gate.captured)
    session.switchLibrary('library-b')
    await until(() => !dialog())
    gate.release()
    await __wait(100)
    const cancelled =
      !(await store.list()).length &&
      records() === '[]' &&
      !entries().length &&
      __vault.revision('library-b') === 0
    store.close()
    return verdict(
      {
        拒绝错误格式或伪造账户字段: invalid && foreign,
        拒绝伪造的会话存储路径: key,
        期次写入失败时整批星标模板与作品均未提交: rolled,
        同时发生其他写入时仅保留另一设备的星标且不重放旧事务: atomic,
        恢复星标后重新打开会话目录能定位原卡: originalMark && markRestored,
        预览后其他窗口抢先写入时保留新记录并撤销其余写入: preserved,
        旧选择不能删除同一修订号下恢复的不同正文: staleBlocked,
        '作品、期次与模板统一经过静态清理': safe,
        授权期间切换实例取消整批恢复: cancelled,
      },
      {
        invalid,
        foreign,
        key,
        rolled,
        atomic,
        originalMark,
        markRestored,
        preserved,
        staleBlocked,
        safe,
        cancelled,
      },
    )
  }
  async function damagedWorks() {
    const { store, files } = await fixture()
    await quit()
    const [work] = await store.list()
    const frame = await store.read(work)
    const copy = await store.add(
      { ...work, id: 'b'.repeat(32), key: 'another-work', revision: 1, origin: undefined, series: undefined },
      frame,
    )
    await open()
    const original = await download(files)
    await quit()
    const entry = (namespace, id) => __vault.entries(namespace).find(row => row.id === id)
    try {
      const row = entry('works', copy.id)
      __vault.put({ ...row, metadata: { ...row.metadata, check: 'broken' } })
      await open()
      const warning = () => find('.fl-backup [role=alert]')?.textContent || ''
      const warned = warning().includes('1 张作品') && warning().includes('无法读取')
      const data = await download(files)
      const exported = data.works.length === 1 && data.works[0].work.id === work.id && !!warning()
      await quit()
      await store.remove(work)
      await open()
      await choose(original)
      const planned =
        b('preview')?.textContent.includes('新增 1 条 · 相同 3 条 · 冲突 1 条') &&
        (await store.list()).length === 0
      b('confirm').click()
      await until(() => find('.fl-backup[aria-busy=false]') && message().length > 0)
      const restored =
        message().includes('已恢复 1 条') &&
        (await store.list())[0]?.id === work.id &&
        (await store.read(work)).source === frame.source
      const untouched =
        entry('works', copy.id).metadata.check === 'broken' &&
        entry('frames', copy.id).value.source === frame.source
      __vault.remove({ namespace: 'frames', id: work.id })
      b('download').click()
      await until(() => message().includes('缺失或损坏'))
      return verdict({
        全部作品备份前明确显示无法读取的作品数: warned,
        导出可读作品并保留跳过提示: exported,
        损坏索引在恢复预览中算作冲突且不写入: planned,
        跳过损坏记录后仍能恢复缺少的正常作品: restored,
        损坏的索引及其正文未被改写或删除: untouched,
        正文缺失仍阻止下载: files.length === 2,
      })
    } finally {
      store.close()
    }
  }
  async function staleBackup() {
    const { store, files, session } = await fixture()
    const [work] = await store.list()
    const frame = await store.read(work)
    await open()
    // Model a second tab whose browser does not deliver BroadcastChannel events.
    const post = BroadcastChannel.prototype.postMessage
    const silent = async action => {
      try {
        BroadcastChannel.prototype.postMessage = () => {}
        return await action()
      } finally {
        BroadcastChannel.prototype.postMessage = post
      }
    }
    const copy = await silent(() =>
      store.add(
        {
          ...work,
          title: '另一份',
          id: 'c'.repeat(32),
          key: 'other',
          revision: 1,
          origin: undefined,
          series: undefined,
        },
        frame,
      ),
    )
    const idle = () => find('.fl-backup[aria-busy=false]') && message().length > 0
    b('download').click()
    await until(idle)
    const caught =
      !files.length &&
      b('recent').textContent === '暂无记录' &&
      b('range').selectedOptions[0].textContent.includes('（2）') &&
      message().includes('作品库已变化')
    const data = await download(files)
    const complete = data.works.length === 2 && data.works.some(row => row.work.id === copy.id)

    const [current] = __vault.entries('templates')
    const gate = session.holdAccess()
    b('download').click()
    await until(gate.captured)
    __vault.remove(current)
    __vault.put({
      namespace: 'templates',
      id: 'replacement',
      value: { ...current.value, id: 'replacement', name: '新模板' },
    })
    gate.release()
    await until(idle)
    const replaced = files.length === 1 && message().includes('DSH 中的记录已变化')
    const retry = await download(files)

    control('back').click()
    await until(() => find('article[aria-label="月光下的夜航"]'))
    find('[data-library=pick]', find('article[aria-label="月光下的夜航"]')).click()
    await until(() => find('[data-selected=true]'))
    await open()
    await silent(() => store.remove(copy))
    const subset = await download(files)

    // Hold the second access check, after the backup blob is already packed.
    const start = session.holdAccess()
    const before = files.length
    b('download').click()
    await until(start.captured)
    const packed = session.holdAccess()
    start.release()
    await until(packed.captured)
    const newer = { ...frame, source: '<div id="vcp-root"><h3>备份复核稿</h3></div>' }
    try {
      await silent(async () => {
        await store.remove(work)
        await store.addMany([{ work, frame: newer }], undefined, { revision: __vault.revision(), changes: [] })
      })
    } finally {
      packed.release()
    }
    await until(idle)
    const outdated = files.length === before && message().includes('作品库已变化')
    const verified = await download(files)
    store.close()
    return verdict({
      全量备份发现漏掉的新增作品后停止下载并刷新数量: caught,
      重新导出的文件包含两张作品: complete,
      同数量替换模板后需重新核对: replaced && retry.templates[0]?.name === '新模板',
      未选中的作品变化不阻断选择性备份: subset.works.length === 1 && subset.works[0].work.id === work.id,
      打包后同版号正文被替换时停止下载且重试只导出新正文:
        outdated && verified.works.length === 1 && verified.works[0].frame.source === newer.source,
    })
  }
  async function mobile() {
    const { store, files } = await fixture()
    control('pick').click()
    await until(() => find('[data-selected=true]'))
    await open()
    const selected =
      b('range').value === 'selected' &&
      !b('templates').checked &&
      !b('editions').checked &&
      !b('stars').checked
    b('links').click()
    await __wait(20)
    const data = await download(files)
    const work = data.works[0].work
    const detached =
      !work.origin &&
      !work.series &&
      !work.sourceName &&
      !data.editions.length &&
      !data.templates.length &&
      !data.stars.length
    await choose(data)
    const page = find('.fl-backup')
    const fits =
      page.scrollWidth <= page.clientWidth + 1 &&
      all('button', page).every(el => el.getBoundingClientRect().right <= innerWidth)
    b('cancel').click()
    await until(() => !b('confirm'))
    const original = !!(await store.list())[0].origin
    store.close()
    return verdict(
      {
        选择作品后默认只备份所选作品: selected,
        可去除作品来源和系列且不影响实例原作: detached && original,
        '手机上可选择、核对并取消恢复，无横向溢出': fits,
      },
      { selected, detached, original, fits },
    )
  }
  async function parts() {
    const files = captureFiles()
    const session = await mount(await sample())
    const marks = Array.from({ length: 5001 }, (_, i) => ({
      namespace: 'stars',
      id: 'star-' + i.toString(36),
      scope: 'a-1',
      value: true,
    }))
    for (const mark of marks) __vault.put(mark)
    await open()
    b('stars').click()
    await until(() => b('download').disabled)
    b('stars').click()
    await until(() => !b('download').disabled)
    b('download').click()
    const downloads = () => all('[data-backup=part]')
    await until(() => downloads().length === 2 && !b('part').disabled)
    const manual = !files.length
    for (const index of [0, 1]) {
      downloads()[index].click()
      await until(() => files.length === index + 1 && !b('part').disabled)
    }
    const parts = await Promise.all(files.map(async f => JSON.parse(await f.blob.text())))
    const ids = new Set(parts.flatMap(part => part.stars.map(star => star.id)))
    const allIncluded =
      parts[0].stars.length === 5000 &&
      parts[1].stars.length === 1 &&
      parts[0].created === parts[1].created &&
      ids.size === marks.length &&
      marks.every(mark => ids.has(mark.id)) &&
      files.every((f, index) => f.filename.endsWith('-' + (index + 1) + '-of-2.json'))
    await quit()
    session.switchLibrary('library-b')
    await open()
    const last = parts[1]
    await choose({ ...last, stars: [{ ...last.stars[0], id: 'bad.id' }] })
    const malformed = message().includes('文件有误') && !b('confirm') && !__vault.revision('library-b')
    await choose(last)
    const planned = b('preview')?.textContent.includes('新增 1 条') && !__vault.revision('library-b')
    b('confirm').click()
    await until(() => message().includes('已恢复 1 条'))
    const [saved] = __vault.entries('stars', 'library-b')
    await choose(last)
    const restored =
      saved.value === true &&
      saved.id === last.stars[0].id &&
      saved.scope === last.stars[0].scope &&
      b('preview')?.textContent.includes('相同 1 条') &&
      b('confirm').disabled &&
      __vault.revision('library-b') === 1
    return verdict({
      分份前允许排除星标且不自动触发多份下载: manual,
      超过五千条星标逐份下载且数据无重复无遗漏: allIncluded,
      星标标识错误拒绝导入: malformed,
      单份可在其他实例独立恢复并按原会话标识判重: planned && restored,
    })
  }
  Object.assign(additionalScenarios, {
    COLLECTIONBACKUPPARTS: parts,
    COLLECTIONBACKUP: backup,
    COLLECTIONBACKUPMOBILE: mobile,
    COLLECTIONBACKUPGUARD: guard,
    COLLECTIONBACKUPDAMAGED: damagedWorks,
    COLLECTIONBACKUPSTALE: staleBackup,
  })
}
