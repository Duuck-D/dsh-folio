import * as React from 'react'
import { Icon } from '../client/icon.tsx'
import { download } from '../core/tasks.ts'
import { errorText } from '../core/model.ts'
import type { RenderModule } from '../core/ports.ts'
import type { Access } from '../core/reuse.ts'
import {
  createBackup,
  inventory,
  checkSelection,
  payloadSize,
  planRestore,
  restore,
  type RestorePlan,
} from './backup-data.ts'
import type { CollectionStore } from './store.ts'
import type { Work } from './types.ts'
import css from './backup.css'

interface Props {
  access: Access
  engine: RenderModule
  signal: AbortSignal
  authorize(): Promise<void>
  store: CollectionStore
  items: Work[]
  damaged: number
  selected: string[]
  refresh(): Promise<void> | void
}

function size(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KiB'
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MiB'
  return (bytes / 1073741824).toFixed(1) + ' GiB'
}

function RestoreList({ plan }: { plan: RestorePlan }) {
  const fresh = plan.writes.length + plan.works.length
  const conflicts = plan.rows.filter(row => row.state === '冲突').length
  return (
    <div className="fl-backup-list" data-backup="preview">
      <strong>{new Date(plan.created).toLocaleString('zh-CN', { hour12: false })} 的备份</strong>
      <p>
        新增 {fresh} 条 · 相同 {plan.rows.length - fresh - conflicts} 条 · 冲突 {conflicts} 条
      </p>
      <ul tabIndex={0} aria-label="备份清单">
        {plan.rows.map((row, i) => (
          <li key={i}>
            <span>{row.label}</span>
            <b className={row.state === '冲突' ? 'fl-danger' : row.state === '新增' ? 'fl-new' : undefined}>
              {row.state}
            </b>
          </li>
        ))}
      </ul>
      <small>只添加新记录。相同或冲突的内容一律保留 DSH 上的版本。</small>
    </div>
  )
}

