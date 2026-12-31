/* global __wait, until, verdict, captureFiles, pixels, whaleArtwork, additionalScenarios */
{
  const {
    find,
    all,
    action,
    item,
    field,
    source,
    sample,
    mount,
    begin,
    directory,
    close,
    input,
    edit,
    save,
    records,
  } = window.__reuseFixture
  const library = () => find('dialog.vcp-collection[open]')
  const tool = (name, root = library()) => find('[data-library="' + name + '"]', root)
  const tile = n => find('.fl-tile[data-issue="' + n + '"]')
  const trend = name => find('[data-trend="' + name + '"]')
  const press = (node, key, altKey = false) => {
    node.focus()
    const event = new KeyboardEvent('keydown', { key, code: key, altKey, bubbles: true, cancelable: true })
    node.dispatchEvent(event)
    return event.defaultPrevented
  }

  // Use actual messages and editions. Nothing gets written directly to the
  // library, so a broken origin, series key or save flow fails these scenarios.
  async function weekly(text, third = true) {
    const app = await mount(text)
    await begin()
    await edit(0, 72)
    await edit(1, 44)
    await edit(2, 80)
    await save()
    if (third) {
      action('continue').click()
      await until(() => field(2)?.value === '80' && !action('continue'))
      await edit(1, 90)
      await save()
    }
    await close()
    return app
  }

  async function leave() {
    tool('close').click()
    await until(() => !library())
  }

  async function collect(issue, { category, tags, branch } = {}) {
    if (library()) await leave()
    await directory()
    const row = () => (branch ? find('.fd-item[data-branch][data-issue="' + issue + '"]') : item(issue))
    await until(() => find('[data-dir=collect]', row()))
    find('[data-dir=collect]', row()).click()
    await until(() => tool('save') && !tool('save').disabled)
    if (category) await input(tool('edit-category'), category)
    if (tags) await input(tool('tags'), tags)
    tool('save').click()
    await until(() => library()?.dataset.page === 'gallery' && tile(issue))
  }

  async function pick(issue) {
    const button = tool('pick', tile(issue))
    button.click()
    await until(() => button.getAttribute('aria-pressed') === 'true')
  }

  async function openTrend(issue) {
    tool('trend', tile(issue)).click()
    await until(() => trend('plot') && trend('table'))
  }

  const rows = () =>
    all('tbody [data-issue]', trend('table')).map(row =>
      [row.dataset.issue, ...all('td', row).map(cell => cell.textContent)].join('|'),
    )
  const path = () => find('svg path', trend('plot')).getAttribute('d')
  async function trends() {
    const { methods } = await weekly(await sample())
    const live = source().outerHTML
    await collect(14)
    await collect(12)
    await openTrend(14)
    const missing = rows()
    const gap =
      missing.join('/') === '12|156 封|—/14|242 封|—' &&
      find('.flt-gap', trend('table'))?.textContent.includes('第 13 期未收录') &&
      (path().match(/M/g) || []).length === 2 &&
      !path().includes('L')
    await collect(13)
    await openTrend(13)
    const totals = rows()
    const metric = trend('metric').selectedOptions[0].textContent
    const sum =
      metric.includes('投递量（封）') &&
      trend('item').value === '' &&
      totals.join('/') === '12|156 封|—/13|196 封|+40 封/14|242 封|+46 封' &&
      (path().match(/L/g) || []).length === 2
    const plot = trend('plot')
    const key = async (name, index, text) => {
      const intercepted = press(plot, name)
      await until(() => plot.getAttribute('aria-valuenow') === String(index))
      return (
        intercepted && document.activeElement === plot && plot.getAttribute('aria-valuetext').includes(text)
      )
    }
    const keyboard =
      (await key('ArrowLeft', 2, '196 封')) &&
      find('.flt-guide', plot).style.left === '50%' &&
      (await key('Home', 1, '156 封')) &&
      (await key('ArrowRight', 2, '+40 封')) &&
      (await key('End', 3, '242 封'))
    await input(trend('item'), '珊瑚岛')
    await until(() => trend('reading').textContent.includes('珊瑚岛'))
    const coral = rows()
    const island = coral.join('/') === '12|52 封|—/13|44 封|-8 封/14|90 封|+46 封'
    const graph = trend('plot')
    const rect = graph.getBoundingClientRect()
    graph.dispatchEvent(
      new PointerEvent('pointerdown', {
        clientX: rect.left + rect.width / 2,
        pointerType: 'touch',
        isPrimary: true,
        bubbles: true,
      }),
    )
    await until(() => graph.getAttribute('aria-valuenow') === '2')
    const touch =
      trend('reading').textContent.includes('44 封') && trend('reading').textContent.includes('-8 封')
    await leave()
    await directory()
    await until(() => find('[data-dir=next]', item(12)))
    find('[data-dir=next]', item(12)).click()
    await until(() => field(0)?.value === '68')
    await edit(0, 2)
    await save()
    await close()
    await collect(13, { branch: true })
    await openTrend(14)
    const branch = trend('branch')
    const main = rows().join('/') === totals.join('/')
    const alternate = [...branch.options].find(option => option.textContent.includes('分支 1'))
    await input(branch, alternate.value)
    await until(() => trend('table') && rows().length === 2)
    const fork = rows()
    return verdict(
      {
        未收录的中间期断线且不跨期计算增减: gap,
        按期号对齐三期投递量并逐期列出变化: sum,
        方向键和首尾键同步读数与辅助说明: keyboard,
        切换单岛后显示同一项目的逐期增减: island,
        触摸图表能定位到中间期及其变化: touch,
        同号分支只共享真实上期且主线不变: main && fork.join('/') === '12|156 封|—/13|90 封|-66 封',
        原卡未改变也未请求模型: source().outerHTML === live && !methods.includes('ai-generate'),
      },
      { missing, metric, totals, coral, fork },
    )
  }

  const image = () => find('.fl-poster img')
  const exportButton = () => find('[data-export=poster]')
  async function rendered(last = '') {
    await until(() => image()?.naturalWidth && image().src !== last && exportButton()?.disabled === false, 9000)
    return image()
  }
  async function poster() {
    const files = captureFiles()
    // A thin coloured border ties the exported pixels to the issue number.
    // The real whale artwork, native chart and disclosure remain unchanged.
    const colours = { 12: '195,40,40', 13: '49,64,195', 14: '15,125,95' }
    const stripes = Object.entries(colours)
      .map(
        ([issue, colour]) =>
          '#vcp-root[data-folio-issue="' + issue + '"] .night { border-top:8px solid rgb(' + colour + ') }',
      )
      .join('\n')
    const { holdAccess } = await weekly((await sample()).replace('</style>', stripes + '</style>'))
    const before = records()
    for (const issue of [12, 13, 14]) await collect(issue)
    const none = tool('collage').disabled
    await pick(14)
    const minimum = none && tool('collage').disabled
    await pick(12)
    await pick(13)
    const selected = [14, 12, 13].map(issue => tile(issue).dataset.work)
    tool('collage').click()
    const first = await rendered()
    const order = () =>
      all('.fl-order > li')
        .map(li => selected.indexOf(li.dataset.work))
        .join('')
    const inspect = async (img, gap) => {
      const png = await pixels(await (await fetch(img.src)).blob())
      const height = (png.height - gap * 2) / 3
      const color = y => png.read(png.width / 2, Math.round(y))
      const bands = [0, 1, 2].map(i =>
        Object.keys(colours).find(n => color((height + gap) * i + 6) === colours[n] + ',255'),
      )
      return { bands: bands.join('/'), gap: color(height + gap / 2), height: png.height }
    }
    const initial = await inspect(first, 32)
    const preserved = minimum && order() === '012' && initial.bands === '14/12/13'
    const moved = press(find('.fl-order [data-move=down]'), 'ArrowDown', true)
    await until(() => order() === '102')
    const followed = () => document.activeElement.closest('li')?.dataset.work === selected[0]
    const down = moved && followed()
    const returned = press(document.activeElement, 'ArrowUp', true)
    await until(() => order() === '012')
    const keyboard = down && returned && followed() && document.activeElement.dataset.move === 'down'
    find('.fl-order li:first-child [data-move=down]').click()
    await until(() => order() === '102')
    find('.fl-order li:last-child [data-move=up]').click()
    await until(() => order() === '120')
    const gap = find('input[aria-label="卡片间距"]')
    await input(gap, '0')
    const flush = await rendered(first.src)
    const sorted = await inspect(flush, 0)
    await input(gap, '27')
    const spaced = await rendered(flush.src)
    const separated = await inspect(spaced, 54)
    const spacing =
      sorted.bands === '12/13/14' &&
      sorted.gap === colours[13] + ',255' &&
      separated.bands === sorted.bands &&
      separated.height === sorted.height + 108 &&
      separated.gap === '255,255,255,255'
    find('input[aria-label="展开折叠内容"]').click()
    const expanded = await rendered(spaced.src)
    const previewBytes = new Uint8Array(await (await fetch(expanded.src)).arrayBuffer())
    exportButton().click()
    await until(() => files.length === 1)
    const file = files[0]
    const bytes = new Uint8Array(await file.blob.arrayBuffer())
    const png = await pixels(file.blob)
    const matches =
      file.filename === '画页长图.png' &&
      file.blob.type === 'image/png' &&
      png.width === expanded.naturalWidth &&
      png.height === expanded.naturalHeight &&
      bytes.length === previewBytes.length &&
      bytes.every((value, i) => value === previewBytes[i])
    const artwork = whaleArtwork(png, (png.height - 2 * 54) / 3)
    await until(() => !exportButton().disabled)
    const pending = holdAccess()
    exportButton().click()
    await until(pending.captured)
    const waiting = exportButton().disabled && files.length === 1
    tool('back').click()
    await until(() => tile(12))
    pending.release()
    await __wait(120)
    const cancelled =
      waiting && files.length === 1 && !image() && all('.fl-pick[aria-pressed=true]').length === 3
    return verdict(
      {
        至少两张并保持实际点选顺序: preserved,
        键盘上移下移后焦点跟随同一作品: keyboard,
        重排改变像素顺序且零间距无缝再调宽留白: spacing,
        展开回信增加图片高度且不改变原卡或已存期次:
          png.height > separated.height && !source().querySelector('details').open && records() === before,
        预览与实际下载的长图逐字节一致: matches,
        长图保留小鲸月亮与海浪: artwork.visible,
        导出等待授权时返回不下载且保留选择: cancelled,
      },
      {
        initial,
        sorted,
        separated,
        artwork,
        exported: [png.width, png.height, bytes.length],
        files: files.length,
      },
    )
  }

  async function staleExport() {
    const files = captureFiles()
    const { holdAccess } = await weekly(await sample(), false)
    await collect(12)
    await collect(13)
    const store = await window.__reuseFixture.storeFor()
    const silent = async action => {
      const post = BroadcastChannel.prototype.postMessage
      try {
        BroadcastChannel.prototype.postMessage = () => {}
        await action()
      } finally {
        BroadcastChannel.prototype.postMessage = post
      }
    }
    try {
      const [first, second] = (await store.list()).sort((a, b) => a.issue - b.issue)
      tool('view', tile(12)).click()
      await until(() => tool('html') && !tool('html').disabled)
      const gate = holdAccess()
      tool('html').click()
      await until(gate.captured)
      await silent(() => store.update({ ...first, title: '另一窗口更新的周报' }))
      gate.release()
      await until(() => files.length || library().textContent.includes('其他窗口'))
      const blocked = !files.length && !tool('name')
      tool('back').click()
      await until(() => tile(12))
      tool('refresh').click()
      await until(() => tile(12).textContent.includes('另一窗口更新的周报'))
      await pick(12)
      await pick(13)
      tool('collage').click()
      await rendered()
      const before = files.length
      await silent(() => store.remove(second))
      exportButton().click()
      await until(() => files.length > before || tile(12))
      const stopped = files.length === before && !tile(13) && !exportButton()
      return verdict(
        {
          单张导出时另一窗口改名且无通知仍会拦截旧文件: blocked,
          长图预览后另一窗口删除作品不会下载旧预览: stopped,
        },
        { blocked, stopped, files: files.length },
      )
    } finally {
      store.close()
    }
  }

  async function mobile() {
    await weekly(await sample(), false)
    await collect(12, { category: '明信片', tags: '海风' })
    await collect(13, { category: '周报', tags: '群岛，投递量' })
    const panel = library()
    const widths = []
    const fit = selectors => {
      const nodes = [panel, find('.fl-body'), ...selectors.map(selector => find(selector))]
      return nodes.every(node => {
        const rect = node.getBoundingClientRect()
        widths.push([node.className, node.clientWidth, node.scrollWidth])
        return (
          rect.width > 0 &&
          rect.left >= -1 &&
          rect.right <= innerWidth + 1 &&
          node.scrollWidth <= node.clientWidth + 1
        )
      })
    }
    const background = getComputedStyle(panel).backgroundColor
    const dark =
      innerWidth === 375 &&
      matchMedia('(prefers-color-scheme:dark)').matches &&
      background
        .match(/\d+/g)
        .slice(0, 3)
        .every(value => Number(value) < 100)
    const gallery = fit(['.fl-gallery', '.fl-bar', '.fl-grid', '.fl-batch'])
    await pick(12)
    tool('filters').click()
    await until(() => find('.fl-filters')?.offsetWidth)
    const filters = fit(['.fl-filters', '.fl-filter-done'])
    const locked = find('.fl-list').inert && find('.fl-filters').contains(document.activeElement)
    press(document.activeElement, 'Escape')
    await until(() => !find('.fl-filters')?.offsetWidth)
    const returned =
      !!find('dialog.vcp-collection[open]') &&
      document.activeElement === tool('filters') &&
      !find('.fl-list').inert
    tool('filters').click()
    await until(() => find('.fl-filters')?.offsetWidth)
    all('[data-library=tag]')
      .find(el => el.textContent === '群岛')
      .click()
    await until(() => !tile(12) && tile(13))
    find('.fl-filter-done').click()
    await until(() => !find('.fl-filters').offsetWidth)
    const filtered = !tile(12) && tool('filters').hasAttribute('data-active')
    await pick(13)
    await openTrend(13)
    const plot = trend('plot')
    const trendFit = fit(['.fl-trend', '.flt-selects', '.flt-figure', '.flt-ledger'])
    const totals = rows()
    press(plot, 'Escape')
    await until(() => tile(13))
    const restored = !tile(12) && !tool('collage').disabled && document.activeElement === tool('search')
    tool('collage').click()
    const output = await rendered()
    const stacked =
      find('.fl-poster').getBoundingClientRect().top >= find('.fl-settings').getBoundingClientRect().bottom - 1
    const joined =
      fit(['.fl-settings', '.fl-poster', '.fl-poster img']) && output.naturalHeight > output.naturalWidth
    tool('back').click()
    await until(() => tile(13))
    find('.fl-count button').click()
    await until(() => tile(12))
    const kept = all('.fl-pick[aria-pressed=true]').length === 2
    return verdict(
      {
        窄屏使用深色且图库和操作栏不超宽: dark && gallery,
        展开筛选面板并按标签筛到一期: filters && filtered,
        '窄屏筛选面板聚焦后按 Esc 先收起面板并还原焦点': locked && returned,
        趋势在窄屏展示两期数据和逐期表格: trendFit && totals.join('/') === '12|156 封|—/13|196 封|+40 封',
        Esc恢复筛选和焦点且可跨筛选拼图: restored,
        设置与长图纵向排列且无横向溢出: stacked && joined,
        返回清空筛选后两张仍选中: kept,
      },
      { background, widths, totals },
    )
  }
  Object.assign(additionalScenarios, {
    COLLECTIONTREND: trends,
    COLLECTIONPOSTER: poster,
    COLLECTIONSTALEEXPORT: staleExport,
    COLLECTIONMOBILE: mobile,
  })
}
