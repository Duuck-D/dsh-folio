import { lstatSync, readFileSync } from 'node:fs'
import { charts, styleGuide } from '../design/guide.ts'
import { record, type StyleDocument, type Preferences } from '../core/model.ts'
import { replaceFile, directory, stateFile, fail } from './files.ts'
import { Fonts, type FontConfig } from './fonts.ts'
import { Styles } from './styles.ts'

const report =
  '用户指定格式优先。最终回复含多项任务结果、验收、数据对比、趋势或流程时，主动用一张画页卡片代替 Markdown 表格或清单。进度和简单问答直答，源码照常交付，文件链接放卡外。\n桌面对话约860px，汇报首屏给结论、关键值、单位和异常。标题20–28px，数字28–36px，内边距12–20px。并排分栏，短报告一屏，窄屏再堆叠。避免大封面和长海报，勿裁切。'
const optional = '用户要求卡片或有助于阅读、对比、交互时可用画页。简单问答直答，源码用代码块，文件直接交付。'
function protocol(active: boolean) {
  return [
    '## Folio 画页',
    active ? report : optional,
    '另起行写 <div id="vcp-root">…</div>，不加代码围栏。<style> 和脚本放在根内，宽度自适应。SVG 带 viewBox，图片带 alt。支持 $$公式$$ 和 <pre><code class="language-mermaid">…</code></pre>。',
    '脚本默认禁用，优先 details。快捷回复 onclick="input(\'回复文字\')"，标明发送内容。',
  ].join('\n')
}
interface State {
  render: boolean
  aesthetic: boolean
  selected: StyleDocument | null
  personalFonts: boolean
}
function readInitial(styles: Styles): State {
  let saved: Record<string, unknown> = {}
  try {
    const stat = directory() && lstatSync(stateFile, { throwIfNoEntry: false })
    if (stat && stat.isFile() && stat.nlink === 1 && stat.size <= 64 * 1024)
      saved = record(JSON.parse(readFileSync(stateFile, 'utf8')))
  } catch {
    /* new profile */
  }
  const render = saved.render !== false
  return {
    render,
    aesthetic: render && saved.aesthetic === true,
    selected: styles.restore(saved.style),
    personalFonts: saved.personalFonts === true,
  }
}
function serialize(s: State) {
  return JSON.stringify({
    render: s.render,
    aesthetic: s.aesthetic,
    personalFonts: s.personalFonts,
    style: s.selected?.slug || '',
  })
}

/** All callers see an immutable committed state while a filesystem write is pending. */
export class Profile {
  readonly styles = new Styles()
  private state = readInitial(this.styles)
  private guide = styleGuide(this.state.selected)
  readonly fonts: Fonts
  constructor(config: FontConfig) {
    this.fonts = new Fonts(config, () => this.state.personalFonts)
  }
  get prompt() {
    if (!this.state.render) return ''
    return protocol(this.state.aesthetic) + '\n' + (this.state.aesthetic ? this.guide : charts)
  }
  get preference() {
    const { selected, aesthetic } = this.state
    const v = selected?.visual
    return {
      aesthetic,
      preferredStyle: selected?.slug || '',
      styleLabel: v?.label || '',
      swatches: v ? [v.accent, v.secondary, v.paper] : [],
    }
  }
  get snapshot(): Preferences {
    const { fontsRoot, extraFonts } = this.fonts.info
    return {
      ...this.preference,
      hostVersion: __FOLIO_VERSION__,
      render: this.state.render,
      fontsRoot,
      extraFonts,
    }
  }
  private async commit(patch: Partial<State>) {
    const next = { ...this.state, ...patch }
    if (!next.render) next.aesthetic = false
    const text = serialize(next)
    if (text !== serialize(this.state)) {
      directory(undefined, true)
      await replaceFile(stateFile, text)
    }
    if (this.state.selected !== next.selected) this.guide = styleGuide(next.selected)
    if (this.state.personalFonts !== next.personalFonts) this.fonts.refresh()
    this.state = next
  }
  async set(input: Record<string, unknown>) {
    if (typeof input.render !== 'boolean') fail('bad-request', '请指定渲染状态')
    await this.commit({ render: input.render, aesthetic: input.aesthetic === true })
    return this.snapshot
  }
  async select(input: Record<string, unknown>) {
    if (input.activate && !this.state.render) fail('disabled', '请先开启 HTML 渲染')
    const selected = await this.styles.get(input.style)
    await this.commit({ selected, aesthetic: input.activate === true || this.state.aesthetic })
    return this.preference
  }
  async changeFont(value: unknown, add: boolean) {
    if (value !== 'personal') fail('bad-request', '仅能启用或停用本实例的自备字体目录')
    if (add) directory('fonts', true)
    await this.commit({ personalFonts: add })
    return { extraFonts: this.fonts.info.extraFonts }
  }
  async save(input: Record<string, unknown>, create: boolean) {
    const doc = await this.styles.save(input, create)
    if (doc.slug === this.state.selected?.slug) await this.commit({ selected: doc })
    return { slug: doc.slug }
  }
  remove(slug: unknown) {
    return this.styles.remove(slug, async removed => {
      if (this.state.selected?.slug === removed) await this.commit({ selected: null })
    })
  }
}
