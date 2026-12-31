import * as React from 'react'
import type { Region, Suggestion } from '../core/revision.ts'

export const names = { title: '标题', text: '正文', illustration: '插画', chart: '图表' }
export const examples = {
  title: '例如，改成一句温暖、简短的问候',
  text: '例如，语气更亲切，保留事实和数字',
  illustration: '例如，把海蓝色换成日落的暖色，保留明暗对比',
  chart: '例如，用深青色渐变突出数据',
}
const variants = { solid: '纯色', gradient: '渐变', soft: '柔和' }

export function seed(region: Region): Suggestion {
  return region.kind === 'chart' ? { kind: 'chart', color: '#176F71', variant: 'gradient' } : region
}

export function Excerpt({ value }: { value: Region | Suggestion }) {
  if ('text' in value) return <p className="rv-words">{value.text}</p>
  if ('chart' in value) return <p>{value.chart === 'bars' ? '条形图' : '趋势图'}</p>
  if ('colors' in value)
    return (
      <div className="rv-swatches">
        {value.colors.map((color, i) => (
          <span key={i} style={{ background: color }} title={color} aria-label={color} role="img" />
        ))}
      </div>
    )
  return (
    <p className="rv-chart-ink">
      <i style={{ background: value.color }} />
      {value.color} · {variants[value.variant]}
    </p>
  )
}

function Color({ value, label, change }: { value: string; label: string; change: (value: string) => void }) {
  return (
    <label className="rv-color" title={label + ' · ' + value}>
      <span style={{ backgroundColor: value }} />
      <input
        type="color"
        data-revision="color"
        aria-label={label}
        value={value}
        onChange={e => change(e.currentTarget.value)}
      />
    </label>
  )
}

export function Manual({ value, change }: { value: Suggestion; change: (v: Suggestion) => void }) {
  if ('text' in value) {
    const input = {
      value: value.text,
      'data-revision': 'text',
      onChange: (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
        change({ ...value, text: e.currentTarget.value }),
    }
    return (
      <label className="rv-label">
        {value.kind === 'title' ? '修改标题' : '修改正文'}
        {value.kind === 'title' ? (
          <input {...input} maxLength={120} />
        ) : (
          <textarea {...input} rows={4} maxLength={800} />
        )}
      </label>
    )
  }
  if (value.kind === 'illustration')
    return (
      <div>
        <div className="rv-label">点选要替换的颜色</div>
        <div className="rv-palette">
          {value.colors.map((color, i) => (
            <Color
              key={i}
              label={'第 ' + (i + 1) + ' 种颜色'}
              value={color}
              change={v => change({ ...value, colors: value.colors.map((c, j) => (i === j ? v : c)) })}
            />
          ))}
        </div>
      </div>
    )
  return (
    <div className="rv-chart">
      <label className="rv-label">
        图表样式
        <select
          data-revision="variant"
          value={value.variant}
          onChange={e => change({ ...value, variant: e.currentTarget.value as keyof typeof variants })}
        >
          {Object.entries(variants).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className="rv-label">
        主色
        <Color label="主色" value={value.color} change={color => change({ ...value, color })} />
      </div>
    </div>
  )
}
