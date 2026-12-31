/* global __vault, until, verdict, additionalScenarios */
{
  const {
    mount,
    sample,
    begin,
    find,
    field,
    preview,
    edit,
    input,
    close,
    records,
    action,
    source,
    menu,
    save,
  } = window.__reuseFixture
  const batch = name => find('[data-batch="' + name + '"]')
  const tool = name => find('[data-library="' + name + '"]')
  const revise = name => find('[data-revision="' + name + '"]')
  const issues = () =>
    JSON.parse(records())
      .map(({ value }) => value)
      .sort((a, b) => a.issue - b.issue)
  const total = () => preview('.delivered strong')?.textContent
  const draft = () => find('[data-draft=resume]')
  async function continuity() {
    const store = await window.__reuseFixture.storeFor()
    const { methods } = await mount(await sample())
    const initial = source().outerHTML
    await begin()
    await edit(0, 72)
    await close()
    await begin()
    await until(draft)
    const noAuto = field(0).value === '68'
    draft().click()
    await until(() => field(0).value === '72')
    const restored =
      noAuto &&
      total() === '160' &&
      !action('also-collect').checked &&
      !__vault.calls.some(c => c.method === 'vault-commit') &&
      !Object.keys(localStorage).length
    action('batch').click()
    await until(() => batch('text'))
    await input(batch('text'), '期号,月牙岛,珊瑚岛,薄荷岛\n13,72,44,80\n15,72,90,80')
    batch('preview').click()
    await until(() => find('.fr-problem')?.textContent.includes('连续'))
    const rejected = !batch('save') && !issues().length
    const csv = '期号,薄荷岛,月牙岛,珊瑚岛\n14,80,72,90\n13,80,72,44'
    await input(batch('text'), csv)
    await close()
    await begin()
    action('batch').click()
    await until(draft)
    draft().click()
    await until(() => batch('text').value === csv)
    batch('preview').click()
    await until(() => total() === '196')
    const first = preview('.night p').textContent.includes('多 40 封') && !issues().length
    find('[data-period="14"]').click()
    await until(() => total() === '242')
    const second = preview('.night p').textContent.includes('多 46 封') && !issues().length
    action('also-collect').click()
    await until(() => action('also-collect').checked)
    batch('save').click()
    batch('save').click()
    await until(() => batch('view') && !batch('view').disabled)
    const [a, b] = issues()
    const copies = await store.list()
    const chain =
      issues().length === 2 &&
      a.issue === 13 &&
      b.issue === 14 &&
      b.parent === a.id &&
      b.series === a.series &&
      !b.branch &&
      copies.length === 2 &&
      copies[0].series === copies[1].series
    batch('view').click()
    await until(() => action('previous'))
    const comparison = !action('previous').disabled && !!action('continue')
    await close()
    await until(menu)
    menu().click()
    await until(() => action('revise'))
    action('revise').click()
    await until(() => revise('manual'))
    revise('manual').click()
    await until(() => revise('text'))
    await input(revise('text'), '月光下的小鲸邮局')
    revise('try').click()
    await until(() => revise('proposal'))
    if (!revise('link').checked) revise('link').click()
    await until(() => revise('link').checked && !revise('save').disabled)
    revise('save').click()
    await until(() => tool('next') && tool('parent'))
    const linked = (await store.list()).find(w => !!w.designFrom)
    await input(tool('parent'), b.id)
    tool('next').click()
    await until(() => field(0) && total() === '242')
    const copied =
      preview('h2').textContent.includes('月光下的小鲸邮局') &&
      preview('h2').textContent.includes('第 15 期') &&
      field(1).value === '90'
    await edit(2, 85)
    action('also-collect').click()
    await until(() => action('also-collect').checked)
    await save(true)
    await until(() => !action('continue').disabled)
    const last = issues()[2]
    const items = await store.list()
    const sorted = items.filter(w => w.series).sort((x, y) => x.issue - y.issue)
    const sequence =
      !!linked &&
      !linked.series &&
      !linked.origin &&
      issues().length === 3 &&
      last.issue === 15 &&
      !last.branch &&
      last.parent === b.id &&
      last.series === a.series &&
      total() === '247' &&
      preview('.night p').textContent.includes('多 5 封') &&
      last.source.includes('月光下的小鲸邮局') &&
      sorted.length === 3 &&
      sorted[2].series === sorted[1].series &&
      sorted[2].parent === sorted[1].key
    await close()
    store.close()
    return verdict(
      {
        草稿需主动恢复且不写入实例和浏览器长期存储: restored,
        非连续期号在保存前阻止: rejected,
        乱序批量导入按各自上一期联动: first && second,
        双击只存一次且同时保留库内系列: chain,
        批量存入后可比较和继续编辑: comparison,
        沿用改版时从选择的期次读取数据: copied,
        设计不重复计入趋势且下一期沿用原系列: sequence,
        原文未改动且手动续作不请求模型: source().outerHTML === initial && !methods.includes('suggest-revision'),
      },
      { issues: issues().map(i => i.issue), copies: sorted.map(i => i.issue) },
    )
  }
  async function mobile() {
    const store = await window.__reuseFixture.storeFor()
    await mount(
      '<div id="vcp-root" data-folio-issue="8"><h2>海岛周报</h2>' +
        '<div data-folio-bars="封" data-folio-aggregate="sum" data-folio-metric="邮量"><span data-value="14">月牙岛</span>' +
        '<span data-value="9">珊瑚岛</span></div><p>合计 <b data-folio-bind="sum">23</b> 封</p></div>',
    )
    await begin()
    action('batch').click()
    await until(() => batch('text'))
    const narrow = () =>
      ['dialog.vcp-reuse', '.fr-layout', '.fr-pane', '.fr-foot'].every(
        key => find(key).scrollWidth <= find(key).clientWidth + 1,
      )
    const fit = narrow()
    const file = find('input[type=file]', find('.fr-pane'))
    const transfer = new DataTransfer()
    const csv = '期号,月牙岛,珊瑚岛\n9,4,0\n10,5,8'
    transfer.items.add(new File([csv], '周报.csv', { type: 'text/csv' }))
    file.files = transfer.files
    file.dispatchEvent(new Event('change', { bubbles: true }))
    await until(() => batch('text').value === csv && !batch('preview').disabled)
    batch('preview').click()
    await until(() => batch('save'))
    const guard = batch('save').disabled && !issues().length
    for (const number of [9, 10]) {
      find('[data-period="' + number + '"]').click()
      await until(() => preview('b')?.textContent === (number === 9 ? '4' : '13'))
      if (!find('.fr-review textarea')?.offsetHeight) action('review').click()
      await until(() => find('.fr-review textarea')?.offsetHeight)
      await input(find('.fr-review textarea'), '海岛周报 · ' + number)
      action('confirm-text').click()
      await until(() => !action('confirm-text'))
    }
    action('also-collect').click()
    await until(() => action('also-collect').checked)
    let writes = 0
    let firstWork, firstFrame
    __vault.before = ({ request }) => {
      const frames = request.changes?.filter(row => row.namespace === 'frames')
      if (!frames?.length) return
      firstFrame = frames[0].value
      firstWork = request.changes.find(row => row.namespace === 'works' && row.id === frames[0].id).metadata
        .work
      writes += frames.length
      throw Error('模拟存储不足')
    }
    try {
      batch('save').click()
      await until(() => batch('retry'))
    } finally {
      __vault.before = null
    }
    const [a, b] = issues()
    const rolled =
      (await store.list()).length === 0 &&
      issues().length === 2 &&
      writes === 2 &&
      !__vault.entries('frames').length &&
      a.source.includes('海岛周报 · 9') &&
      b.source.includes('海岛周报 · 10') &&
      b.parent === a.id
    const intact = records()
    // Another window collects and edits just the first copy before retry.
    await store.add(firstWork, firstFrame)
    const edited = await store.update({ ...firstWork, title: '已归档的周报', tags: ['保留'] })
    batch('retry').click()
    await until(() => !batch('retry') && !batch('view').disabled)
    const copies = await store.list()
    const retry = copies.length === 2 && records() === intact && narrow()
    const kept = copies.find(w => w.id === edited.id)
    const added = copies.find(w => w.origin?.edition === b.id)
    const filled =
      kept?.revision === edited.revision &&
      kept.title === edited.title &&
      kept.tags[0] === '保留' &&
      added?.parent === kept.key &&
      (await store.read(added)).source.includes('海岛周报 · 10')
    store.close()
    return verdict({
      竖屏输入和保存无横向裁切: fit && narrow(),
      旧文案必须逐期核对: guard,
      入库中断时撤回整批库内副本并保留期次: rolled,
      重试收录不重复写入期次: retry,
      另一窗口已收录首期时重试只补齐缺少的副本并保留改名和标签: filled,
    })
  }
  Object.assign(additionalScenarios, { COLLECTIONCONTINUITY: continuity, COLLECTIONCONTINUITYMOBILE: mobile })
}
