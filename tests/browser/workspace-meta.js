/* global __vault, until, verdict, additionalScenarios */
{
  const { find, all, mount, sample, input } = window.__reuseFixture
  const rv = name => find('[data-revision="' + name + '"]')
  const work = () => find('[data-workspace=work]')
  const heading = () => find('.fw-page .fl-preview')?.shadowRoot?.querySelector('h2')?.textContent

  async function applyInput() {
    const text = rv('text').value
    rv('try').click()
    await until(() => heading() === text)
    rv('keep').click()
    await until(() => rv('save') && !rv('save').disabled)
  }

  // Load the store in its own browsing context, with its own sessionStorage.
  async function changeMetadata() {
    let peer
    window.__openWorkspacePeer = () => {
      delete window.__openWorkspacePeer
      peer = window.open()
    }
    await until(() => peer)
    try {
      const script = peer.document.createElement('script')
      script.type = 'module'
      script.textContent =
        'import { CollectionStore } from "/plugin/lib/core.js"; window.Store = CollectionStore'
      peer.document.head.append(script)
      await until(() => peer.Store)
      const db = new peer.Store(
        __vault.call(),
        { scope: window.__reuseFixture.scope, libraryId: 'library-a', blocked: false },
        async () => {},
        new peer.AbortController().signal,
      )
      try {
        const [base] = await db.list()
        const frame = await db.read(base)
        const changed = await db.update({ ...base, title: '窗口二改名', tags: ['归档', '来信'] })
        return { changed, frame }
      } finally {
        db.close()
      }
    } finally {
      peer.close()
    }
  }

  additionalScenarios.COLLECTIONWORKSPACEMETA = async () => {
    await mount(await sample())
    find('#dsh-folio-toggle').click()
    await until(() => find('[data-action=workspace]'))
    find('[data-action=workspace]').click()
    await until(() => heading() && rv('text'))
    await input(rv('text'), '原卡标题')
    await applyInput()
    rv('save').click()
    await until(() => work() && rv('save').disabled)
    await input(rv('text'), '草稿标题')
    await applyInput()
    await input(rv('text'), '尚未预览的新标题')
    const { changed, frame } = await changeMetadata()
    await until(() => work()?.textContent.includes(changed.title) && !rv('save'))
    work().click()
    await until(() => find('[data-draft=resume]') && heading())
    const before = heading()
    find('[data-draft=resume]').click()
    await until(() => heading() === '草稿标题')
    const pending = rv('text').value === '尚未预览的新标题' && rv('save').disabled
    await applyInput()
    rv('save').click()
    await until(() => all('[data-workspace=work]').length === 2)
    const db = await window.__reuseFixture.storeFor()
    try {
      const rows = await db.list()
      const original = rows.find(row => row.id === changed.id)
      const copy = rows.find(row => row.id !== changed.id)
      const untouched = JSON.stringify(await db.read(original)) === JSON.stringify(frame)
      const next = await db.read(copy)
      return verdict(
        {
          重开改名作品时先展示原卡: before === '原卡标题',
          恢复草稿保留已应用的修改和未预览输入: pending,
          保存新版不覆盖原卡内容和另一标签页所改名称及标签:
            untouched && JSON.stringify(original) === JSON.stringify(changed),
          新版含草稿修改并沿用最新标签:
            rows.length === 2 &&
            copy.designParent === original.id &&
            copy.tags.join('/') === '归档/来信' &&
            next.source.includes('尚未预览的新标题'),
        },
        { before, pending, untouched, rows },
      )
    } finally {
      db.close()
    }
  }
}
