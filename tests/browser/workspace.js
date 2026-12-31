/* global __wait, until, verdict, additionalScenarios */
{
  const { find, all, mount, sample, input, begin, edit, field, close, save, records } = window.__reuseFixture
  const fw = name => find('[data-workspace="' + name + '"]')
  const rv = name => find('[data-revision="' + name + '"]')
  const lib = name => find('[data-library="' + name + '"]')
  const editor = () => find('dialog.vcp-collection[open]')
  const card = () => find('.fw-page .fl-preview')?.shadowRoot?.getElementById('vcp-root')
  const title = () => card()?.querySelector('h2')?.textContent
  const pending = () => find('[data-draft=resume]')
  async function click(button) {
    if (!button || button.disabled) throw Error('控件不可用 ' + editor()?.innerText)
    button.click()
    await __wait(40)
  }
  async function open() {
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=workspace]'))
    find('[data-action=workspace]').click()
    await until(() => !!card() && !!rv('text'))
  }
  async function rename(text) {
    await input(rv('text'), text)
    await click(rv('try'))
    await until(() => title() === text)
    await click(rv('keep'))
  }
  async function moveParagraphs() {
    for (let i = 0; i < 2; i++) {
      await click(fw('insert'))
      await click(fw('add-text'))
    }
    const pair = () => all(':scope > p', card()).slice(-2)
    const sizes = () =>
      pair()
        .map(p => p.style.fontSize)
        .join('/')
    await click(fw('layout'))
    await click(fw('up'))
    // The two paragraphs initially have identical markup. Only the selection moves.
    const identical = pair()[0].hasAttribute('data-revision-focus')
    await click(pair()[0])
    await input(fw('font'), '28px')
    const up = sizes()
    await click(fw('down'))
    await input(fw('font'), '32px')
    const down = sizes()
    await click(rv('undo'))
    await click(rv('undo'))
    const undone = sizes()
    await click(rv('redo'))
    await click(rv('redo'))
    const redone = sizes()

    const prefix = '海湾来信'.repeat(10)
    await click(fw('region'))
    for (const [i, suffix] of ['甲', '乙'].entries()) {
      await click(pair()[i])
      await input(rv('text'), prefix + suffix)
      await click(rv('try'))
      await until(() => pair()[i].textContent === prefix + suffix)
      await click(rv('keep'))
    }
    await click(fw('layout'))
    await click(fw('up'))
    await click(fw('right'))
    const correct = () => {
      const [moved, other] = pair()
      return (
        moved.textContent === prefix + '乙' &&
        moved.style.textAlign === 'right' &&
        other.textContent === prefix + '甲' &&
        !other.style.textAlign &&
        sizes() === '32px/'
      )
    }
    return {
      checks: {
        完全相同的段落上移后选区随之上移: identical && up === '28px/',
        同名段落下移后调整字号不影响另一段: down === '/32px',
        撤销和重做保留段落顺序与样式: undone === '28px/' && redone === '/32px',
        截断后同名的段落上移后仍能独立排版: correct(),
      },
      details: { identical, up, down, undone, redone },
      correct,
    }
  }
  async function workspace() {
    const { methods } = await mount(await sample())
    await open()
    const original = title()
    await click(fw('blank'))
    await until(() => title() === '新卡片')
    await rename('星海纪行')
    await click(fw('layout'))
    await click(fw('center'))
    await input(fw('padding'), '40px')
    await input(fw('font'), '28px')
    const before = card().querySelector('h2').style.fontSize
    await click(rv('undo'))
    const undo = card().querySelector('h2').style.fontSize !== before
    await click(rv('redo'))
    const heading = card().querySelector('h2')
    const design =
      heading.style.fontSize === '28px' &&
      heading.style.textAlign === 'center' &&
      card().style.padding === '40px'
    await click(fw('insert'))
    await click(fw('add-art'))
    const art = rv('region').selectedOptions[0].dataset.kind === 'illustration'
    await click(fw('insert'))
    await click(fw('trend'))
    await input(fw('rows'), '月 1\n月 2')
    const invalid = fw('apply-chart').disabled
    await input(fw('rows'), '月 42\n火 0\n水 18')
    await click(fw('apply-chart'))
    await until(() => card().querySelector('[data-folio-trend]'))
    const chart = rv('region').selectedOptions[0].dataset.kind === 'chart'
    await click(fw('insert'))
    await input(fw('rows'), '月 43\n火 0\n水 19')
    const protectedDraft =
      rv('save').disabled && rv('region').disabled && fw('layout').disabled && fw('add-art').disabled
    await click(lib('close'))
    await open()
    await click(fw('blank'))
    await until(pending)
    await click(pending())
    const table =
      fw('rows')?.value === '月 43\n火 0\n水 19' &&
      rv('save').disabled &&
      fw('apply-chart').textContent.includes('更新图表')
    await click(fw('reset-chart'))
    const reset = fw('rows').value === '月 42\n火 0\n水 18' && !rv('save').disabled
    await input(fw('rows'), '月 44\n火 0\n水 20')
    await click(fw('apply-chart'))
    const moves = await moveParagraphs()
    await click(fw('width-375'))
    const narrow = find('.fw-page .fl-preview').clientWidth
    await click(fw('width-768'))
    const wide = find('.fw-page .fl-preview').clientWidth
    await click(rv('save'))
    await until(() => fw('work') && rv('save').disabled)
    const db = await window.__reuseFixture.storeFor()
    const rows = await db.list()
    const frame = await db.read(rows[0])
    db.close()
    await click(lib('close'))
    await open()
    await click(fw('work'))
    await until(() => title() === '星海纪行')
    return verdict(
      {
        ...moves.checks,
        保存重开后段落顺序与样式保持一致: moves.correct(),
        工作室从示例或空白卡开始: original === '在潮水转向以前' && rows[0]?.title === '星海纪行',
        '排版应用到选中文字，支持撤销和重做': undo && design,
        插入插画和趋势图后自动选区: art && chart,
        '图表待确认时禁止误保存和切换，重新打开可以恢复或放弃输入': protectedDraft && table && reset,
        应用后保存的只有新版图表:
          frame.source.includes('data-value="44"') &&
          !frame.source.includes('data-value="42"') &&
          (frame.source.match(/data-folio-trend=/g) || []).length === 1,
        表格拒绝同名项目并保留零值:
          invalid && frame.source.includes('data-value="0"') && rows[0].metrics.includes('阅读时长 · 分钟'),
        '两种预览保持实际 CSS 宽度': narrow === 375 && wide === 768,
        '持久化不含选区，未自动调用模型':
          rows.length === 1 &&
          !frame.source.includes('data-folio-region') &&
          !methods.includes('suggest-revision'),
      },
      { original, narrow, wide, design, art, chart, invalid, rows, moves: moves.details },
    )
  }
  async function versions() {
    await mount(await sample())
    await open()
    await rename('海湾来信')
    await click(rv('save'))
    await until(() => fw('work') && rv('save').disabled)
    await rename('星海来信')
    await click(rv('save'))
    await until(() => all('[data-workspace=work]').length === 2)
    const count = all('[data-workspace=work]').length
    await click(lib('back'))
    await until(() => lib('view'))
    await click(lib('view'))
    await until(() => lib('history'))
    await click(lib('history'))
    await until(() => all('.fw-pair .fl-preview').length === 2)
    const pair = all('.fw-pair .fl-preview').map(host => host.shadowRoot.querySelector('h2')?.textContent)
    await click(fw('restore'))
    await until(
      () =>
        editor().dataset.page === 'view' &&
        find('.fl-preview')?.shadowRoot.querySelector('h2')?.textContent === '海湾来信',
    )
    await click(lib('back'))
    await until(() => lib('count')?.textContent === '3')
    return verdict(
      {
        设计版本留在同一历史中: count === 2,
        并排核对当前和历史版本: pair.join('/') === '星海来信/海湾来信',
        恢复创建独立第三份作品: all('[data-library=view]').length === 3,
      },
      { count, pair },
    )
  }
  async function drafts() {
    const { switchLibrary } = await mount(await sample())
    await begin()
    await edit(1, 97)
    await close()
    await begin()
    await until(pending)
    const original = field(1).value
    await click(pending())
    const restored = field(1).value
    await save()
    await close()
    const cleared = !Object.keys(sessionStorage).some(k => k.includes('.draft.'))
    await open()
    await input(rv('text'), '尚未预览的文字')
    await click(lib('close'))
    await open()
    await until(pending)
    await click(pending())
    const unfinished =
      rv('text').value === '尚未预览的文字' && rv('save').disabled && title() !== '尚未预览的文字'
    await rename('只属于当前实例')
    await click(lib('close'))
    await open()
    await until(pending)
    const safe = title() !== '只属于当前实例'
    await click(pending())
    const recovered = title()
    await click(lib('close'))
    await open()
    await until(pending)
    await rename('独立的第二张卡')
    await click(rv('save'))
    await until(() => fw('work') && rv('save').disabled)
    await click(fw('note'))
    await until(pending)
    await click(pending())
    await until(() => title() === '只属于当前实例')
    const preserved = title()
    await click(lib('close'))
    switchLibrary('library-b')
    await __wait(100)
    await open()
    const isolated = !pending() && title() !== '只属于当前实例'
    return verdict(
      {
        '期次可选择恢复，保存后清掉草稿':
          original === '52' && restored === '97' && cleared && records().includes('97'),
        '未预览的文字恢复至输入框，不直接套用': unfinished,
        恢复工作室修改须明确点击: safe && recovered === '只属于当前实例',
        '未处置上次的草稿时保存新作品，不删除旧草稿': preserved === '只属于当前实例',
        切换实例看不到草稿: isolated,
      },
      { original, restored, cleared, recovered, isolated },
    )
  }
  async function mobile() {
    await mount(await sample())
    await open()
    const fits = () =>
      ['.fw-shell', '.rv-main', '.fl-body', '.rv-bar', '.rv-side', '.fw-size'].every(s => {
        const node = find(s)
        return node && node.scrollWidth <= node.clientWidth + 1
      })
    const initial = fits()
    await click(fw('toggle'))
    const available = fw('blank').getClientRects().length > 0
    await click(fw('blank'))
    await click(fw('insert'))
    const insert = fits()
    await click(fw('layout'))
    const layout = fits()
    await click(fw('width-768'))
    const wide = fits() && find('.rv-paper').scrollWidth >= 768
    return verdict(
      {
        深色窄屏可选素材和新建卡片: initial && available && insert,
        固定宽度只在画布内部滚动: layout && wide,
      },
      { initial, available, insert, layout, wide },
    )
  }
  async function materials() {
    const { methods } = await mount(await sample())
    await open()
    await click(fw('insert'))
    await click(fw('retain'))
    await until(() => fw('material'))
    const text = fw('material').textContent.includes('潮水转向')
    const opt = rv('region').querySelector('[data-kind=illustration]')
    await input(rv('region'), opt.value)
    await click(fw('retain'))
    await until(() => all('[data-workspace=material]').length === 2)
    await click(fw('blank'))
    await click(fw('materials'))
    const parts = all('[data-workspace=material]')
    await click(parts[0])
    await until(() => card().querySelector('svg'))
    await click(parts[1])
    await until(() => card().textContent.includes('潮水转向'))
    const clean = card().querySelectorAll('svg').length === 1 && !card().textContent.includes('早上六点')
    await click(rv('undo'))
    const undid = !card().textContent.includes('潮水转向') && !!card().querySelector('svg')
    await click(rv('save'))
    await until(() => fw('work') && rv('save').disabled)
    const db = await window.__reuseFixture.storeFor()
    const rows = await db.list()
    const materials = rows.filter(row => row.category === '画页素材')
    db.close()
    return verdict(
      {
        '素材仅保留当前选区，能跨作品插入': text && clean,
        撤销一次只撤销最后插入的文字: undid,
        保存素材不保留来源且不请求模型:
          materials.length === 2 &&
          materials.every(m => !m.origin && !m.designFrom && !m.series) &&
          !methods.includes('suggest-revision'),
      },
      { text, clean, undid },
    )
  }
  Object.assign(additionalScenarios, {
    COLLECTIONFRAGMENTS: materials,
    COLLECTIONWORKSPACE: workspace,
    COLLECTIONWORKSPACEMOBILE: mobile,
    COLLECTIONVERSIONS: versions,
    COLLECTIONDRAFT: drafts,
  })
}
