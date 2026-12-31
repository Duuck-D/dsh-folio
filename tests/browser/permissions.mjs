/* global __boot, __vault, __wait, captureFiles, fakeCtx, folio, hasCodeNotice, renderMessage, settings, until, verdict */
const find = selector => document.querySelector(selector)

function connection(request) {
  const listeners = new Map()
  fakeCtx.on = (type, callback) => {
    listeners.set(type, callback)
    return () => listeners.delete(type)
  }
  fakeCtx.connection = {
    rpc: {
      async call(namespace, method, input, signal) {
        if (namespace !== '/dsh-folio') throw Error('请求了错误的插件')
        if (method === 'reuse-access') return { value: { libraryId: 'library-a', blocked: false } }
        if (method.startsWith('vault-')) return __vault.rpc(method, input, { libraryId: 'library-a' }, signal)
        return { value: await request(method, input) }
      },
    },
  }
  return event => listeners.get(event)?.()
}

// Mouse events come from the isolated Chrome runner. Synthetic clicks alone
// are useful for asserting rejection, but cannot exercise the positive path.
async function click(target) {
  target.scrollIntoView({ block: 'center', behavior: 'instant' })
  await new Promise(resolve => {
    window.__nextReplyClick = () => {
      delete window.__nextReplyClick
      const rect = target.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    window.__replyClickDone = () => {
      delete window.__replyClickDone
      resolve()
    }
  })
  await __wait(30)
}

export async function REPLYCONFIRM() {
  const checks = {}
  const emit = connection(async method => {
    if (method === 'get-state') return { render: true, aesthetic: false }
    throw Error('意外请求 ' + method)
  })
  const sent = []
  const box = document.body.appendChild(document.createElement('div'))
  box.dataset.composerCard = ''
  box.innerHTML = '<textarea data-composer-input></textarea><button aria-label="发送" disabled>发送</button>'
  const input = box.querySelector('textarea')
  const send = box.querySelector('button')
  input.oninput = () => {
    send.disabled = !input.value
  }
  send.onclick = () => {
    sent.push(input.value)
    input.value = ''
    send.disabled = true
  }
  await __boot()
  const files = captureFiles()
  const risk = () => find('[data-folio-risk]')?.textContent || ''
  const show = async (label, content) => {
    renderMessage('<div id="vcp-root"><h2>' + label + '</h2>' + content + '</div>', 'settled')
    await until(() => folio('h2')?.textContent === label)
  }
  await show('内联绘图', '<svg><rect fill="url(#color)" width="8" height="8"/></svg>')
  checks['内联图形不误报网络请求'] = !risk()
  await show('链接', '<a href="' + location.origin + '/plugin/LICENSE">查看许可</a>')
  checks['仅有链接时提示点击访问，不误报自动联网'] =
    risk().includes('点击外部链接') && !risk().includes('自动联网')
  await show('图片', '<img src="/plugin/icon.svg" alt="示例">')
  checks['含外部图片时提示自动联网'] =
    risk().includes('自动联网') && find('[data-action=html]').title.includes('自动联网')
  const message =
    '<div id="vcp-root"><h2>静态选择</h2><button onclick="input(\'请确认这个文字\')">下一步</button>' +
    '<input type="text"><input type="password"><input type="checkbox"></div>'
  renderMessage(message, 'settled')
  const shortcut = () => folio('[data-folio-reply]')
  const approval = () => find('.vcp-confirm p')
  const confirm = () => find('.vcp-confirm button:last-child')
  await until(shortcut)
  folio('[type=text]').value = '合成备注'
  folio('[type=password]').value = '测试密码'
  folio('[type=checkbox]').checked = true
  checks['表单导出前显示当前输入值和勾选状态提示'] =
    risk().includes('输入值') && risk().includes('勾选') && find('[data-action=html]').title.includes('输入值')
  find('[data-action=html]').click()
  await until(() => files.length)
  const raw = await files[0].blob.text()
  const doc = new DOMParser().parseFromString(raw, 'text/html')
  checks['静态导出保留备注和选项、清除密码及回复动作'] =
    doc.querySelector('[type=text]')?.value === '合成备注' &&
    doc.querySelector('[type=checkbox]')?.checked &&
    !raw.includes('测试密码') &&
    !doc.querySelector('[data-folio-reply],[onclick]') &&
    hasCodeNotice(doc)

  shortcut().click()
  await __wait(50)
  checks['脚本点击不能代替用户请求快捷回复'] = !approval() && !input.value && !sent.length
  await click(shortcut())
  await until(approval)
  checks['静态卡显示实际发送文字，确认前不写入'] =
    approval().textContent === '请确认这个文字' && !input.value && !sent.length
  confirm().click()
  await __wait(150)
  checks['合成事件无法确认'] = !!approval() && !input.value && !sent.length
  await click(find('.vcp-confirm button:first-child'))
  checks['取消不写入、不发送'] = !approval() && !input.value && !sent.length
  input.value = '已有草稿'
  input.oninput()
  await click(shortcut())
  await click(confirm())
  checks['草稿不会被覆盖或发出'] =
    input.value === '已有草稿' && !sent.length && !!find('.vcp-confirm [role=alert]')
  input.value = ''
  input.oninput()
  const attachment = box.appendChild(document.createElement('span'))
  attachment.dataset.attachmentId = 'demo'
  await click(confirm())
  checks['已有附件时停止发送'] = !input.value && !sent.length && !!approval()
  attachment.remove()
  await click(confirm())
  await until(() => sent.length)
  checks['重新确认后只发送一次静态回复'] = !approval() && sent.join('|') === '请确认这个文字'

  const interactive =
    '<div id="vcp-root"><h2>交互选择</h2><script>input("交互内容");input("第二请求")</script></div>'
  renderMessage(interactive, 'settled')
  const grant = () => find('.vcp-run button')
  await until(grant)
  grant().click()
  await until(approval)
  checks['交互卡片提示导出含脚本，连续请求不会替换待确认内容'] =
    risk().includes('自动联网') &&
    risk().includes('脚本') &&
    risk().includes('隔离框') &&
    approval().textContent === '交互内容' &&
    sent.length === 1
  emit('connection/reset')
  await until(
    () => !approval() && !find('#mount iframe') && find('#dsh-folio-toggle')?.dataset.active === 'true',
  )
  renderMessage(interactive, 'settled')
  await until(grant)
  checks['断开后撤销单卡脚本授权及待确认回复'] = !approval() && !find('#mount iframe') && sent.length === 1
  grant().click()
  await until(approval)
  await click(confirm())
  await until(() => sent.length === 2)
  checks['交互卡片重新授权和确认后只发出第一条内容'] =
    !approval() && sent.join('|') === '请确认这个文字|交互内容'
  return verdict(checks, { sent })
}

export async function SESSIONPROFILE() {
  const checks = {}
  const messages = []
  const changes = []
  const renderKey = 'dsh.dsh-folio.render'
  const aestheticKey = 'dsh.dsh-folio.aesthetic'
  localStorage.setItem(renderKey, '1')
  localStorage.setItem(aestheticKey, '1')
  const cache = JSON.stringify(localStorage)
  const host = { render: true, aesthetic: false, preferredStyle: '', styleLabel: '自由设计' }
  let release,
    offline = false,
    enabled = false
  const first = new Promise(resolve => {
    release = resolve
  })
  const emit = connection(async (method, input) => {
    messages.push(method)
    const mounted = enabled ? ['personal'] : []
    if (method === 'get-state') {
      await first
      if (offline) throw Error('测试连接暂不可用')
      return { ...host, fontsRoot: 'shared', extraFonts: mounted }
    }
    if (method === 'list-styles') {
      const { builtins } = await import('/dsh-folio/vendor/vcp-themes.js')
      return {
        styles: [
          {
            slug: 'studio-example',
            name: '编辑部',
            scene: '测试风格',
            custom: true,
            visual: builtins['linear-dark'],
            fontCats: { title: [], body: [], subtitle: [], deco: [] },
          },
        ],
      }
    }
    if (method === 'set-style') {
      if (input.style !== 'studio-example' || input.activate !== true) throw Error('风格选择错误')
      return Object.assign(host, { preferredStyle: input.style, styleLabel: '编辑部', aesthetic: true })
    }
    if (method === 'font-aliases' || method === 'list-fonts')
      return { mounted, extraFonts: mounted, fontsRoot: 'shared', fonts: [], aliasMap: {}, installed: {} }
    if (method === 'add-fonts-root' || method === 'remove-fonts-root') {
      changes.push({ method, input })
      enabled = method === 'add-fonts-root'
      return {}
    }
    throw Error('意外请求 ' + method)
  })
  await __boot()
  await until(() => messages.includes('get-state'))
  const active = () => find('#dsh-folio-toggle')?.dataset.active
  const sw = await settings()
  await until(() => sw('渲染 HTML'))
  checks['等待读取实例偏好时，旧缓存不能提前启用渲染'] =
    active() === 'false' && sw('渲染 HTML').ariaChecked === 'false'
  release()
  await until(() => active() === 'true' && sw('渲染 HTML').ariaChecked === 'true')
  checks['读取到的美学开关覆盖旧缓存'] = sw('美学注入').ariaChecked === 'false'
  find('.vcp-browse').click()
  const style = () => find('.aes-style[data-slug=studio-example]')
  await until(style)
  style().click()
  await until(() => find('.aes-footbar .aes-btn-primary')?.textContent === '应用风格')
  find('.aes-footbar .aes-btn-primary').click()
  await until(() => find('.aes-footbar .aes-btn-primary')?.textContent === '已应用')
  checks['使用实例保存的风格，并将选择写回实例'] =
    host.aesthetic &&
    host.preferredStyle === 'studio-example' &&
    find('.aes-state').textContent.includes('编辑部')
  find('[aria-label=字体管理]').click()
  const fonts = () => find('.aes-fonts button[aria-pressed]:not(:disabled)')
  await until(fonts)
  const description = find('.aes-fonts').textContent
  checks['自备字体仅可启用固定目录，并提示同实例共享、管理员目录及导出限制'] =
    description.includes('$DSH_HOME/storages/dsh-folio/fonts/') &&
    !find('.aes-path input') &&
    description.includes('共享') &&
    description.includes('管理员') &&
    description.includes('不会嵌入')
  checks['自备字体默认未启用'] = fonts().ariaPressed === 'false' && fonts().textContent === '启用自备字体'
  fonts().click()
  await until(() => fonts()?.ariaPressed === 'true' && fonts().textContent === '停用自备字体')
  fonts().click()
  await until(() => fonts()?.ariaPressed === 'false')
  checks['启用和停用只传固定目录代号'] =
    changes.map(c => c.method).join(',') === 'add-fonts-root,remove-fonts-root' &&
    changes.every(c => JSON.stringify(c.input) === '{"path":"personal"}')
  find('.aes-op-btn[aria-label=关闭]').click()
  await until(() => !find('.aes-fonts'))
  await settings()
  await until(() => find('.vcp-browse')?.textContent.includes('编辑部'))
  sw('可信模式').click()
  await until(() => sw('可信模式').ariaChecked === 'true')
  const count = messages.length
  emit('account-ui/change')
  await __wait(80)
  checks['平台账户变化不改变当前实例的风格、信任及渲染状态'] =
    messages.length === count &&
    sw('可信模式').ariaChecked === 'true' &&
    active() === 'true' &&
    find('.vcp-browse').textContent.includes('编辑部')
  Object.assign(host, { preferredStyle: 'wire-news', styleLabel: '第二实例', aesthetic: true })
  emit('connection/reset')
  await until(() => find('.vcp-browse')?.textContent.includes('第二实例'))
  checks['换实例重新读取风格并撤销可信模式'] = sw('可信模式').ariaChecked === 'false' && active() === 'true'
  offline = true
  emit('connection/reset')
  await until(() => find('.vcp-pref-problem:not([hidden])'))
  checks['无法读取时停止渲染，提示连接错误并清除前实例风格'] =
    active() === 'false' &&
    sw('渲染 HTML').ariaChecked === 'false' &&
    !find('.vcp-browse').textContent.includes('第二实例')
  checks['不修改旧缓存、无隐式偏好回写或账户请求'] =
    JSON.stringify(localStorage) === cache && !messages.some(m => /account|user|set-state/.test(m))
  return verdict(checks, { messages, changes })
}

export async function VAULTCLIENTS() {
  const checks = {}
  const frame = document.body.appendChild(document.createElement('iframe'))
  const peer = frame.contentWindow
  // A separate module realm without access to this page's tabs or persistent
  // browser storage. All exchanged data must come from the host RPC.
  Object.defineProperty(peer, 'BroadcastChannel', { value: undefined })
  const browserReads = []
  for (const key of ['indexedDB', 'localStorage', 'sessionStorage']) {
    Object.defineProperty(peer, key, {
      get() {
        browserReads.push(key)
        throw Error('不可使用浏览器存储')
      },
    })
  }
  const script = peer.document.createElement('script')
  script.type = 'module'
  script.textContent = 'import { CollectionStore } from "/plugin/lib/core.js"; window.Store=CollectionStore'
  peer.document.head.append(script)
  await until(() => peer.Store)
  const { CollectionStore } = await import('/plugin/lib/core.js')
  const identity = { libraryId: 'library-a' }
  const call = async (method, payload, signal) => (await __vault.rpc(method, payload, identity, signal)).value
  const access = { blocked: false, libraryId: 'library-a', scope: 'weekly' }
  const own = new CollectionStore(call, access, async () => {}, new AbortController().signal)
  const remote = new peer.Store(
    __vault.call(),
    { ...access, scope: 'another-chat' },
    async () => {},
    new peer.AbortController().signal,
  )
  const other = new CollectionStore(
    __vault.call('library-b'),
    { ...access, libraryId: 'library-b' },
    async () => {},
    new AbortController().signal,
  )
  let changes = 0
  remote.subscribe(() => changes++)
  checks['独立客户端开始时均为空'] = !(await own.list()).length && !(await remote.list()).length
  const copy = {
    source: '<div id="vcp-root"><p>跨端正文</p></div>',
    override: '',
    page: false,
    streaming: false,
  }
  const saved = await own.add(
    {
      id: 'a'.repeat(32),
      key: 'copy-main',
      revision: 1,
      created: 1,
      updated: 1,
      title: '周刊',
      category: '',
      tags: [],
      summary: '',
      metrics: [],
      sourceName: '',
    },
    copy,
  )
  const start = __vault.calls.length
  peer.dispatchEvent(new peer.Event('focus'))
  await until(() => changes > 0)
  const [row] = await remote.list()
  const probes = __vault.calls.slice(start)
  checks['重新聚焦时先检查实例修订号，刷新列表不下载作品正文'] =
    probes[0].request.op === 'revision' &&
    probes.every(
      ({ request }) =>
        request.op === 'revision' ||
        (request.op === 'list' && request.namespace === 'works' && !request.values),
    )
  checks['独立客户端其他会话可读取同一实例的标题和正文'] =
    row.title === saved.title && (await remote.read(row)).source === copy.source
  __vault.before = async ({ method }) => {
    if (method !== 'vault-commit') return
    __vault.before = null
    await remote.update({ ...row, title: '另一端的修改' })
  }
  const rejected = await own.update({ ...saved, title: '过期编辑' }).then(
    () => false,
    e => /修改|变化/.test(e.message),
  )
  const [fresh] = await own.list()
  checks['并发提交拒绝旧编辑，并保留另一端已经提交的数据'] =
    rejected && fresh.title === '另一端的修改' && fresh.revision === 2 && __vault.revision() === 2
  __vault.before = async ({ method }) => {
    if (method !== 'vault-commit') return
    __vault.before = null
    identity.libraryId = 'library-b'
  }
  const stale = await own.update({ ...fresh, title: '已切换连接' }).then(
    () => false,
    e => /资料库|切换/.test(e.message),
  )
  checks['切库前发起的写入不能影响原库或新库'] =
    stale &&
    !(await other.list()).length &&
    (await remote.list())[0].title === '另一端的修改' &&
    __vault.revision() === 2 &&
    !__vault.revision('library-b')
  checks['所有写入均指定实例和会话，无浏览器存储依赖'] =
    !browserReads.length &&
    __vault.calls
      .filter(c => c.method === 'vault-commit')
      .every(c => c.expectedLibraryId === 'library-a' && c.sessionId && !('expectedOwner' in c))
  remote.close()
  own.close()
  other.close()
  frame.remove()
  return verdict(checks, { changes, browserReads })
}
