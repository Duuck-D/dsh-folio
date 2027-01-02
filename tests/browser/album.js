/* global hasCodeNotice, __vault, __wait, until, verdict, captureFiles, pixels, additionalScenarios */
{
  const { mount, sample, find, all, input, source } = window.__reuseFixture
  const library = name => find('[data-library="' + name + '"]')
  const album = name => find('[data-album="' + name + '"]')
  const tile = n => find('.fl-tile[data-issue="' + n + '"] [data-library=pick]')
  const ready = () => until(() => album('preview') && album('html')?.disabled === false, 10000)
  async function prepare(count = 2, rich = false) {
    const whale = await sample()
    const app = await mount(whale)
    const store = await window.__reuseFixture.storeFor()
    const items = []
    for (let i = 0; i < count; i++) {
      const issue = 12 + i
      const work = {
        id: issue.toString(16).padStart(32, '0'),
        key: 'test-week-' + issue,
        revision: 1,
        created: issue,
        updated: issue,
        issue,
        title: '小鲸邮局',
        category: '分类仅本机',
        tags: ['不分享标签'],
        sourceName: '不分享来源',
        metrics: [],
        summary: '',
      }
      const untrusted =
        '<script>window.__albumSent=true</script><input value="私有表单">' +
        '<img src="https://example.invalid/private.png"><button onclick="input(1)">不能发送</button>'
      // The green stripe is visible in the actual raster only after all three
      // local resources have settled. Nothing relies on the original live DOM.
      const media = rich
        ? '<style>#vcp-root:has(.katex):has(.mermaid svg):has([data-vcp-color-done]) .night{border-top:16px solid rgb(28,162,64)}</style>' +
          '<div data-vcp-preset="wabi_sabi"><p>$$a^2+b^2$$</p>' +
          '<pre class="language-mermaid">graph LR\nA[出发]-->B[投递]\nclick A "https://example.invalid/map"</pre></div>'
        : ''
      // The first item moves to the last chapter before export.
      const longCard = rich && i === 0 ? '<div style="height:5300px"></div>' : ''
      const html = whale
        .replace('data-folio-issue="12"', 'data-folio-issue="' + issue + '"')
        .replace('<details>', () => untrusted + media + longCard + '<details>')
        .replace('data-value="68"', 'data-value="' + (68 + i) + '"')
      await store.add(work, { source: html, override: '', page: false, streaming: false })
      items.push(work)
    }
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=collection]'))
    find('[data-action=collection]').click()
    await until(() => tile(12))
    for (const { issue } of items) {
      if (issue < 14 && !library('album').disabled) throw Error('未选两张时不应允许成册')
      tile(issue).click()
      await until(() => tile(issue)?.ariaPressed === 'true')
    }
    library('album').click()
    await ready()
    return { ...app, store, items }
  }

  async function readPdf(blob) {
    // Verify byte offsets against the actual binary, then decode one JPEG
    // from the PDF. A PDF suffix and a magic number are not enough.
    const binary = new TextDecoder('latin1').decode(await blob.arrayBuffer())
    const offset = Number(binary.match(/startxref\n(\d+)\n%%EOF/)[1])
    const xref = binary.slice(offset).split('\n')
    const rows = xref.slice(3, 3 + Number(xref[1].split(' ')[1]) - 1)
    const valid =
      binary.startsWith('%PDF-1.4') &&
      xref[0] === 'xref' &&
      rows.length === 14 &&
      rows.every((row, i) => binary.startsWith(i + 1 + ' 0 obj\n', Number(row.slice(0, 10))))
    const images = [...binary.matchAll(/\/Filter \/DCTDecode \/Length (\d+) >>\nstream\n/g)]
    const last = [...binary.matchAll(/\/Subtype \/Image \/Width (\d+) \/Height (\d+)/g)].at(-1)
    const first = images[0]
    const start = first.index + first[0].length
    const cover = await pixels(blob.slice(start, start + Number(first[1]), 'image/jpeg'))
    const chapter = images[2]
    const page = chapter.index + chapter[0].length
    const rendered = await pixels(blob.slice(page, page + Number(chapter[1]), 'image/jpeg'))
    const stripe = rendered.read(840, 292).split(',').map(Number)
    const color = cover.read(16, 16).split(',').map(Number)
    return (
      valid &&
      images.length === 4 &&
      Number(last[2]) > 8192 &&
      Number(last[2]) <= 16384 &&
      Number(last[1]) * Number(last[2]) <= 16_000_000 &&
      binary.includes('/Count 4') &&
      binary.includes('/Dest [9 0 R /Fit]') &&
      cover.width === 1680 &&
      cover.height === 2376 &&
      [28, 162, 64].every((v, i) => Math.abs(stripe[i] - v) < 5) &&
      [247, 213, 196].every((v, i) => Math.abs(color[i] - v) < 5)
    )
  }

  async function exports() {
    const files = captureFiles()
    const { store, methods, items } = await prepare(2, true)
    const baseline = JSON.stringify(await store.list())
    const title = '小鲸来信'
    const chapter = '新篇 <海风> & 旧事'
    await input(album('title'), title)
    await input(album('subtitle'), '</p><script>bad()</script>')
    all('.fa-palette button')[2].click()
    await input(album('chapter'), chapter)
    album('chapter').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
    )
    await ready()
    const order = all('[data-album=chapter]')[1].value === chapter && album('preview').src.endsWith('#p4')
    const file = async kind => {
      const count = files.length
      const button = album(kind)
      button.click()
      button.click()
      await until(() => files.length === count + 1 && !!album(kind), 10000)
      return files[count]
    }
    const html = await file('html')
    const text = await html.blob.text()
    const url = URL.createObjectURL(html.blob)
    const frame = document.createElement('iframe')
    frame.src = url
    document.body.append(frame)
    await until(() => frame.contentDocument?.querySelector('.cover'))
    const doc = frame.contentDocument
    const licensed = hasCodeNotice(doc)
    const current = i => doc.querySelector('#p' + i)?.getBoundingClientRect().height > 0
    const safe =
      doc.title === title &&
      doc.querySelector('p').textContent === '</p><script>bad()</script>' &&
      doc.querySelectorAll('section').length === 4 &&
      doc.querySelector('meta[http-equiv]').content.includes("script-src 'none'") &&
      !doc.querySelector('script,button,iframe') &&
      !/private.png|私有表单|不分享来源|不分享标签|分类仅本机|__albumSent/.test(text)
    const rich =
      [...doc.querySelectorAll('.card')].every(
        ({ shadowRoot: root }) =>
          root.querySelector('.katex .katex-html') &&
          root.querySelector('.mermaid svg')?.textContent.includes('投递') &&
          root.querySelector('[data-vcp-color-done]')?.style.getPropertyValue('--vcp-base') &&
          !root.querySelector('.vcp-mermaid-toolbar,a[href],a[target],button,script'),
      ) &&
      !text.includes('example.invalid') &&
      !text.includes('/dsh-folio/') &&
      doc.querySelectorAll('[data-folio-licenses]').length === 1 &&
      (text.match(/data:font\/woff2;base64,/g) || []).length === 20 &&
      (await doc.fonts.load('16px FolioKaTeX_Main')).length > 0
    const begin = current(1) && !current(2)
    doc.querySelector('.cover nav a').click()
    await until(() => current(2))
    const toc = doc.querySelectorAll('.contents li a')
    const indexed = toc[1].querySelector('span').textContent === chapter && toc[1].hash === '#p4'
    toc[0].click()
    await until(() => current(3))
    const card = doc.querySelector('#p3 .card').shadowRoot
    const detail = card.querySelector('details')
    const isolated =
      card.querySelector('#vcp-root').dataset.folioIssue === '13' &&
      !detail.open &&
      card.querySelector('.delivered strong').textContent === '157' &&
      !card.querySelector('input,button,script')
    detail.querySelector('summary').click()
    const opened = detail.open && !source().querySelector('details').open
    doc.querySelector('#p3 nav a[href="#p4"]').click()
    await until(() => current(4))
    const paged = doc.querySelector('#p4 nav span').textContent === '4 / 4'
    frame.remove()
    URL.revokeObjectURL(url)
    album('expanded').click()
    await ready()
    const api = await import('/dsh-folio/vendor/folio-export.js')
    const engine = await import('/dsh-folio/vendor/folio-render.js')
    const pictures = await api.posterCards(
      { items, read: w => store.read(w), engine, signal: new AbortController().signal },
      true,
      () => {},
    )
    const poster = await pixels(
      (await api.posterPng([...pictures.values()], 0, new AbortController().signal)).blob,
    )
    const pngMedia =
      poster.read(Math.round(poster.width / 2), Math.floor((8 * poster.width) / 760)) === '28,162,64,255'
    const pdf = await file('pdf')
    const validPdf =
      pdf.filename === title + '.pdf' && pdf.blob.type === 'application/pdf' && (await readPdf(pdf.blob))
    for (const flag of ['cover', 'numbers', 'contents']) {
      album(flag).click()
      await __wait(30)
    }
    await ready()
    const simple = await (await file('html')).blob.text()
    const optional =
      !/class="(cover|contents)"|<span>1 \/ 2<\/span>/.test(simple) &&
      !simple.includes('&lt;/p&gt;') &&
      /<details[^>]* open/.test(simple)
    library('back').click()
    await until(() => tile(12))
    const stable =
      tile(12).textContent === '2' &&
      baseline === JSON.stringify(await store.list()) &&
      !methods.some(m => /revise|generate/.test(m))
    store.close()
    return verdict(
      {
        导出作品集外层仅有一份完整代码授权和适用范围: licensed,
        按键调序后自定义章节名跟随作品: order && indexed,
        '封面标题及恶意输入只按纯文字展示，正文无外链、脚本、表单和库内私有标签':
          safe && html.filename === title + '.html',
        '独立 HTML 真实打开并依次从封面、目录进入章节，翻页与页码正确': begin && paged,
        '同名 SVG 与图表隔离，展开回信不修改原卡': isolated && opened,
        'HTML 两章内的公式、图表和配色可离线查看，移除图表链接并共享一套授权字体': rich,
        '长图在配色、公式和 Mermaid 就绪后截图': pngMedia,
        'PDF 含四页、可点击目录、有效交叉引用、真实封面与渲染完成的正文像素': validPdf,
        '可移除封面、目录及页码，默认展开折叠内容': optional,
        '导出不调用模型、不改作品，返回后沿用排序': stable && files.length === 3,
      },
      {
        files: files.map(f => [f.filename, f.blob.size]),
        safe,
        rich,
        pngMedia,
        order,
        indexed,
        begin,
        paged,
        opened,
        isolated,
        optional,
        stable,
      },
    )
  }

  async function lifecycle() {
    const files = captureFiles()
    const { store, items, switchLibrary, holdAccess } = await prepare()
    const pause = holdAccess()
    album('pdf').click()
    await until(pause.captured)
    album('cancel').click()
    pause.release()
    await ready()
    const cancelled = !files.length && find('.fa-export').textContent.includes('已取消')
    await input(album('title'), '寄给海岛的信')
    await input(album('subtitle'), '十二月合刊')
    all('.fa-palette button')[1].click()
    album('numbers').click()
    await input(album('chapter'), '来自月牙岛')
    album('down').click()
    await ready()
    const pending = holdAccess()
    album('html').click()
    await until(pending.captured)
    await store.update({ ...items[0], title: '月牙岛来信' })
    await until(() => album('changes') || tile(12))
    pending.release()
    if (!album('changes')) throw Error('更新作品后退出了正在编排的作品集')
    const paused =
      album('changes').textContent.includes('第 2 章') &&
      album('changes').textContent.includes('月牙岛来信') &&
      !album('preview') &&
      album('html').disabled &&
      album('pdf').disabled
    album('accept').click()
    await ready()
    const kept = () =>
      album('title').value === '寄给海岛的信' &&
      album('subtitle').value === '十二月合刊' &&
      all('.fa-palette button')[1].ariaPressed === 'true' &&
      !album('numbers').checked &&
      all('[data-album=chapter]')[1].value === '来自月牙岛'
    const resumed = !files.length && kept() && album('preview').src.endsWith('#p4')
    const post = BroadcastChannel.prototype.postMessage
    try {
      BroadcastChannel.prototype.postMessage = () => {}
      await store.update({ ...items[1], title: '窗口二刚刚改过' })
    } finally {
      BroadcastChannel.prototype.postMessage = post
    }
    album('html').click()
    await until(() => album('changes')?.textContent.includes('窗口二刚刚改过'))
    const stale = !files.length && album('html').disabled && album('pdf').disabled && kept()
    album('accept').click()
    await ready()
    album('html').click()
    await until(() => files.length === 1 && !!album('html'))
    const html = await files[0].blob.text()
    const updated =
      kept() &&
      album('chapter').value.includes('窗口二刚刚改过') &&
      html.includes('十二月合刊') &&
      html.indexOf('窗口二刚刚改过') >= 0 &&
      html.indexOf('窗口二刚刚改过') < html.indexOf('来自月牙岛')
    // A different backup can have identical metadata and revision numbers.
    const restored = (await store.list()).find(w => w.id === items[1].id)
    const frame = await store.read(restored)
    const source = frame.source.replace('data-value="69"', 'data-value="109"')
    if (source === frame.source) throw Error('回导样本正文应有变化')
    try {
      BroadcastChannel.prototype.postMessage = () => {}
      await store.remove(restored)
      await store.addMany([{ work: restored, frame: { ...frame, source } }], undefined, {
        revision: __vault.revision(),
        changes: [],
      })
    } finally {
      BroadcastChannel.prototype.postMessage = post
    }
    album('html').click()
    await until(() => album('changes') || files.length > 1)
    const replaced = !!album('changes') && files.length === 1 && kept() && !album('preview')
    if (replaced) {
      album('accept').click()
      await ready()
    }
    const late = holdAccess()
    album('html').click()
    await until(late.captured)
    switchLibrary('library-b')
    await until(() => !find('dialog.vcp-collection[open]'))
    late.release()
    await __wait(100)
    store.close()
    return verdict(
      {
        '取消准备中的 PDF 后不下载': cancelled,
        '跨窗口改名中止导出并标明具体章节，核对后保留装帧、顺序与自定章名': paused && resumed,
        '丢失跨窗口通知时导出仍检查所有已选作品版本，核对后仅默认章名跟随更新': stale && updated,
        同一版号的正文被替换时暂停旧预览下载并保留编排: replaced,
        身份切换后关闭预览并丢弃迟到下载: files.length === 1 && !album('preview'),
      },
      { files: files.length, cancelled, paused, resumed, stale, updated },
    )
  }
  async function mobile() {
    const { store, items } = await prepare(12)
    await input(album('title'), '小鲸邮局'.repeat(12))
    await input(album('chapter'), '寄给下一座小岛的信'.repeat(12))
    await ready()
    const widths = ['.fl-body', '.fa-grid', '.fa-config', '.fa-config ol', '.fa-preview', '.fa-export'].map(
      s => {
        const node = find(s)
        return [s, node.scrollWidth, node.clientWidth]
      },
    )
    const settings =
      all('[data-album=chapter]').length === 12 &&
      find('.fa-config ol').scrollHeight > find('.fa-config ol').clientHeight
    const preview = album('preview').getBoundingClientRect()
    await store.remove(items[11])
    await until(() => album('changes')?.textContent.includes('第 12 章'))
    const removed =
      album('changes').textContent.includes('删除') &&
      !album('accept') &&
      !album('preview') &&
      album('html').disabled &&
      album('pdf').disabled &&
      all('[data-album=chapter]').length === 12 &&
      album('title').value === '小鲸邮局'.repeat(12)
    store.close()
    return verdict(
      {
        '手机深色编辑区、预览和导出工具无横向溢出':
          innerWidth === 375 &&
          matchMedia('(prefers-color-scheme: dark)').matches &&
          widths.every(([, w, c]) => w <= c + 1),
        '十二章可独立滚动，保留整页预览空间': settings && preview.height > 320 && preview.right <= innerWidth,
        已删除章节保留原位置并阻止导出: removed,
      },
      { widths, settings, height: preview.height, removed },
    )
  }
  Object.assign(additionalScenarios, {
    COLLECTIONALBUM: exports,
    COLLECTIONALBUMLIFE: lifecycle,
    COLLECTIONALBUMMOBILE: mobile,
  })
}
