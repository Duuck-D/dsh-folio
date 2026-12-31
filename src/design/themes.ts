import type { Appearance, Edge, FontParts, Theme, ThemeInput, Typeface } from '../core/model.ts'
import { record } from '../core/model.ts'

// Each template has a presentation and an editorial brief. Use the same data
// for the prompt, live samples, message rendering and local restyling.
const schemes: Record<string, Theme> = Object.create(null)

function define(
  slug: string,
  label: string,
  colors: string,
  face: Typeface,
  size: number,
  padding: number,
  radius: number,
  shadow: Edge,
  layout: string,
  chart: string,
  motion: string,
) {
  const [paper, ink, accent, secondary] = colors.split(' ').map(c => '#' + c)
  schemes[slug] = Object.freeze({
    label,
    paper,
    ink,
    accent,
    secondary,
    face,
    size,
    padding,
    radius,
    shadow,
    layout,
    chart,
    motion,
  })
}

define(
  'porcelain-data',
  '青瓷蓝',
  'F7F2EB 081F5C 334EAC 7096D1',
  'serif',
  23,
  24,
  12,
  'none',
  '汇总数字居左，右侧做等距比较，窄屏上下排。',
  '蓝色明度对应量级，最大值用深蓝',
  '仅悬停标亮',
)
define(
  'wire-news',
  '编辑部红',
  'F0F0EE 1F1E1C C03E1C 55544F',
  'serif',
  25,
  20,
  0,
  'none',
  '报纸刊头配粗顶线，导语靠左，橙红只强调一处。',
  '灰阶横条，仅重点项着色',
  '静止',
)
define(
  'editorial-minimal',
  '编辑极简',
  'F0EDE5 111111 333D29 C85A3F',
  'serif',
  26,
  26,
  4,
  'none',
  '奶白纸面，衬线大标题，砖红大数字，墨绿收尾。',
  '细条图，减少辅助线',
  '静止',
)
define(
  'apple-minimal',
  'Apple 极简',
  'F5F5F7 1D1D1F 0066CC 87B6ED',
  'sans',
  25,
  28,
  22,
  'soft',
  '净白内容区，一个大数字搭配一句说明，收紧标题字距，蓝色仅作重点。',
  '单色圆头条，标签直接标注',
  '只给可点控件 160ms 反馈',
)
define(
  'notion-doc',
  'Notion 文档',
  'FFFFFF 37352F 276FA6 A7BBD0',
  'sans',
  22,
  20,
  6,
  'none',
  '左对齐，浅灰分隔线，摘要放在窄色边引用块里，分节用短标题。',
  '无网格细条或简表，数值右对齐',
  '折叠用原生 details',
)
define(
  'linear-dark',
  'Linear 暗色',
  '16171D EDEEF4 ABA7FF 7072BC',
  'sans',
  21,
  22,
  14,
  'edge',
  '深石墨面板带紫灰发丝线，状态、指标、说明按层级排开。',
  '细窄紫色条，刻度与数值用等宽字',
  '悬停描边 140ms',
)
define(
  'bento-grid',
  'Bento Grid',
  'F3F5F1 18312C 167563 7EBE91',
  'sans',
  22,
  16,
  18,
  'none',
  '用 CSS Grid 划分一大两小模块，空隙 12px，窄屏改为单列，不截断文字。',
  '主指标配小图，不同模块共用量纲',
  '悬停轻微变色',
)
define(
  'finance-terminal',
  '金融终端',
  '0F1C28 E1EAF2 45D3BD 6C93C2',
  'mono',
  19,
  18,
  6,
  'edge',
  '标题行注明区间和单位，等宽数字按小数点对齐，变化量保留正负号。',
  '柱从零起，涨跌同时用符号和文字，数据不足不画趋势',
  '静止',
)
define(
  'nordic-magazine',
  '北欧杂志',
  'F4F1E9 273D37 486A60 BC7758',
  'serif',
  27,
  28,
  2,
  'none',
  '米白纸面、松柏绿标题、赤陶色小标，宽页边和非对称分栏。',
  '细线和直接标签，重点留白',
  '静止',
)
define(
  'dsh-web',
  '蓝墨文档',
  'F5F8FF 182A47 3566CD 86AFFF',
  'sans',
  21,
  20,
  14,
  'edge',
  '系统字体，主蓝标识关键动作，浅蓝分区，状态有文字说明。',
  '横向进度条和数字并排',
  '仅悬停反馈',
)
define(
  'warm-minimal',
  '暖调极简',
  'FFFEFC 372F29 665448 B9AB9E',
  'serif',
  26,
  28,
  18,
  'soft',
  '暖白石色，标题用系统宋体，正文从容留白，克制加粗。',
  '暖灰条，主项深褐',
  '仅悬停柔和变色',
)
define(
  'ink-letter',
  '笺信',
  'F6F0E3 332F28 B03A28 6D7E82',
  'serif',
  24,
  26,
  3,
  'none',
  '信笺顶栏注明时地，偏暖纸底，正文宋体，仅落款处用朱砂。',
  '数字穿插正文，必要时加细线',
  '静止',
)
define(
  'wabi-sabi',
  '侘寂',
  'F5F2EC 3D3831 806542 B9AA92',
  'serif',
  23,
  30,
  2,
  'none',
  '纸本质感，大留白偏心布局，语句随自然段断行。',
  '低饱和细条，标注简短',
  '静止',
)
define(
  'header-framing',
  '顶栏装帧',
  'F6EDE3 1B1512 9E2B25 7C8B8F',
  'serif',
  26,
  24,
  4,
  'none',
  '深墨顶栏点题，浅纸长文，朱色章节号，避免整页重装饰。',
  '数字只作章序或必要图注',
  '静止',
)
define(
  'maiden-diary',
  '少女心事手账',
  'FFF0F5 713142 AC4766 F7B6B6',
  'sans',
  22,
  22,
  18,
  'soft',
  '手账日期、小标题、短段落分层，主文用深莓色，装饰留在边缘。',
  '圆头短条和数字标注',
  '仅轻微淡入',
)
define(
  'cyberpunk-neon',
  '赛博朋克',
  '0D0D0D E4FFF8 00FF9D 00DADA',
  'mono',
  21,
  20,
  3,
  'edge',
  '暗色终端，荧光刻度，技术标签用等宽字，避免正文发光。',
  '刻度清晰，青绿区分主次',
  '状态变色，禁止闪烁',
)
define(
  'brutalism',
  '粗野主义',
  'FFEB3B 141414 161616 FF5252',
  'sans',
  26,
  20,
  0,
  'hard',
  '明黄色底、粗黑轮廓、硬边偏移阴影，标题浓重。',
  '直角实色柱，黑字直标',
  '点击反馈短促',
)
define(
  'pop-flat',
  '色块波普',
  'FFF3D4 302331 7047D4 FFC700',
  'sans',
  25,
  22,
  18,
  'none',
  '奶油底，明黄与亮紫大色块错落，选单一重点，正文深色。',
  '圆角色带与标签分离',
  '只在交互时变色',
)
define(
  'y2k-glass',
  '透光玻璃',
  'F5EDFF 321353 8621C0 E24FAD',
  'sans',
  23,
  22,
  20,
  'soft',
  '浅紫透光底、粉紫渐变边缘，高饱和点缀远离正文。',
  '紫色圆角条配单色数字',
  '高光仅响应悬停',
)

