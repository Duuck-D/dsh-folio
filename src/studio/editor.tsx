import * as React from 'react'
import {
  errorText,
  type Appearance,
  type Draft,
  type StyleDocument,
  type Theme,
  type ThemeInput,
} from '../core/model.ts'
import type { StudioProps } from '../core/studio.ts'
import { newId } from '../client/library.ts'
import { Icon } from '../client/icon.tsx'
import { Modal } from './modal.tsx'
import { Palette } from './palette.tsx'
import { FontPicker, useAliases } from './fonts.tsx'
import { Preview, type Mode } from './preview.tsx'

export type Editing = { kind: 'create' } | { kind: 'edit' | 'copy'; source: StyleDocument }
interface Props extends Pick<StudioProps, 'catalog' | 'call' | 'close'> {
  edit: Editing
  docs: StyleDocument[]
  saved: (slug: string) => Promise<void>
}
function colorsOf(v: Theme) {
  return [v.paper, v.ink, v.accent, v.secondary]
}
function settingsOf(v: Theme, template = v.template): Appearance {
  const { size, padding, radius, shadow, face } = v
  return { template, face, shadow, size, padding, radius }
}

function start({ edit, catalog, docs }: Props): Draft {
  const doc = edit.kind !== 'create' ? edit.source : null
  const theme = doc?.visual || catalog.builtins['porcelain-data']
  const template = doc && catalog.isBuiltin(doc.slug) ? doc.slug : theme.template
  const existing = new Set(docs.map(s => s.slug))
  let suffix = '-copy'
  if (doc && edit.kind === 'copy') {
    for (let i = 2; existing.has(doc.slug.slice(0, 60 - suffix.length) + suffix); i++) suffix = '-copy-' + i
  }
  const name = doc ? doc.name + (edit.kind === 'copy' ? ' · 副本' : '') : ''
  const slug = doc ? (edit.kind === 'copy' ? doc.slug.slice(0, 60 - suffix.length) + suffix : doc.slug) : ''
  const colors = colorsOf(theme)
  // Contrast adjustments belong to the preview. Saving an unrelated change
  // must not replace a personal palette with its display-time fallback.
  if (doc?.custom) for (const [index, color] of doc.colors.entries()) colors[index] = color
  return {
    name,
    slug,
    colors,
    scene: doc?.scene || '',
    tags: doc?.tags || '',
    desc: doc?.desc || '',
    appearance: settingsOf(theme, template),
    fonts: doc?.fontCats || { title: [], subtitle: [], body: [], deco: [] },
  }
}

const labels = { create: '新建风格', copy: '复制美学风格', edit: '编辑自定义风格' }
const measures = { size: '标题字号', padding: '内边距', radius: '圆角' }
const previewSlug = __FOLIO_ID__ + '-personal'

