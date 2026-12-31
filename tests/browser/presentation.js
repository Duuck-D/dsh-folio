/* global __vault, __wait, until, verdict, captureFiles, pixels, additionalScenarios */
{
  const { mount, source, sample, find, all, input, records } = window.__reuseFixture
  const library = name => find('[data-library="' + name + '"]')
  const stage = name => find('[data-stage="' + name + '"]')
  const tile = n => find('.fl-tile[data-issue="' + n + '"] [data-library=pick]')
  const screen = () => find('.fl-stage[data-playing]')
  const paper = () => find('.fls-paper[data-ready]')
  const page = () => paper()?.querySelector('.fl-preview')?.shadowRoot?.getElementById('vcp-root')
  const ready = n => until(() => page()?.dataset.folioIssue === String(n) && !stage('png').disabled)
  const order = () =>
    all('.fls-plan li')
      .map(li => parseInt(li.dataset.work, 16))
      .join(',')
  function press(node, key, options = {}) {
    const event = new KeyboardEvent('keydown', {
      key,
      ...options,
      bubbles: true,
      composed: true,
      cancelable: true,
    })
    node.dispatchEvent(event)
    return event.defaultPrevented
  }
  async function pick(n) {
    tile(n).click()
    await until(() => tile(n)?.ariaPressed === 'true')
  }
  async function open(first) {
    library('presentation').click()
    await ready(first)
  }
  async function begin(first) {
    stage('start').click()
    await until(screen)
    await ready(first)
  }
  // Use the actual store and renderer; each row is a distinct local copy.
  // Seed directly so a test can also exercise a paged and damaged library.
  async function prepare(adapt = html => html, count = 3) {
    const whale = await sample()
    const app = await mount(whale)
    const store = await window.__reuseFixture.storeFor()
    const items = []
    for (let i = 0; i < count; i++) {
      const issue = i + 12
      const html = whale
        .replace('data-folio-issue="12"', 'data-folio-issue="' + issue + '"')
        .replace('data-value="68"', 'data-value="' + (i ? 72 : 68) + '"')
        .replace('data-value="52"', 'data-value="' + (i === 0 ? 52 : i === 1 ? 44 : 90) + '"')
        .replace('data-value="36"', 'data-value="' + (i ? 80 : 36) + '"')
        .replace('data-previous="46"', 'data-previous="' + (i === 0 ? 46 : i === 1 ? 68 : 72) + '"')
        .replace('data-previous="40"', 'data-previous="' + (i === 0 ? 40 : i === 1 ? 52 : 44) + '"')
        .replace('data-previous="32"', 'data-previous="' + (i < 2 ? 32 + 4 * i : 80) + '"')
      const work = {
        id: issue.toString(16).padStart(32, '0'),
        key: 'weekly-' + issue,
        revision: 1,
        created: issue,
        updated: issue,
        title: '小鲸邮局',
        issue,
        category: '投递周报',
        tags: ['海岛'],
        sourceName: '',
        metrics: ['投递量 · 封'],
        summary: '合计 ' + (i === 0 ? 156 : i === 1 ? 196 : 242) + ' 封',
      }
      await store.add(work, { source: adapt(html, issue), override: '', page: false, streaming: false })
      items.push(work)
    }
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=collection]'))
    find('[data-action=collection]').click()
    await until(() => tile(11 + count))
    return { ...app, store, items }
  }

  async function play() {
    const { store, methods } = await prepare()
    const baseline = JSON.stringify(await store.list())
    const old = source().outerHTML + records()
    const blocked = library('presentation').disabled
    await pick(14)
    const minimum = blocked && library('presentation').disabled
    await pick(12)
    await pick(13)
    await open(14)
    const rounded =
      getComputedStyle(page().getRootNode().host).backgroundColor === 'rgba(0, 0, 0, 0)' &&
      getComputedStyle(page()).borderTopLeftRadius === '22px'
    const chosen = order() === '14,12,13' && stage('up').disabled && all('[data-stage=down]')[2].disabled
    const down = press(stage('pick'), 'ArrowDown', { altKey: true })
    await until(() => order() === '12,14,13')
    const followed = document.activeElement.closest('li') === all('.fls-plan li')[1]
    all('[data-stage=up]')[2].click()
    await until(() => order() === '12,13,14')
    await ready(13)
    const bound = page().querySelector('.night b').textContent.includes('多 40 封')
    const sequence =
      bound && down && followed && page().querySelector('.delivered strong').textContent === '196'
    await begin(12)
    // Classic Windows scrollbars occupy part of innerWidth. Match the full
    // usable viewport and check that the stage is anchored at its origin.
    const bounds = screen().getBoundingClientRect()
    const viewport = document.documentElement
    const fallback =
      !document.fullscreenElement &&
      bounds.top === 0 &&
      bounds.left === viewport.clientLeft &&
      screen().offsetWidth === viewport.clientWidth &&
      screen().offsetHeight === viewport.clientHeight &&
      stage('prev').disabled &&
      document.activeElement === find('.fls-view')
    const step = async (key, issue, opts = {}) => {
      const used = press(find('.fls-view'), key, opts)
      await ready(issue)
      return used
    }
    const keys = []
    for (const [key, n] of [
      ['ArrowLeft', 12],
      ['ArrowRight', 13],
      ['ArrowDown', 14],
      ['PageDown', 14],
      ['ArrowUp', 13],
      ['Home', 12],
      ['End', 14],
      ['PageUp', 13],
      [' ', 14],
    ])
      keys.push(await step(key, n))
    keys.push(await step(' ', 13, { shiftKey: true }))
    const skip =
      !press(stage('next'), ' ') &&
      !press(find('.fls-view'), 'ArrowRight', { ctrlKey: true }) &&
      !press(find('.fls-view'), 'Home', { isComposing: true })
    await __wait(60)
    const untouched = skip && page()?.dataset.folioIssue === '13'
    const on =
      stage('motion').ariaPressed === 'true' && getComputedStyle(paper()).animationName === 'folio-stage-in'
    stage('motion').click()
    await until(() => stage('motion')?.ariaPressed === 'false')
    stage('next').click()
    await ready(14)
    const off =
      !screen().hasAttribute('data-motion') &&
      getComputedStyle(paper()).animationName === 'none' &&
      stage('next').disabled
    const exit = press(stage('end'), 'Escape')
    await until(() => stage('start') && !screen())
    const restored =
      exit &&
      document.activeElement === stage('start') &&
      order() === '12,13,14' &&
      stage('motion').ariaPressed === 'false'
    const leave = press(stage('start'), 'Escape')
    await until(() => library('presentation'))
    const selection =
      leave &&
      [12, 13, 14].map(n => tile(n).textContent).join('') === '123' &&
      document.activeElement === library('presentation') &&
      !press(document, 'ArrowRight')
    const stable =
      old === source().outerHTML + records() &&
      baseline === JSON.stringify(await store.list()) &&
      !methods.includes('ai-generate') &&
      !methods.some(n => n.includes('revise'))
    store.close()
    return verdict(
      {
        至少两张才能开始并按点选顺序准备: minimum && chosen,
        圆角作品不露出矩形衬底: rounded,
        '快捷键与按钮重排，焦点跟随移动项并更新读数': sequence,
        '无原生权限时铺满窗口，首屏聚焦并禁用上一页': fallback,
        '方向、翻页、首尾和空格键逐一验证且不会回绕': keys.every(Boolean),
        '控件空格、输入法与浏览器快捷键不触发翻页': untouched,
        切换动效后新页不播放过场: on && off,
        'Esc 分层返回，焦点归还，选择顺序保留并清理按键监听': restored && selection,
        '原卡、期次及存档不变，演示没有模型调用': stable,
      },
      { keys, sequence, selection, restored, methods, on, off, minimum, chosen },
    )
  }
  async function exports() {
    const files = captureFiles()
    const mutate = html =>
      html
        .replace(
          '</style>',
          '@keyframes pulse{from{opacity:.1}to{opacity:.8}}#vcp-root .night{border-top:9px solid #192baa;animation:pulse 1s infinite!important} #vcp-root .night::before{content:"";animation:pulse 3s infinite!important}</style>',
        )
        .replace('<h2>', '<h2 style="animation:pulse 2s infinite!important;transition:opacity 1s!important">')
        .replace(
          '<details>',
          '<img width="8" height="8" alt="示例图像" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="><button onclick="input(1)">不可发送</button><script>window.__stageRan=true</script><details>',
        )
    const { store, items, holdAccess } = await prepare(mutate)
    const before = (await store.read(items[1])).source
    await pick(12)
    await pick(13)
    await open(12)
    await begin(12)
    stage('next').click()
    await ready(13)
    const card = page()
    const still =
      !card.getAnimations({ subtree: true }).length &&
      getComputedStyle(card.querySelector('h2')).animationName === 'none' &&
      getComputedStyle(card.querySelector('.night'), '::before').animationName === 'none' &&
      card.querySelector('img')?.src.startsWith('data:image/png;') &&
      !card.querySelector('button,script,iframe') &&
      !window.__stageRan
    const save = async kind => {
      const count = files.length
      stage(kind).click()
      stage(kind).click()
      await until(() => files.length === count + 1 && !stage(kind).disabled, 9000)
      return files[count]
    }
    const first = await save('png')
    stage('motion').click()
    await until(() => stage('motion').ariaPressed === 'false')
    const second = await save('png')
    const bytes = new Uint8Array(await first.blob.arrayBuffer())
    const frozen = new Uint8Array(await second.blob.arrayBuffer())
    const png = await pixels(first.blob)
    const exact = bytes.length === frozen.length && bytes.every((v, i) => frozen[i] === v)
    const art =
      first.filename.includes('第 13 期') &&
      first.blob.type === 'image/png' &&
      png.width === 1520 &&
      png.read(png.width / 2, 6) === '25,43,170,255'
    card.querySelector('summary').click()
    await until(() => card.querySelector('details[open]'))
    const expanded = await pixels((await save('png')).blob)
    stage('end').click()
    await until(() => stage('html'))
    const doc = await (await save('html')).blob.text()
    const restored = new DOMParser().parseFromString(doc, 'text/html')
    const stable =
      restored.querySelector('.delivered strong')?.textContent === '196' &&
      !!restored.querySelector('details[open]') &&
      !restored.querySelector('script,iframe,button,[data-stage],.fl-stage') &&
      doc.includes('animation:none!important') &&
      !doc.includes('data:image/gif')
    const pending = holdAccess()
    stage('png').click()
    await until(pending.captured)
    stage('prev').click()
    await ready(12)
    pending.release()
    await __wait(90)
    const stale = files.length === 4 && page()?.dataset.folioIssue === '12'
    const immutable = before === (await store.read(items[1])).source && !source().querySelector('details').open
    // Suppress only the local test writer's notification. This also models a
    // browser without BroadcastChannel support.
    const broadcast = BroadcastChannel.prototype.postMessage
    try {
      BroadcastChannel.prototype.postMessage = () => {}
      await store.update({ ...items[0], title: '其他窗口刚改的标题' })
    } finally {
      BroadcastChannel.prototype.postMessage = broadcast
    }
    stage('png').click()
    await until(() => find('.fl-stage .fl-toast')?.textContent.includes('修改或删除'))
    const conflict = files.length === 4
    store.close()
    return verdict(
      {
        '屏蔽原卡动效与操作，内嵌 GIF 取静止帧': still,
        '实际下载 PNG 保留本期图像像素和文件名': art,
        '动效开启与关闭时下载的整张 PNG 逐字节相同': exact,
        '展开回信后导出整张，原卡和库中正文都未修改': expanded.height > png.height && immutable,
        'HTML 保留期次与折叠选择，不含放映控件、脚本和动态图片': stable,
        '下载等待期间切页后丢弃旧请求，重复点击只导出一次': stale,
        未收到跨窗口通知时仍拒绝导出已更新的旧版本: conflict,
      },
      {
        still,
        art,
        exact,
        stable,
        files: files.map(f => f.filename),
        png: [png.width, png.height, expanded.height],
        bytes: bytes.length,
      },
    )
  }

  async function lifecycle() {
    const files = captureFiles()
    const { store, items, holdAccess, switchLibrary } = await prepare(undefined, 38)
    await pick(49)
    await pick(48)
    library('next-page').click()
    await until(() => tile(12))
    await pick(12)
    // Page two contains issues 13 and 12. Let their library thumbnails
    // finish before measuring reads made by the presentation.
    await until(
      () => all('.fl-grid .fl-mini').filter(el => el.shadowRoot?.getElementById('vcp-root')).length === 2,
    )
    const reads = window.__reuseFixture.frameReads()
    await open(49)
    const efficient = reads().length === 1 && order() === '49,48,12'
    await begin(49)
    const first = page()
    stage('next').click()
    await ready(48)
    const lazy = reads().length === 2 && !first.isConnected && all('.fl-stage .fl-preview').length === 1
    // A missing frame must show a retry option and disable export. The
    // first retry should recover without reopening the presentation.
    const missing = __vault.entries('frames').find(row => row.id === items[0].id)
    __vault.remove(missing)
    try {
      stage('next').click()
      await until(() => !!stage('retry'))
    } finally {
      __vault.put(missing)
    }
    const unavailable = stage('png').disabled && !page()
    stage('retry').click()
    await ready(12)
    const recovered = unavailable && !stage('png').disabled && stage('next').disabled
    const pending = holdAccess()
    stage('png').click()
    await until(pending.captured)
    await store.update({ ...items.at(-1), title: '跨窗口的更名' })
    await until(() => library('presentation') && !screen())
    pending.release()
    await __wait(100)
    const invalidated = files.length === 0 && tile(12).ariaPressed === 'true' && !press(document, 'PageDown')
    await open(49)
    await begin(49)
    await store.remove(items[0])
    await until(() => library('presentation') && !screen() && !tile(12))
    const removed = library('count').textContent === '37' && !library('presentation').disabled
    await open(49)
    await begin(49)
    const late = holdAccess()
    stage('png').click()
    await until(late.captured)
    switchLibrary('library-b')
    await until(() => !find('dialog.vcp-collection[open]'))
    late.release()
    await __wait(90)
    const isolated =
      files.length === 0 && !screen() && !press(document, 'ArrowLeft') && !document.fullscreenElement
    store.close()
    return verdict(
      {
        '跨页选择 3 张，只读取第一页演示正文': efficient,
        '翻到下一页释放上一张，只保留一个画面': lazy,
        '缺失正文停用导出，再试时恢复该页': recovered,
        其他窗口修改任一已选作品后停止演示和在途下载: invalidated,
        跨窗口删除时返回库并清理失效选择: removed,
        等待导出时切换实例立即收起并清除快捷键: isolated,
      },
      { reads: reads().length, efficient, lazy, invalidated, removed, isolated },
    )
  }

  async function mobile() {
    const { store } = await prepare((html, issue) =>
      issue === 12 ? html.replace('<details>', '<p style="height:1850px">长卡正文</p><details>') : html,
    )
    const widths = []
    function fit(...selectors) {
      return selectors.every(selector => {
        const el = find(selector)
        const box = el.getBoundingClientRect()
        widths.push([selector, el.clientWidth, el.scrollWidth])
        return box.left >= -1 && box.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1
      })
    }
    await pick(12)
    await pick(13)
    const gallery = fit('.fl-batch')
    await open(12)
    const prepared = fit('.fl-stage', '.fls-plan', '.fls-title', '.fls-controls', '.fls-view')
    const reduced =
      stage('motion').disabled &&
      stage('motion').ariaPressed === 'false' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    await begin(12)
    const view = find('.fls-view')
    const swipe = (x, y) => {
      for (const [type, dx, dy] of [
        ['pointerdown', 0, 0],
        ['pointerup', x, y],
      ])
        view.dispatchEvent(
          new PointerEvent(type, {
            clientX: 180 + dx,
            clientY: 240 + dy,
            pointerId: 2,
            pointerType: 'touch',
            isPrimary: true,
            bubbles: true,
          }),
        )
    }
    await until(() => view.scrollHeight <= view.clientHeight + 1)
    stage('fit').click()
    await until(() => view.scrollHeight > view.clientHeight * 2)
    view.scrollTop = 180
    swipe(-50, 210)
    await __wait(70)
    const scrolling = view.scrollTop === 180 && page().dataset.folioIssue === '12'
    swipe(-145, 8)
    await ready(13)
    const swiped =
      view.scrollTop === 0 &&
      getComputedStyle(paper()).animationName === 'none' &&
      !screen().hasAttribute('data-motion') &&
      stage('next').disabled
    swipe(145, 3)
    await ready(12)
    const touch =
      swiped &&
      stage('prev').disabled &&
      fit('.fl-stage', '.fls-title', '.fls-controls', '.fls-view') &&
      !screen().querySelector('ol')
    stage('next').click()
    await ready(13)
    stage('end').click()
    await until(() => stage('start') && !screen())
    store.close()
    return verdict(
      {
        '手机深色模式下操作栏、排序和预览无横向溢出':
          innerWidth === 375 && matchMedia('(prefers-color-scheme: dark)').matches && gallery && prepared,
        '遵循减少动态效果设置，不能强制开启动效': reduced && swiped,
        '长卡切换宽度可上下滚动，纵向手势不翻页': scrolling,
        '双向轻扫翻页重置滚动位置，首尾按钮状态正确': touch,
        触屏按钮可前进并退出到当前页: page()?.dataset.folioIssue === '13',
      },
      { widths, reduced, scrolling, touch },
    )
  }

  Object.assign(additionalScenarios, {
    COLLECTIONSTAGE: play,
    COLLECTIONSTAGEEXPORT: exports,
    COLLECTIONSTAGELIFE: lifecycle,
    COLLECTIONSTAGEMOBILE: mobile,
  })
}