export const builtins = Object.freeze(schemes)
export const isBuiltin = (slug: unknown) =>
  typeof slug === 'string' && Object.hasOwn(builtins, slug.toLowerCase())

// Resolve an explicit display name locally. Do not put a list of names or IDs
// in the model context, or accept display names as editable style filenames.
const byLabel = new Map(Object.entries(builtins).map(([slug, v]) => [v.label.toLowerCase(), slug]))
export function presetSlug(value: string) {
  const key = value.trim().toLowerCase()
  return isBuiltin(key) ? key : byLabel.get(key) || ''
}

// The editor accepts values, never rules. The same allowlist is used before storing
// a personal document, reading one written by hand and rendering its preview.
export const dimensions = { size: [16, 36], padding: [8, 40], radius: [0, 32] } as const
export function appearanceOf(input: unknown): Appearance {
  const values = record(input)
  const result: Appearance = {}
  if (typeof values.template === 'string' && Object.hasOwn(builtins, values.template))
    result.template = values.template
  if (values.face === 'sans' || values.face === 'serif' || values.face === 'mono') result.face = values.face
  if (
    values.shadow === 'none' ||
    values.shadow === 'edge' ||
    values.shadow === 'hard' ||
    values.shadow === 'soft'
  )
    result.shadow = values.shadow
  for (const key of ['size', 'padding', 'radius'] as const) {
    const [min, max] = dimensions[key]
    const n = values[key]
    if (typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max) result[key] = n
  }
  return result
}