export function Editor(props: Props) {
  const { call, catalog, close, edit, saved } = props
  const [data, update] = React.useState(() => start(props))
  const [mode, switchMode] = React.useState<Mode>('report')
  const [preview, toggle] = React.useState(false)
  const [message, note] = React.useState('')
  const [generating, generate] = React.useState(false)
  const [saving, wait] = React.useState(false)
  const [problem, fail] = React.useState('')
  const idea = React.useRef<HTMLTextAreaElement>(null)
  const aliases = useAliases(call, data.fonts, true)
  const title = labels[edit.kind]
  const raw: ThemeInput = { ...data, slug: previewSlug, fonts: Object.values(data.fonts).flat().join(' ') }
  const theme = catalog.visualFor(raw)
  const contrast =
    theme.ink.toLowerCase() !== data.colors[1].toLowerCase() ||
    theme.accent.toLowerCase() !== data.colors[2].toLowerCase()
  const change = (patch: Partial<Draft>) => {
    update(current => ({ ...current, ...patch }))
    fail('')
  }
  const layout = (patch: Appearance) => change({ appearance: { ...data.appearance, ...patch } })

  const active = React.useRef(true)
  const pending = React.useRef<AbortController>()
  React.useLayoutEffect(() => {
    active.current = true
    return () => {
      active.current = false
      pending.current?.abort()
    }
  }, [])
  function cancel() {
    const current = pending.current
    if (!current) return
    pending.current = undefined
    current.abort()
    generate(false)
    note('已停止生成，保留原草稿。')
  }
  async function draft() {
    if (pending.current) return
    const text = idea.current?.value.trim()
    if (!text) {
      note('请先描述希望的卡片样式')
      idea.current?.focus()
      return
    }
    const requestId = newId()
    const current = new AbortController()
    const { signal } = current
    pending.current = current
    // Some transports ignore AbortSignal. Also stop the matching host job.
    const stop = () => void call('cancel-draft', { requestId }).catch(() => {})
    signal.addEventListener('abort', stop, { once: true })
    generate(true)
    note('正在向 DSH 请求草稿…')
    try {
      const next = await call('ai-generate', { idea: text, requestId }, signal)
      if (!active.current || signal.aborted) return
      const visual = catalog.visualFor({ ...next, slug: previewSlug, fonts: '' })
      change({
        ...next,
        slug: edit.kind === 'edit' ? edit.source.slug : next.slug,
        name: next.name || data.name,
        appearance: settingsOf(visual),
        colors: colorsOf(visual),
      })
      note('已生成草稿，可继续编辑。保存后才会写入风格库。')
    } catch (e) {
      if (!signal.aborted && active.current) note('生成失败 · ' + errorText(e))
    } finally {
      signal.removeEventListener('abort', stop)
      if (pending.current === current) {
        pending.current = undefined
        if (active.current) generate(false)
      }
    }
  }
  async function submit() {
    if (!data.name.trim()) {
      fail('请为风格命名')
      return
    }
    wait(true)
    try {
      const result = await call(edit.kind === 'edit' ? 'update-style' : 'create-style', data)
      await saved(result.slug)
    } catch (e) {
      fail(errorText(e))
    } finally {
      if (active.current) wait(false)
    }
  }
  const field = (label: string, key: 'name' | 'slug' | 'scene' | 'tags', placeholder = '') => (
    <label className="aes-field">
      <span className="aes-field-label">{label}</span>
      <input
        className="aes-input"
        value={data[key]}
        placeholder={placeholder}
        maxLength={key === 'slug' ? 60 : 180}
        disabled={key === 'slug' && edit.kind === 'edit'}
        onInput={e => change({ [key]: e.currentTarget.value })}
      />
    </label>
  )

  return (
    <Modal className="aes-modal" label={title} close={close} blockClose={saving}>
      <div className="aes-modal-panel">
        <div className="aes-head">
          <strong className="aes-title">{title}</strong>
          <button
            type="button"
            className="aes-btn aes-toggle-preview"
            aria-pressed={preview}
            onClick={() => toggle(!preview)}
          >
            <Icon name={preview ? 'edit' : 'preview'} />
            {preview ? '返回编辑' : '预览'}
          </button>
          <button type="button" className="aes-icon" aria-label="关闭编辑器" disabled={saving} onClick={close}>
            <Icon name="close" size={19} />
          </button>
        </div>
        <div className="aes-editor" data-preview={preview}>
          <div className="aes-modal-body">
            <fieldset disabled={saving || generating}>
              <div className="aes-fields">
                {field('名称', 'name', '我的风格')}
                {field('文件标识', 'slug', '留空将根据名称生成')}
              </div>
            </fieldset>
            <div className="aes-ai">
              <label className="aes-field-label" htmlFor={__FOLIO_ID__ + '-idea'}>
                <Icon name="spark" />用 DSH 模型起草
              </label>
              <div className="aes-inline">
                <textarea
                  className="aes-input aes-ta"
                  id={__FOLIO_ID__ + '-idea'}
                  ref={idea}
                  disabled={saving || generating}
                  maxLength={8000}
                  placeholder="例如，给读书摘要用的淡绿纸张和宋体标题"
                />
                <button
                  className="aes-btn"
                  type="button"
                  onClick={generating ? cancel : () => void draft()}
                  disabled={saving}
                >
                  {generating ? '停止生成' : '生成草稿'}
                </button>
              </div>
              <small>只发送上方描述给 DSH 的首个可用模型，可能产生费用。成功后会替换当前草稿。</small>
              {message && <div role="status">{message}</div>}
            </div>
            <fieldset disabled={saving || generating}>
              <div className="aes-section">
                <h3>配色</h3>
                <Palette catalog={catalog} colors={data.colors} set={colors => change({ colors })} />
                {contrast && <small>已提高文字或重点色的对比度，预览显示实际效果。</small>}
              </div>
              <div className="aes-section">
                <h3>版式与字形</h3>
                <div className="aes-appearance">
                  <label className="aes-field">
                    <span>基础版式</span>
                    <select
                      className="aes-input"
                      data-setting="template"
                      value={data.appearance.template || ''}
                      onChange={e => layout({ template: e.currentTarget.value || undefined })}
                    >
                      <option value="">通用</option>
                      {Object.entries(catalog.builtins).map(([slug, v]) => (
                        <option key={slug} value={slug}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="aes-field">
                    <span>字形</span>
                    <select
                      className="aes-input"
                      data-setting="face"
                      value={theme.face}
                      onChange={e => layout({ face: e.currentTarget.value as Theme['face'] })}
                    >
                      <option value="sans">无衬线</option>
                      <option value="serif">宋体标题</option>
                      <option value="mono">等宽数字</option>
                    </select>
                  </label>
                  <label className="aes-field">
                    <span>边界</span>
                    <select
                      className="aes-input"
                      data-setting="shadow"
                      value={theme.shadow}
                      onChange={e => layout({ shadow: e.currentTarget.value as Theme['shadow'] })}
                    >
                      <option value="none">无</option>
                      <option value="soft">柔影</option>
                      <option value="edge">细描边</option>
                      <option value="hard">硬阴影</option>
                    </select>
                  </label>
                  {(Object.keys(measures) as (keyof typeof measures)[]).map(key => (
                    <label key={key} className="aes-range">
                      <span>{measures[key]}</span>
                      <input
                        type="range"
                        data-setting={key}
                        min={catalog.dimensions[key][0]}
                        max={catalog.dimensions[key][1]}
                        value={theme[key]}
                        step={1}
                        onInput={e => layout({ [key]: e.currentTarget.valueAsNumber })}
                      />
                      <output>{theme[key]} px</output>
                    </label>
                  ))}
                </div>
              </div>
              <div className="aes-section">
                <h3>字体偏好</h3>
                <FontPicker fonts={data.fonts} set={fonts => change({ fonts })} inventory={aliases} />
              </div>
              <div className="aes-section">
                <h3>使用说明</h3>
                {field('适用场景', 'scene', '例如，会议纪要与每周计划')}
                {field('标签', 'tags', '用逗号分隔')}
                <label className="aes-field">
                  <span>设计思路</span>
                  <textarea
                    className="aes-input"
                    rows={4}
                    value={data.desc}
                    onInput={e => change({ desc: e.currentTarget.value })}
                  />
                </label>
              </div>
            </fieldset>
          </div>
          <div className="aes-draft">
            <Preview {...{ mode, switchMode, catalog, theme }} slug={raw.slug} fonts={data.fonts} draft />
            <p className="aes-caption">内容为排版示例。调整颜色、尺寸或字体后，预览会同步更新。</p>
          </div>
        </div>
        <div className="aes-modal-foot">
          <span role={problem ? 'alert' : undefined} className={problem ? 'aes-error' : ''}>
            {problem || '同一 DSH 实例的使用者可查看和修改风格及说明'}
          </span>
          <button type="button" className="aes-btn" disabled={saving} onClick={close}>
            取消
          </button>
          <button
            type="button"
            className="aes-btn aes-btn-primary"
            disabled={saving || generating}
            onClick={() => void submit()}
          >
            {saving ? '正在保存…' : '保存风格'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
