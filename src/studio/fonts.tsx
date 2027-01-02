import * as React from 'react'
import { errorText, type Call, type FontParts, type Inventory, type FontRecord } from '../core/model.ts'
import { faceURL, localFace, mentionsFace } from '../core/typefaces.ts'
import { useFaces } from '../client/use-faces.ts'
import { Icon } from '../client/icon.tsx'

const groups = [
  ['title', '标题'],
  ['subtitle', '副标题'],
  ['body', '正文'],
  ['deco', '装饰'],
] as const
const system = [
  'PingFang SC',
  'Songti SC',
  'Microsoft YaHei',
  'SimSun',
  'Noto Serif SC',
  'Segoe UI',
  'Georgia',
  'Menlo',
  'Consolas',
  'Arial',
]
// The same search terms work for the font library and the style editor.
const names: Record<string, string> = {
  'PingFang SC': '苹方',
  'Songti SC': '宋体',
  'Microsoft YaHei': '微软雅黑',
  SimSun: '宋体',
  'Noto Serif SC': '思源宋体',
  'LXGWWenKaiGBLite-Regular-Subset': '霞鹜文楷 常规',
  'LXGWWenKaiGBLite-Light-Subset': '霞鹜文楷 细体',
  'NotoSansCJKsc-Regular-Subset': '思源黑体 常规',
  'NotoSansCJKsc-Light-Subset': '思源黑体 细体',
  'NotoSansCJKsc-Bold-Subset': '思源黑体 粗体',
  'MaShanZheng-Regular-Subset': '马善政 毛笔',
  'GreatVibes-Regular-Subset': '英文花体',
}
function fontLabel(file: string) {
  const alias =
    file
      .split('/')
      .at(-1)
      ?.replace(/\.(?:woff2?|ttf|otf|ttc)$/i, '') || ''
  return Object.hasOwn(names, alias) ? names[alias] + ' · ' + file : file
}
function matching(query: string) {
  const normalize = (text: string) =>
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s_-]+/g, '')
  const target = normalize(query)
  return (file: string) => !target || normalize(fontLabel(file)).includes(target)
}
interface PickerProps {
  fonts: FontParts
  set: (value: FontParts) => void
  inventory?: Inventory
}
export function FontPicker({ fonts, set, inventory }: PickerProps) {
  const menu = React.useId()
  const [open, toggle] = React.useState<keyof FontParts>()
  const [cursor, highlight] = React.useState(-1)
  const selected = React.useRef<HTMLButtonElement>(null)
  const [query, type] = React.useState('')
  const options = React.useMemo(
    () => [...system, ...Object.keys(inventory?.aliasMap || {}).filter(key => inventory?.installed[key])],
    [inventory],
  )
  const display = (name: string) =>
    localFace.test(name) ? inventory?.aliasMap[name] || '未安装的自备字体' : name
  const matches = matching(query)
  const entries = options.filter(n => matches(display(n)) && (!open || !fonts[open].includes(n))).slice(0, 40)
  React.useLayoutEffect(() => {
    selected.current?.scrollIntoView({ block: 'nearest' })
  }, [cursor])
  function search(key?: keyof FontParts, value = '') {
    toggle(key)
    type(value)
    highlight(-1)
  }
  function modify(key: keyof FontParts, items: string[]) {
    set({ ...fonts, [key]: items })
    search()
  }
  return (
    <div className="aes-fontcats">
      {groups.map(([role, label]) => {
        const active = role === open
        const chosen = fonts[role]
        return (
          <div
            key={role}
            className="aes-fontcat"
            onBlur={e => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) search()
            }}
          >
            <label>{label}</label>
            <div className="aes-chipbox">
              {chosen.map((f, i) => (
                <span className="aes-chip" key={i}>
                  {display(f)}
                  <button
                    type="button"
                    className="aes-chip-x"
                    aria-label={'移除 ' + display(f)}
                    onClick={() =>
                      modify(
                        role,
                        chosen.filter((_, j) => i !== j),
                      )
                    }
                  >
                    <Icon name="close" size={13} />
                  </button>
                </span>
              ))}
              {chosen.length < 6 && (
                <input
                  type="search"
                  className="aes-fontcat-search"
                  placeholder={chosen.length ? '继续添加' : '跟随版式 · 搜索字体'}
                  aria-label={'搜索' + label + '字体'}
                  value={active ? query : ''}
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={active}
                  aria-controls={active ? menu : undefined}
                  aria-activedescendant={active && entries[cursor] ? menu + '-' + cursor : undefined}
                  onFocus={() => search(role)}
                  onClick={() => !active && search(role)}
                  onInput={e => search(role, e.currentTarget.value)}
                  onKeyDown={e => {
                    if (e.nativeEvent.isComposing || e.defaultPrevented) return
                    if (e.key === 'Tab' && active) return search()
                    if (e.key === 'Escape' && active) search()
                    else if (e.key === 'Enter' && active && entries[cursor]) {
                      modify(role, [...chosen, entries[cursor]])
                    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                      if (!active) search(role)
                      else if (entries.length) {
                        const next =
                          e.key === 'ArrowDown' ? cursor + 1 : cursor <= 0 ? entries.length - 1 : cursor - 1
                        highlight(next % entries.length)
                      }
                    } else return
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                />
              )}
            </div>
            {active && (
              <div className="aes-fontcat-menu" id={menu} role="listbox" aria-label={label + '字体'}>
                {entries.map((n, i) => (
                  <button
                    type="button"
                    key={n}
                    className="aes-fontcat-menu-item"
                    id={menu + '-' + i}
                    role="option"
                    aria-selected={cursor === i}
                    tabIndex={-1}
                    ref={cursor === i ? selected : undefined}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => modify(role, [...chosen, n])}
                  >
                    {fontLabel(display(n))}
                  </button>
                ))}
                {!entries.length && <span>没有匹配的字体</span>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

interface Props {
  call: Call
  sync: () => Promise<void>
}
const sourceNames = { extra: '自备字体', external: '管理员配置', builtin: '随包字体' }
export function FontLibrary({ call, sync }: Props) {
  const [inventory, show] = React.useState<Inventory>()
  const enabled = inventory?.mounted.includes('personal') ?? false
  const configured = !!inventory?.fontsRoot || inventory?.extraFonts.some(id => id.startsWith('shared-'))
  const [query, filter] = React.useState('')
  const [sample, write] = React.useState('晨光穿过窗棂，落在画页上。')
  const [selection, select] = React.useState<FontRecord>()
  const [font, render] = React.useState('')
  const [error, fail] = React.useState('')
  const [busy, wait] = React.useState(false)
  const [limit, more] = React.useState(80)
  async function refresh(change?: 'add-fonts-root' | 'remove-fonts-root') {
    wait(true)
    fail('')
    try {
      if (change) {
        await call(change, { path: 'personal' })
        await sync()
      }
      const data = await call('list-fonts')
      select(undefined)
      show(data)
      more(80)
    } catch (e) {
      fail(errorText(e))
    } finally {
      wait(false)
    }
  }
  React.useEffect(() => {
    void refresh()
  }, [])
  React.useEffect(() => {
    render('')
    if (!selection) return
    const name = 'FolioSample' + Math.floor(performance.now() * 1000)
    const face = new FontFace(name, 'url("' + faceURL(selection.rel) + '")')
    let active = true
    void face.load().then(
      () => {
        if (active) {
          document.fonts.add(face)
          render(name)
        }
      },
      () => {
        if (active) fail('浏览器无法预览此字体')
      },
    )
    return () => {
      active = false
      document.fonts.delete(face)
    }
  }, [selection])
  const files = React.useMemo(() => {
    const test = matching(query)
    return inventory?.fonts?.filter(f => test(f.rel)) || []
  }, [query, inventory])
  return (
    <div className="aes-fonts">
      <section>
        <h2>自备字体</h2>
        <p>
          同一 DSH
          实例的使用者共享这些字体。启用后，连接的浏览器可以读取目录及子目录中的字体文件。请只放入获准共享的字体。
        </p>
        <div className="aes-inline aes-path">
          <Icon name="folder" />
          <span>$DSH_HOME/storages/dsh-folio/fonts/</span>
        </div>
        <p>启用时会在 DSH 主机上创建目录。放入字体后，点「重新扫描」。停用会保留文件。</p>
        <button
          type="button"
          className="aes-btn aes-btn-primary"
          aria-pressed={enabled}
          disabled={!inventory || busy}
          onClick={() => void refresh(enabled ? 'remove-fonts-root' : 'add-fonts-root')}
        >
          {enabled ? '停用自备字体' : '启用自备字体'}
        </button>
        {configured && <p>管理员另行配置了共享字体目录，此开关不影响这些目录。</p>}
        <div className="aes-face-sample">
          <b>{selection?.name || '字体预览'}</b>
          <textarea
            aria-label="字体预览文本"
            maxLength={160}
            value={sample}
            onInput={e => write(e.currentTarget.value)}
            style={{ fontFamily: font || undefined }}
          />
          <small>点击列表中的字体预览。导出 HTML 时不会嵌入自备或管理员提供的字体。</small>
        </div>
        {error && (
          <p className="aes-error" role="alert">
            {error}
          </p>
        )}
      </section>
      <section className="aes-fontlist">
        <div className="aes-inline">
          <input
            className="aes-input"
            type="search"
            aria-label="搜索字体"
            placeholder="搜索中文名、文件名或路径"
            value={query}
            onInput={e => {
              filter(e.currentTarget.value)
              more(80)
            }}
          />
          <button className="aes-btn" type="button" disabled={busy} onClick={() => void refresh()}>
            重新扫描
          </button>
        </div>
        <small role="status">{busy ? '正在扫描…' : '共 ' + files.length + ' 个字体文件'}</small>
        <div>
          {files.slice(0, limit).map(file => (
            <button
              type="button"
              className="aes-font-entry"
              key={file.rel}
              aria-pressed={selection?.rel === file.rel}
              title={file.rel}
              onClick={() => {
                fail('')
                select(file)
              }}
            >
              <span>{fontLabel(file.name)}</span>
              <small>{sourceNames[file.root]}</small>
            </button>
          ))}
          {files.length > limit && (
            <button className="aes-btn" type="button" onClick={() => more(limit + 80)}>
              显示更多
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

export function useAliases(call: Call, parts?: FontParts, editor = false) {
  const [loaded, show] = React.useState<{ inventory: Inventory; full: boolean }>()
  const inventory = loaded?.inventory
  const list = Object.values(parts || {})
    .flat()
    .join('|')
  const full = editor || list.includes('FolioLocal-')
  const needed = full || mentionsFace(list)
  React.useEffect(() => {
    if (!needed || (loaded && (!full || loaded.full))) return
    let active = true
    void call(full ? 'list-fonts' : 'font-aliases').then(
      inventory => {
        if (active) show({ inventory, full })
      },
      () => {},
    )
    return () => {
      active = false
    }
  }, [call, needed, full, loaded])
  React.useEffect(() => {
    if (inventory) useFaces(inventory, list.split('|'))
  }, [inventory, list])
  return inventory
}
