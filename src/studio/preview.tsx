import * as React from 'react'
import type { Catalog, Surface } from '../core/ports.ts'
import type { Call, FontParts, Theme } from '../core/model.ts'
import { rendering } from '../client/assets.ts'
import report from '../../examples/whale-post.html'
import service from '../../examples/free-service.html'
import article from '../../examples/free-article.html'

const samples = [
  {
    id: 'report',
    label: '数据',
    source: report,
    hint: '先看小鲸本周送了多少封信，再展开回信，读三座小岛的变化。',
  },
  { id: 'service', label: '状态', source: service, hint: '先说影响是否解除，再沿时间线核对经过。' },
  { id: 'article', label: '文字', source: article, hint: '用一幅小插图引入场景，为连续阅读留足行距。' },
] as const
export type Mode = (typeof samples)[number]['id']
export function sampleOf(mode: Mode) {
  return samples.find(x => x.id === mode)!
}

function Report() {
  return (
    <>
      <div data-vcp-kicker="" className="aes-kicker">
        <span>任务周报</span>
        <span>周一至周三 · 单位为项</span>
      </div>
      <h2>周三完成量是周一的两倍</h2>
      <div data-vcp-grid="" className="aes-report">
        <div className="aes-lead">
          <span data-vcp-metric="">32</span>
          <span>三天累计完成</span>
        </div>
        <div className="aes-lines">
          {[7, 11, 14].map((n, i) => (
            <div key={i}>
              <span>周{'一二三'[i]}</span>
              <span data-vcp-track="">
                <i style={{ width: (n / 14) * 100 + '%', opacity: 0.76 + i * 0.12 }} />
              </span>
              <b data-vcp-number="">{n}</b>
            </div>
          ))}
        </div>
      </div>
      <div data-vcp-note="">日均完成约 10.7 项，周三占三天总量的 44%。</div>
    </>
  )
}
function Service() {
  return (
    <>
      <div data-vcp-kicker="" className="aes-kicker">
        <span>服务状态</span>
        <span>观察结束 · 10:30</span>
      </div>
      <h2>搜索服务已恢复</h2>
      <p>索引更新期间，部分搜索结果出现延迟，持续 8 分钟。</p>
      <div className="aes-timeline">
        {[
          ['10:02', '检测到查询延迟'],
          ['10:06', '暂停索引更新'],
          ['10:10', '响应时间恢复正常'],
        ].map(([time, text]) => (
          <div key={time}>
            <time data-vcp-number="">{time}</time>
            <span>{text}</span>
          </div>
        ))}
      </div>
      <div data-vcp-note="">随后观察 20 分钟，未再出现延迟。</div>
    </>
  )
}
function Article() {
  return (
    <>
      <div data-vcp-kicker="" className="aes-kicker">
        <span>阅读笔记</span>
        <span>信息设计</span>
      </div>
      <h2>给读者一个看懂数字的起点</h2>
      <p>单独写下「14 项」，读者很难判断它意味着什么。把周一的 7 项放在旁边，变化才变得清楚。</p>
      <h3>交稿前核对</h3>
      <ul>
        <li>每个数字都有时间范围和单位。</li>
        <li>标题能说清楚比较对象与变化。</li>
      </ul>
    </>
  )
}
// Run the exact examples distributed with the plugin through the normal static
// renderer. No theme, user HTML, scripts or chat actions are needed here.
function Original({ mode, call }: { mode: Mode; call: Call }) {
  const host = React.useRef<HTMLDivElement>(null)
  const [problem, fail] = React.useState('')
  React.useLayoutEffect(() => {
    let live = true
    let surface: Surface | undefined
    fail('')
    void rendering()
      .then(engine => {
        if (!live || !host.current) return
        surface = engine.mount(host.current, { call, reply: () => false }, report => fail(report.failure || ''))
        surface.update({ source: sampleOf(mode).source, page: false, streaming: false, override: '' })
      })
      .catch(() => {
        if (live) fail('样例加载失败，请切换样例重试')
      })
    return () => {
      live = false
      surface?.destroy()
    }
  }, [mode, call])
  return (
    <>
      <div ref={host} className="aes-preview" data-mode={mode} />
      {problem && <span role="alert">{problem}</span>}
    </>
  )
}
interface ThemedProps {
  catalog: Catalog
  slug: string
  theme: Theme
  draft?: boolean
  fonts?: FontParts
}
function Themed({ mode, catalog, slug, theme, draft, fonts }: ThemedProps & { mode: Mode }) {
  const id = draft ? 'vcp-draft-preview' : 'vcp-preview'
  const style = catalog.previewCss(slug, theme, id, fonts)
  const template = catalog.isBuiltin(slug) ? slug : theme.template || ''
  return (
    <>
      <style>{style}</style>
      <article className="aes-preview" id={id} data-layout={template} data-slug={slug} data-mode={mode}>
        {mode === 'report' ? <Report /> : mode === 'service' ? <Service /> : <Article />}
      </article>
    </>
  )
}
type Props = {
  mode: Mode
  switchMode: (mode: Mode) => void
} & (ThemedProps | { call: Call })
export function Preview(props: Props) {
  const { mode, switchMode } = props
  return (
    <>
      <div className="aes-preview-head">
        <span>{'call' in props ? '自由设计示例' : props.draft ? '实时预览' : '样例预览'}</span>
        <div role="group" aria-label="切换样例" className="aes-samples">
          {samples.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => switchMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="aes-stage">
        {'call' in props ? <Original mode={mode} call={props.call} /> : <Themed {...props} />}
      </div>
    </>
  )
}