export function Backup({ access, engine, signal, authorize, store, items, damaged, selected, refresh }: Props) {
  const [info, update] = React.useState<Awaited<ReturnType<typeof inventory>>>()
  const [loadError, setLoadError] = React.useState('')
  const [recent, mark] = React.useState(0)
  const [payload, setPayload] = React.useState('')
  const [mode, choose] = React.useState(selected.length ? 'selected' : 'all')
  const [linked, link] = React.useState(true)
  const [templates, keepTemplates] = React.useState(!selected.length)
  const [editions, keepEditions] = React.useState(!selected.length)
  const [stars, keepStars] = React.useState(!selected.length)
  const [busy, wait] = React.useState('')
  const [problem, fail] = React.useState('')
  const [status, report] = React.useState('')
  const [plan, preview] = React.useState<RestorePlan>()
  const [bundle, prepare] = React.useState<Awaited<ReturnType<typeof createBackup>>>()
  const [requested, note] = React.useState<number[]>([])
  const file = React.useRef<HTMLInputElement>(null)
  const intent = React.useRef<AbortController>()
  const works = mode === 'all' ? items : mode === 'selected' ? items.filter(w => selected.includes(w.id)) : []
  const templateCount = info?.records.templates.length || 0
  const editionCount = info?.records.editions.length || 0
  const starCount = info?.records.stars.length || 0
  const total =
    works.length + (templates ? templateCount : 0) + (editions ? editionCount : 0) + (stars ? starCount : 0)
  const pending = !!busy
  const fresh = plan ? plan.writes.length + plan.works.length : 0
  React.useLayoutEffect(() => {
    const cancel = () => intent.current?.abort()
    signal.addEventListener('abort', cancel)
    return () => {
      cancel()
      signal.removeEventListener('abort', cancel)
    }
  }, [signal])
  React.useEffect(() => {
    const job = new AbortController()
    const cancel = () => job.abort()
    signal.addEventListener('abort', cancel)
    setPayload('')
    setLoadError('')
    void inventory(store, job.signal).then(
      latest => {
        if (!job.signal.aborted) update(latest)
      },
      error => {
        if (job.signal.aborted) return
        update(undefined)
        setLoadError(errorText(error, '无法读取 DSH 上的备份清单。'))
      },
    )
    return () => {
      cancel()
      signal.removeEventListener('abort', cancel)
    }
  }, [store, items, signal])

  async function run(label: string, action: (s: AbortSignal) => Promise<void>) {
    if (intent.current || !access.libraryId || access.blocked || signal.aborted) return
    const job = (intent.current = new AbortController())
    wait(label)
    fail('')
    report('')
    try {
      await authorize()
      job.signal.throwIfAborted()
      await action(job.signal)
    } catch (e) {
      if (!job.signal.aborted) fail(errorText(e, '操作未完成，请重新尝试。'))
    } finally {
      intent.current = undefined
      if (!job.signal.aborted) wait('')
    }
  }

  function measurePayload() {
    if (!info) return
    void run('正在统计 DSH 上的内容…', async s => {
      try {
        const bytes = await payloadSize(store, items, info.records, s)
        s.throwIfAborted()
        await authorize()
        s.throwIfAborted()
        await checkSelection(store, items, damaged, info.records, info.revision, s)
        s.throwIfAborted()
        setPayload('约 ' + size(bytes))
      } catch (error) {
        if (!s.aborted) await refresh()
        throw error
      }
    })
  }

  function exportFile() {
    if (!info) return
    void run('正在打包…', async s => {
      const records = {
        templates: templates ? info.records.templates : [],
        editions: editions ? info.records.editions : [],
        stars: stars ? info.records.stars : [],
      }
      prepare(undefined)
      note([])
      let result
      try {
        result = await createBackup(store, works, records, linked, s)
        s.throwIfAborted()
        await authorize()
        s.throwIfAborted()
        // Recheck the selected records, including previously empty groups.
        await checkSelection(
          store,
          works,
          mode === 'all' ? damaged : undefined,
          {
            templates: templates ? records.templates : undefined,
            editions: editions ? records.editions : undefined,
            stars: stars ? records.stars : undefined,
          },
          info.revision,
          s,
        )
      } catch (error) {
        if (!s.aborted) await refresh()
        throw error
      }
      s.throwIfAborted()
      if (result.parts.length > 1) {
        prepare(result)
        report('已将 ' + total + ' 条记录分为 ' + result.parts.length + ' 份。请逐份下载并确认文件已保存。')
        return
      }
      const [{ blob }] = result.parts
      download(blob, filename(result.created) + '.json')
      mark(Date.now())
      report('已请求下载 ' + total + ' 条记录，共 ' + size(blob.size) + '。请确认文件已保存。')
    })
  }

  function filename(created: number) {
    return 'Folio-' + new Date(created).toISOString().slice(0, 19).replace(/:/g, '-')
  }

  function downloadPart(index: number) {
    if (!bundle) return
    void run('正在准备下载…', async s => {
      s.throwIfAborted()
      const part = bundle.parts[index]
      const suffix = '-' + (index + 1) + '-of-' + bundle.parts.length
      download(part.blob, filename(bundle.created) + suffix + '.json')
      mark(Date.now())
      if (!requested.includes(index)) note([...requested, index])
      report('已请求下载第 ' + (index + 1) + ' 份。请确认文件已保存。')
    })
  }

  function inspect(input: File) {
    preview(undefined)
    void run('正在核对文件…', async s => {
      const result = await planRestore(store, input, engine, s)
      s.throwIfAborted()
      await authorize()
      s.throwIfAborted()
      preview(result)
    })
  }

  function confirm() {
    if (!plan || !fresh) return
    void run('正在恢复…', async s => {
      await restore(store, plan, s)
      s.throwIfAborted()
      preview(undefined)
      report('已恢复 ' + fresh + ' 条记录，跳过 ' + (plan.rows.length - fresh) + ' 条。')
      await refresh()
    })
  }
  if (!info) {
    return (
      <section className="fl-backup" aria-label="备份与恢复" aria-busy={!loadError}>
        <style>{css}</style>
        {loadError ? (
          <p role="alert">
            {loadError}{' '}
            <button type="button" onClick={() => void refresh()}>
              重试
            </button>
          </p>
        ) : (
          <p role="status">正在读取 DSH 实例的备份清单…</p>
        )}
      </section>
    )
  }
  return (
    <section className="fl-backup" aria-label="备份与恢复" aria-busy={pending}>
      <style>{css}</style>
      <div className="fl-backup-stats">
        <div>
          <small>当前 DSH 实例已保存</small>
          <strong>
            {items.length} 张作品 · {templateCount} 份模板 · {editionCount} 期 · {starCount} 枚星标
          </strong>
          {payload ? (
            <small data-backup="size">画页内容 {payload}</small>
          ) : (
            <button
              className="fl-link"
              type="button"
              disabled={pending}
              data-backup="measure"
              onClick={measurePayload}
            >
              统计画页内容大小
            </button>
          )}
        </div>
        <div>
          <small>上次发起备份（本次打开）</small>
          <strong data-backup="recent">
            {recent ? new Date(recent).toLocaleString('zh-CN', { hour12: false }) : '暂无记录'}
          </strong>
        </div>
        <div>
          <small>单份备份上限</small>
          <strong>64 MiB · 5,000 条</strong>
        </div>
      </div>
      {damaged > 0 && (
        <p role="alert">
          有 {damaged} 张作品的索引无法读取，未计入上方数量，也不会写入备份。DSH 上的记录仍保留。
        </p>
      )}
      {!!info?.damaged && <p role="alert">已跳过 {info.damaged} 条无法读取的期次、模板或星标记录。</p>}
      <div className="fl-backup-columns">
        <section>
          <h2>
            <Icon name="export" size={19} /> 导出备份
          </h2>
          <label>
            作品范围
            <select
              data-backup="range"
              value={mode}
              disabled={pending}
              onChange={e => choose(e.currentTarget.value)}
            >
              <option value="all">
                {damaged ? '可读取的作品' : '全部作品'}（{items.length}）
              </option>
              <option value="selected" disabled={!selected.length}>
                已选作品（{selected.length}）
              </option>
              <option value="none">不含作品</option>
            </select>
          </label>
          <label>
            <input
              data-backup="links"
              type="checkbox"
              checked={linked}
              disabled={pending || !works.length}
              onChange={e => link(e.currentTarget.checked)}
            />
            保留作品的来源、系列和设计版本关联
          </label>
          <label>
            <input
              data-backup="templates"
              type="checkbox"
              checked={templates}
              disabled={pending}
              onChange={e => keepTemplates(e.currentTarget.checked)}
            />
            全部模板（{templateCount}）
          </label>
          <label>
            <input
              data-backup="editions"
              type="checkbox"
              checked={editions}
              disabled={pending}
              onChange={e => keepEditions(e.currentTarget.checked)}
            />
            所有会话的已存期次及分支（{editionCount}）
          </label>
          <label>
            <input
              data-backup="stars"
              type="checkbox"
              checked={stars}
              disabled={pending}
              onChange={e => keepStars(e.currentTarget.checked)}
            />
            所有会话的星标（{starCount}）
          </label>
          <small>
            下载的 JSON
            是明文，可能含作品原文、读数、来源标记和已用样式。星标只保存定位标记。草稿、聊天记录和完整的自定义风格库不在备份中。请妥善保管文件。
          </small>
          <button
            type="button"
            className="fl-main"
            data-backup="download"
            disabled={pending || !total}
            onClick={exportFile}
          >
            导出备份 · {total} 条
          </button>
          {bundle && (
            <div className="fl-backup-list" data-backup="parts">
              <strong>{new Date(bundle.created).toLocaleString('zh-CN', { hour12: false })} 的备份</strong>
              <p>
                共 {bundle.parts.length} 份，已请求下载 {requested.length}{' '}
                份。请保存全部文件，恢复时逐份选择并确认。
              </p>
              <ul aria-label="分份下载">
                {bundle.parts.map((part, i) => (
                  <li key={i}>
                    <button type="button" disabled={pending} data-backup="part" onClick={() => downloadPart(i)}>
                      {requested.includes(i) ? '重新下载' : '下载'}第 {i + 1} 份
                    </button>
                    <span>
                      {part.count} 条 · {size(part.blob.size)}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  prepare(undefined)
                  report('')
                }}
              >
                关闭分份下载
              </button>
            </div>
          )}
        </section>
        <section>
          <h2>
            <Icon name="folder" size={20} /> 从文件恢复
          </h2>
          <p>
            可从其他主机恢复。文件在浏览器中核对，确认后只将新增记录写入当前 DSH
            实例，所有获权用户都能看到。期次和星标保留原会话关联，不会转到当前会话。
          </p>
          <input
            type="file"
            accept=".json,application/json"
            hidden
            ref={file}
            data-backup="file"
            onChange={e => {
              const input = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (input) inspect(input)
            }}
          />
          <button type="button" data-backup="choose" disabled={pending} onClick={() => file.current?.click()}>
            {plan ? '重新选择文件' : '选择备份文件'}
          </button>
          {plan ? (
            <>
              <RestoreList plan={plan} />
              <div className="fl-backup-actions">
                <button
                  type="button"
                  data-backup="cancel"
                  disabled={pending}
                  onClick={() => {
                    preview(undefined)
                    fail('')
                  }}
                >
                  取消
                </button>
                <button
                  type="button"
                  data-backup="confirm"
                  className="fl-main"
                  disabled={pending || !fresh}
                  onClick={confirm}
                >
                  {fresh ? '确认恢复 ' + fresh + ' 条' : '没有新记录'}
                </button>
              </div>
            </>
          ) : (
            <small>请选择自己保存的文件，单份最多 64 MiB、5000 条记录。确认前不会写入数据。</small>
          )}
        </section>
      </div>
      <div className="fl-backup-status">
        {problem ? <p role="alert">{problem}</p> : <p role="status">{busy || status}</p>}
      </div>
    </section>
  )
}
