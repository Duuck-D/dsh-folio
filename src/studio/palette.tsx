import * as React from 'react'
import type { Catalog } from '../core/ports.ts'
import { Modal } from './modal.tsx'
import { Icon } from '../client/icon.tsx'

const roles = ['背景', '正文', '重点', '辅助']
interface ColorProps {
  index: number
  value: string
  catalog: Catalog
  close: () => void
  apply: (value: string) => void
}
function ColorDialog({ index, value, catalog, close, apply }: ColorProps) {
  const initial = value.length <= 5 ? '#' + [...value.slice(1, 4)].map(x => x + x).join('') : value.slice(0, 7)
  const [color, edit] = React.useState(initial)
  const [error, fail] = React.useState('')
  const palette = Array.from(
    new Set(Object.values(catalog.builtins).flatMap(v => [v.paper, v.ink, v.accent, v.secondary])),
  )
  const valid = /^#[\da-f]{6}$/i.test(color)
  const Eye = (window as Window & { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } })
    .EyeDropper
  async function pick() {
    if (!Eye) return
    try {
      const { sRGBHex } = await new Eye().open()
      edit(sRGBHex.toUpperCase())
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) fail('当前浏览器无法取色')
    }
  }
  return (
    <Modal className="aes-picker" label="选择颜色" close={close}>
      <div className="aes-color-panel">
        <strong>调整{roles[index]}颜色</strong>
        <div className="aes-inline">
          <input
            aria-label="系统调色器"
            type="color"
            value={valid ? color : initial}
            onInput={e => edit(e.currentTarget.value.toUpperCase())}
          />
          <input
            aria-label="十六进制颜色"
            className="aes-input"
            value={color}
            maxLength={7}
            onInput={e => edit(e.currentTarget.value)}
          />
          {Eye && (
            <button className="aes-btn" type="button" onClick={() => void pick()}>
              屏幕取色
            </button>
          )}
        </div>
        <small>内置风格常用色</small>
        <div className="aes-picker-colors">
          {palette.map(hex => (
            <button
              key={hex}
              type="button"
              aria-label={hex}
              title={hex}
              aria-pressed={color === hex}
              style={{ background: hex }}
              className="aes-picker-swatch"
              onClick={() => edit(hex)}
            />
          ))}
        </div>
        {(!valid || error) && <small className="aes-error">{error || '请使用 # 加六位十六进制颜色'}</small>}
        <div className="aes-inline">
          <button className="aes-btn" type="button" onClick={close}>
            取消
          </button>
          <button
            className="aes-btn aes-btn-primary aes-picker-ok"
            type="button"
            disabled={!valid}
            onClick={() => apply(color.toUpperCase())}
          >
            <Icon name="check" />
            确定
          </button>
        </div>
      </div>
    </Modal>
  )
}

interface Props {
  colors: string[]
  catalog: Catalog
  set: (colors: string[]) => void
}
export function Palette({ colors, catalog, set }: Props) {
  const [index, open] = React.useState<number>()
  return (
    <>
      <div className="aes-palette">
        {colors.slice(0, 4).map((color, i) => (
          <button key={i} className="aes-sw-color" type="button" onClick={() => open(i)}>
            <span style={{ backgroundColor: color }} />
            <b>{roles[i]}</b>
            <small>{color}</small>
          </button>
        ))}
      </div>
      {index !== undefined && (
        <ColorDialog
          {...{ index, catalog }}
          value={colors[index]}
          close={() => open(undefined)}
          apply={value => {
            set(colors.map((c, i) => (i === index ? value : c)))
            open(undefined)
          }}
        />
      )}
    </>
  )
}