function luminance(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map(s => {
      const c = parseInt(s, 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

function readable(base: string, color: string, threshold: number) {
  const a = luminance(base),
    b = luminance(color)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= threshold
}

// Retain the chosen hue as far as possible if an accent or text color is
// too faint for the paper. The original choices remain editable in the file.
function textTone(paper: string, color: string) {
  if (readable(paper, color, 4.5)) return color
  const rgb = color
    .slice(1)
    .match(/../g)!
    .map(s => parseInt(s, 16))
  const end = luminance(paper) > 0.179 ? 0 : 255
  for (let step = 1; step <= 100; step++) {
    const candidate =
      '#' +
      rgb
        .map(n =>
          Math.round(n + ((end - n) * step) / 100)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
        .toUpperCase()
    if (readable(paper, candidate, 4.5)) return candidate
  }
  return end ? '#FFFFFF' : '#000000'
}

// Both the host and the local editor use this transformation. Repeated colors
// are meaningful (a single hue for text and highlights), keep their positions.
export function visualFor(st: ThemeInput): Theme {
  if (isBuiltin(st.slug)) return builtins[st.slug.toLowerCase()]
  const appearance = appearanceOf(st.appearance)
  const template = builtins[appearance.template || '']
  const palette = (st.colors || [])
    .filter(c => typeof c === 'string' && /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(c))
    .map(c => (c.length <= 5 ? '#' + [...c.slice(1, 4)].map(x => x + x).join('') : c.slice(0, 7)))
  const paper = palette[0] || template?.paper || '#F5F7FA'
  const ink = textTone(paper, palette[1] || template?.ink || '#131822')
  const accent = textTone(paper, palette[2] || template?.accent || ink)
  const secondary = palette[3] || template?.secondary || (readable(paper, '#7395CB', 2) ? '#7395CB' : '#B1C5D2')
  if (template) return { ...template, ...appearance, label: st.name, paper, ink, accent, secondary }
  const clues = [st.fonts, st.tags, st.desc].join(' ')
  const face = /等宽|mono|终端/i.test(clues)
    ? 'mono'
    : /宋体|明朝|杂志|文学|书信|衬线标题/.test(clues)
      ? 'serif'
      : 'sans'
  const dense = /紧凑|密集|终端/.test(clues)
  const clean = /极简|朴素|无阴影/.test(clues)
  return {
    label: st.name,
    paper,
    ink,
    accent,
    secondary,
    face,
    size: dense ? 19 : 23,
    padding: dense ? 16 : 24,
    radius: /直角|报刊/.test(clues) ? 0 : /圆润|大圆角/.test(clues) ? 20 : 12,
    shadow: clean ? 'none' : /硬阴影/.test(clues) ? 'hard' : /阴影/.test(clues) ? 'soft' : 'edge',
    layout: dense ? '紧凑对齐，数值靠右。' : '标题、正文、注释三层，分段留白。',
    chart: /折线|趋势/.test(clues) ? '按时间先后画趋势，标清刻度' : '主辅色分层，直接标数字',
    motion: /静止|极简|无动效/.test(clues) ? '静止' : '仅悬停时轻微变色',
    ...appearance,
  }
}

// Every selector starts at the renderer-issued id. Optional roles provide structure
// without assuming every card has a headline, chart, grid, or a call to action.
function stylesheet(slug: string, id: string, v: Theme) {
  const root = '#' + id
  const ink = 'var(--vcp-ink)',
    paper = 'var(--vcp-paper)'
  const accent = 'var(--vcp-accent)',
    secondary = 'var(--vcp-secondary)'
  const line = 'color-mix(in srgb,currentColor 18%,transparent)'
  const sans = 'system-ui,"PingFang SC","Microsoft YaHei",sans-serif'
  const serif = '"Songti SC","Noto Serif SC",SimSun,serif'
  const mono = 'ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace'
  const lineShade = {
    soft: 'box-shadow:0 4px 18px rgba(55,40,20,.09)',
    edge: 'border:1px solid color-mix(in srgb,var(--vcp-accent) 30%,transparent)',
    hard: 'border:2px solid var(--vcp-ink);box-shadow:4px 4px 0 var(--vcp-ink)',
    none: '',
  }
  const lead = ' [data-vcp-kicker]',
    grid = ' [data-vcp-grid]',
    metric = ' [data-vcp-metric]'
  const number = ' [data-vcp-number]',
    note = ' [data-vcp-note]',
    track = ' [data-vcp-track]',
    bar = track + '>i'
  const css: string[] = []
  const rule = (child: string, style: string) => css.push(root + child + '{' + style + '}')
  rule(
    '',
    `--vcp-paper:${v.paper};--vcp-ink:${v.ink};--vcp-accent:${v.accent};--vcp-secondary:${v.secondary};` +
      `--vcp-padding:${v.padding}px;--vcp-radius:${v.radius}px;--vcp-title-size:${v.size}px;` +
      `background:${paper};color:${ink};padding:min(var(--vcp-padding),6%);border-radius:var(--vcp-radius);` +
      `box-sizing:border-box;font-size:15px;line-height:1.65;overflow-wrap:anywhere;font-family:${sans};${lineShade[v.shadow]}`,
  )
  rule(' a', `color:${accent};text-underline-offset:.2em`)
  rule(
    ' h2',
    `margin:0 0 12px;font-family:${v.face === 'serif' ? serif : sans};font-size:var(--vcp-title-size);line-height:1.35;font-weight:650;color:inherit`,
  )
  rule(' h3', 'margin:14px 0 6px;font-size:17px;line-height:1.45;font-weight:600;color:inherit')
  rule(' p', 'margin:8px 0;color:inherit')
  rule(' small', 'font-size:13px;line-height:1.5')
  rule(' strong', 'font-weight:650')
  rule(' em', 'font-style:italic')
  rule(' table', 'width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums')
  for (const cell of [' th', ' td']) rule(cell, `padding:7px 9px;border-bottom:1px solid ${line}`)
  rule(' code', `font-family:${mono}`)
  rule(' summary', 'cursor:pointer;font-weight:550')
  rule(
    ' button',
    `font:inherit;background:transparent;color:inherit;padding:6px 12px;min-height:34px;cursor:pointer;` +
      'border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:min(var(--vcp-radius),9px)',
  )
  rule(
    lead,
    'display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between;align-items:center;font-size:12px;line-height:1.5;font-weight:550;letter-spacing:.055em;margin-bottom:16px',
  )
  rule(
    grid,
    'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;align-items:center',
  )
  rule(grid + '>*', 'min-width:0')
  for (const part of [metric, number])
    rule(part, 'font-variant-numeric:tabular-nums;' + (v.face === 'mono' ? `font-family:${mono}` : ''))
  rule(
    metric,
    'font-size:44px;font-weight:600;line-height:1.1;letter-spacing:-.035em;' +
      (v.face === 'serif' ? 'font-family:Georgia,serif;font-weight:500' : ''),
  )
  rule(note, `margin-top:16px;border-top:1px solid ${line};padding-top:12px;font-size:14px;line-height:1.6`)
  rule(
    track,
    'display:block;min-width:0;background:color-mix(in srgb,var(--vcp-ink) 9%,transparent);border-radius:min(var(--vcp-radius),6px)',
  )
  rule(bar, 'display:block;height:9px;background:var(--vcp-accent);border-radius:inherit')
  // Distinguish use cases by hierarchy and spacing as well as by color. All
  // layout enhancements are optional and work without a script in the card.
  switch (slug) {
    case 'porcelain-data':
      rule(metric, 'font-size:50px')
      rule(bar, 'height:10px')
      break
    case 'wire-news':
      rule('', `border-top:4px solid ${ink}`)
      rule(lead, 'border-bottom:1px solid;padding-bottom:6px')
      rule(metric, 'font-family:Arial,sans-serif;font-weight:800;letter-spacing:-.05em')
      rule(note, 'font-weight:550')
      break
    case 'editorial-minimal':
      rule(metric, 'font-style:italic;color:color-mix(in srgb,var(--vcp-secondary) 82%,var(--vcp-ink))')
      rule(
        note,
        `background:${accent};color:${paper};border:0;padding:12px 14px;font-family:${serif};font-size:15px`,
      )
      rule(bar, 'height:5px')
      break
    case 'apple-minimal':
      rule(' h2', 'letter-spacing:-.035em')
      rule(metric, `font-size:54px;letter-spacing:-.055em;color:${accent}`)
      rule(note, 'text-align:center')
      break
    case 'notion-doc':
      rule(' h2', 'letter-spacing:-.02em')
      rule(' h3', `border-bottom:1px solid ${line};padding-bottom:5px`)
      for (const el of [note, ' blockquote'])
        rule(
          el,
          `border:0;border-left:3px solid ${accent};padding:8px 12px;background:color-mix(in srgb,${ink} 5%,${paper});margin:14px 0 0`,
        )
      rule(bar, 'height:5px')
      break
    case 'linear-dark':
      rule(lead, `color:${accent}`)
      rule(number, `font-family:${mono}`)
      rule(bar, 'height:5px')
      rule(note, `border-color:color-mix(in srgb,${accent} 25%,transparent)`)
      break
    case 'bento-grid':
      rule(grid, 'align-items:stretch')
      for (const item of [grid + '>*', note])
        rule(
          item,
          `border:0;border-radius:min(13px,var(--vcp-radius));background:color-mix(in srgb,${paper} 94%,${ink});padding:14px`,
        )
      rule(grid + '>:first-child', `background:color-mix(in srgb,${secondary} 18%,${paper})`)
      rule(note, 'margin-top:12px')
      break
    case 'finance-terminal':
      rule(
        lead,
        `font-family:${mono};border-bottom:1px solid ${line};padding-bottom:8px;letter-spacing:.02em;margin-bottom:10px`,
      )
      rule(metric, `color:${accent};font-size:36px`)
      rule(' td', `font-family:${mono};padding:5px 9px`)
      rule(' td[data-vcp-number]', 'text-align:right')
      rule(bar, 'height:6px;border-radius:0')
      break
    case 'nordic-magazine':
      rule(lead, `font-family:${serif};border-bottom:1px solid ${secondary};padding-bottom:7px`)
      rule(
        note,
        `font-family:${serif};font-size:16px;border:0;border-left:2px solid ${secondary};padding:2px 0 2px 14px;margin-left:8%`,
      )
      rule(bar, 'height:4px')
      break
    case 'dsh-web':
      rule(lead, `border-left:3px solid ${accent};padding-left:9px`)
      rule(
        note,
        `background:color-mix(in srgb,${accent} 8%,${paper});border:0;border-radius:9px;padding:10px 12px`,
      )
      break
    case 'warm-minimal':
      rule(' h2', 'font-weight:500;letter-spacing:.015em')
      rule(' p', 'line-height:1.85')
      rule(note, 'padding-top:16px')
      break
    case 'ink-letter':
      rule(lead, `font-family:${serif};padding-bottom:7px;border-bottom:1px solid ${line}`)
      rule(' p', `font-family:${serif};font-size:16px;line-height:1.9`)
      rule(note, `text-align:right;font-family:${serif};color:${accent};border:0;padding-top:4px`)
      break
    case 'wabi-sabi':
      rule(' h2', 'font-weight:500;letter-spacing:.07em')
      rule(' p', `font-family:${serif};line-height:2;margin-left:5%`)
      rule(note, 'border:0;padding-top:6px;text-align:right')
      rule(bar, 'height:4px')
      break
    case 'header-framing':
      rule(lead, `background:${ink};color:${paper};padding:10px 14px`)
      rule(' p', `font-family:${serif};font-size:16px;line-height:1.9`)
      rule(' h3', `color:${accent}`)
      break
    case 'maiden-diary':
      rule(lead, `color:${accent};border-bottom:2px dotted ${secondary};padding-bottom:8px`)
      rule(
        note,
        `background:color-mix(in srgb,${secondary} 25%,${paper});border:0;border-radius:12px;padding:10px 12px`,
      )
      break
    case 'cyberpunk-neon':
      rule(lead, `color:${accent};font-family:${mono};border-left:4px solid;padding-left:9px`)
      rule(bar, `background:repeating-linear-gradient(90deg,${accent} 0 8px,transparent 8px 10px)`)
      rule(note, `border-color:${secondary}`)
      break
    case 'brutalism':
      rule(' h2', 'font-weight:850;letter-spacing:-.03em')
      rule(lead, 'border-bottom:2px solid;padding-bottom:8px')
      rule(note, `border:0;background:${ink};color:${paper};padding:10px 12px;font-weight:650`)
      rule(bar, 'height:14px')
      break
    case 'pop-flat':
      rule(lead, `background:color-mix(in srgb,${secondary} 26%,${paper});border-radius:10px;padding:7px 11px`)
      rule(metric, `color:${accent};font-weight:800`)
      rule(bar, 'height:13px')
      break
    case 'y2k-glass':
      rule(
        '',
        `background:linear-gradient(116deg,color-mix(in srgb,${accent} 7%,${paper}),${paper},color-mix(in srgb,${secondary} 9%,${paper}))`,
      )
      rule(
        note,
        `border:1px solid #fffc;border-radius:13px;padding:10px 12px;background:color-mix(in srgb,${paper} 94%,${ink})`,
      )
      rule(bar, `background:linear-gradient(90deg,${accent},${secondary})`)
      break
  }
  return css.join('\n')
}

export function themeCss(slug: string, id = 'vcp-root') {
  if (!Object.hasOwn(builtins, slug) || !/^vcp-(?:root|msg-\d+)$/.test(id)) return ''
  return stylesheet(slug, id, builtins[slug])
}

export function previewCss(slug: string, v: Theme, id = 'vcp-preview', fonts?: FontParts) {
  if (!['vcp-preview', 'vcp-draft-preview', 'vcp-root'].includes(id)) return ''
  const base = Object.hasOwn(builtins, slug) ? slug : appearanceOf(v).template
  const safe = { ...builtins[base || 'porcelain-data'], ...appearanceOf(v) }
  for (const role of ['ink', 'paper', 'accent', 'secondary'] as const) {
    if (/^#[0-9A-Fa-f]{6}$/.test(v?.[role])) safe[role] = v[role]
  }
  const overrides: string[] = []
  const selectors = { title: ' h2', subtitle: ' h3', body: '', deco: ' [data-vcp-kicker]' }
  if (fonts)
    for (const key of Object.keys(selectors) as (keyof FontParts)[]) {
      const available = fonts[key]?.filter(name => /^[\p{L}\p{N} _.-]+$/u.test(name))
      if (available?.length)
        overrides.push(
          '#' +
            id +
            selectors[key] +
            '{font-family:' +
            available.map(n => '"' + n + '"').join(',') +
            ',system-ui,sans-serif}',
        )
    }
  const css = stylesheet(base || '', id, safe)
  return [css, ...overrides].join('\n')
}
