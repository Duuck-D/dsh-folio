import type { StyleDocument } from '../core/model.ts'
import { builtins, isBuiltin } from './themes.ts'
export { builtins, isBuiltin, appearanceOf, visualFor } from './themes.ts'

const faces = { sans: '系统无衬线', serif: '系统宋体标题', mono: '数字等宽、中文无衬线' }
const shadows = { none: '无阴影', soft: '低透明度柔影', hard: '4px 硬边阴影', edge: '1px 细描边，无阴影' }

// The free brief deliberately contains no catalogue, task-to-style mapping or sample
// skeleton. Keep its design constraints stable while letting each response set its form.
const baseline =
  '用户当次要求优先。按阅读任务自由组织版式。正文14–16px，行高≥1.6，对比度≥4.5:1。兼顾窄屏、键盘、减少动效，颜色配文字。图表标单位、范围、时间，条形从零按比例，趋势按时间，缺值留空，不编造。'
export const charts =
  'div 的 data-folio-bars 或 data-folio-trend 写单位，data-folio-metric 写指标。span 写唯一标签，data-value 填原值或 ""。目标 data-total，非等距填递增 data-x。跨卡同名，可加才标 data-folio-aggregate="sum"。联动 data-folio-bind="sum"、change 或 highlights，多图用 data-folio-for 指标。'
const roles = '可用 h2、data-vcp-grid、data-vcp-metric、data-vcp-number。'
const free = [
  '自由设计。先确定最重要的信息和阅读顺序，再按内容关系、密度和语气设计结构、字体层次、留白与配色。',
  '用对齐和间距表达关联。问差距就并列比较，问是否继续就突出建议和依据，问总数只给答案。避免套用相同结构，延续同一作品时保持视觉连贯。',
  '默认省略 data-vcp-style。用语义 HTML 和卡内 <style> 自行排版，选择器限定在 #vcp-root。明确底色与文字色，图表可用 --vcp-accent 设主色。按卡宽用 @container folio-card (width < 600px) 转单栏，避免固定宽高。',
  baseline,
  charts,
  '内置 ' +
    Object.keys(builtins).length +
    ' 套风格仅供参考和兜底。用户指定预设时根元素 data-vcp-style 写名称或标识，难以自行设计才用 data-vcp-style="auto"。检查事实、比例和可读性。',
].join('\n')

// Generate only on configuration changes. Never append the entire design library to a request.
export function styleGuide(st: Pick<StyleDocument, 'slug' | 'visual'> | null) {
  if (!st) return free
  const v = st.visual
  const standard = isBuiltin(st.slug)
  const label = standard ? v.label : '个人风格'
  const template = standard ? st.slug.toLowerCase() : v.template
  const custom =
    template && !standard
      ? ' 在根元素的 style 中覆盖 --vcp-paper、--vcp-ink、--vcp-accent、--vcp-secondary、--vcp-title-size、--vcp-padding、--vcp-radius 并按下面的参数调整字体和阴影。'
      : ''
  return [
    baseline,
    '布局建议可按内容改写。',
    template
      ? '根元素写 data-vcp-style="' + template + '"。' + roles + custom
      : '当前为个人风格，按以下参数直接写卡内 CSS，保留这些样式供历史回看。',
    charts,
    label + '使用底色 ' + v.paper + '，文字 ' + v.ink + '，主色 ' + v.accent + '，辅助色 ' + v.secondary + '。',
    faces[v.face] +
      '，标题 ' +
      v.size +
      'px，内边距 ' +
      v.padding +
      'px，圆角 ' +
      v.radius +
      'px，' +
      shadows[v.shadow] +
      '。',
    v.layout + v.chart + '。' + v.motion + '。',
  ].join('\n')
}
