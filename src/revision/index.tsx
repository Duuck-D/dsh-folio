import * as React from 'react'
import type { CardFrame } from '../core/ports.ts'
import type { Work, ToolProps } from '../collection/types.ts'
import { useAutosave } from '../client/autosave.tsx'
import { fingerprint } from '../client/registry.ts'
import { summary } from '../reuse/draft.ts'
import { fragment, materialElement } from './material.ts'
import { Tools, validChartDraft, type ChartDraft } from './tools.tsx'
import { Icon } from '../client/icon.tsx'
import { newId } from '../client/library.ts'
import { errorText } from '../core/model.ts'
import { validateSuggestion, type Suggestion } from '../core/revision.ts'
import { workName } from '../collection/model.ts'
import { plainFrame } from '../collection/snapshot.ts'
import { targets, renderRegion, markRegions, targetFolds } from './regions.ts'
import { requestRevision, revisionWork } from './changes.ts'
import { Canvas } from './canvas.tsx'
import { names, examples, seed, Manual, Excerpt } from './controls.tsx'
import css from './revision.css'

export interface RevisionProps extends Omit<ToolProps, 'items' | 'focus' | 'read' | 'verifyCopies'> {
  paused: boolean
  stored?: boolean
  workspace?: {
    landscape: string
    fresh?: 'blank' | 'note'
    insert: React.MutableRefObject<((frame: CardFrame) => void) | undefined>
    retain: (frame: CardFrame, title: string, intent: AbortSignal) => Promise<void>
  }
  sessionId: string
  libraryId: string
  frame: CardFrame
  original: Work
  save(work: Work, intent: AbortSignal, frame: CardFrame): Promise<void>
}

type Step = { frame: CardFrame; label: string }
type Proposal = Step & { change: Suggestion }

function versionName(title: string) {
  const base = title.replace(/\s*· 新版(?: \d+)?$/, '')
  const match = title.match(/· 新版(?: (\d+))?$/)
  const suffix = match ? ' · 新版 ' + (Number(match[1] || 1) + 1) : ' · 新版'
  return (
    base
      .slice(0, 80 - suffix.length)
      .replace(/[\uD800-\uDBFF]$/, '')
      .trimEnd() + suffix
  )
}

export function Editor(props: RevisionProps) {
  const { original, frame, engine, catalog, call, signal, authorize, save, libraryId, sessionId, back } = props
  const { workspace, stored } = props
  const [tab, switchTab] = React.useState<'region' | 'layout' | 'insert'>('region')
  const [width, size] = React.useState('')
  const [linked, link] = React.useState(!!workspace || !!stored)
  const [id] = React.useState(newId)
  const [history, record] = React.useState<Step[]>([{ frame, label: '原卡' }])
  const [step, move] = React.useState(0)
  const current = history[step].frame
  const parsed = React.useMemo(() => {
    const { root } = plainFrame(engine, current)
    const items = targets(root)
    return { root, items, marked: { ...current, source: markRegions(root, items) } }
  }, [current, engine])
  const [selected, point] = React.useState('')
  const target =
    parsed.items.find(t => t.id === selected) ||
    parsed.items.find(t => t.region.kind === 'title') ||
    parsed.items[0]
  const region = target?.region
  const folds = React.useMemo(() => (target ? targetFolds(parsed.root, target) : []), [parsed, target])
  const [method, mode] = React.useState<'agent' | 'manual'>(workspace ? 'manual' : 'agent')
  const [idea, describe] = React.useState('')
  const [chart, setChart] = React.useState<ChartDraft>()
  const [local, setLocal] = React.useState<Suggestion>()
  const [proposal, propose] = React.useState<Proposal>()
  const [prior, compare] = React.useState(false)
  const [name, rename] = React.useState('')
  const [failure, fail] = React.useState('')
  const [busy, wait] = React.useState<'request' | 'save' | 'material'>()
  const task = React.useRef<AbortController>()
  const panel = React.useRef<HTMLDivElement>(null)
  const targetChoice = React.useRef<HTMLSelectElement>(null)
  React.useLayoutEffect(() => {
    if (!matchMedia('(pointer:coarse)').matches) targetChoice.current?.focus({ preventScroll: true })
    const stop = () => {
      task.current?.abort()
      task.current = undefined
    }
    signal.addEventListener('abort', stop)
    return () => {
      signal.removeEventListener('abort', stop)
      stop()
    }
  }, [signal])
  // A transient disconnect hides the work until identity is confirmed again.
  // Preserve local state. A library or session change unmounts us entirely.
  React.useLayoutEffect(() => {
    if (props.paused) {
      task.current?.abort()
      task.current = undefined
      wait(undefined)
    }
  }, [props.paused])
  const display = proposal?.frame || current
  const changed = !!proposal || step > 0
  const version = React.useMemo(
    () =>
      workspace?.fresh
        ? plainFrame(engine, display)
            .root.querySelector('h1,h2,h3')
            ?.textContent?.trim()
            .slice(0, 80)
            .replace(/[\uD800-\uDBFF]$/, '') || original.title
        : versionName(workName(original)),
    [workspace?.fresh, display, engine, original],
  )
  const title = name.trim() || version
  // A retained step cannot be saved over newer unpreviewed input.
  const pending = (!!local && !proposal) || !!chart
  const changing = !!busy || !!proposal || pending
  // Save manual edits even before the first preview. Never persist prompts
  // or the agent's request state. Raw text stays in the input until validated.
  const standalone =
    !!workspace && (!!workspace.fresh || (!original.designOrigin && !original.origin && !original.issue))
  const draft = React.useMemo(
    () => ({
      source: display.source,
      name,
      linked,
      ...(pending ? { ...(chart ? { chart } : { input: local }), target: target?.id } : {}),
    }),
    [display, name, linked, pending, local, chart, target],
  )
  const cache = useAutosave(
    { libraryId, scope: sessionId, blocked: props.paused },
    workspace ? 'workspace' : 'revision',
    // A rename or a tag edit bumps revision but leaves the design intact.
    JSON.stringify([
      workspace?.fresh || (stored || workspace ? original.id : original.key),
      fingerprint(frame.source),
    ]),
    draft,
    (changed || pending) && !props.paused,
    signal,
    value => {
      if (
        !value ||
        typeof value !== 'object' ||
        !('source' in value) ||
        typeof value.source !== 'string' ||
        !('name' in value) ||
        typeof value.name !== 'string' ||
        value.name.length > 80 ||
        busy
      )
        return false
      const restored = plainFrame(engine, { ...frame, source: value.source })
      const items = targets(restored.root)
      if (!items.length) return false
      const choice = 'target' in value ? items.find(t => t.id === value.target) : undefined
      let manual: Suggestion | undefined
      let table: ChartDraft | undefined
      if ('chart' in value) {
        if (
          !standalone ||
          !choice ||
          'input' in value ||
          !validChartDraft(value.chart) ||
          restored.root.querySelector('[data-folio-bind]')
        )
          return false
        const { kind, metric, unit, table: rows } = value.chart
        table = { kind, metric, unit, table: rows }
      }
      if ('input' in value) {
        if (!choice) return false
        const region = choice.region
        const input = value.input as Suggestion
        if (!input || input.kind !== region.kind) return false
        if (
          'text' in region &&
          'text' in input &&
          typeof input.text === 'string' &&
          input.text.length <= (region.kind === 'title' ? 120 : 800)
        ) {
          manual = { kind: region.kind, text: input.text }
        } else if (JSON.stringify(input) === JSON.stringify(region) && region.kind === 'illustration')
          manual = region
        else manual = validateSuggestion(region, input)
      }
      reset(choice?.id)
      if ('linked' in value && typeof value.linked === 'boolean') link(value.linked)
      switchTab(table ? 'insert' : 'region')
      setChart(table)
      if (manual) {
        setLocal(manual)
        mode('manual')
      }
      const base = { frame, label: '原卡' }
      const same = restored.frame.source === frame.source
      record(same ? [base] : [base, { frame: restored.frame, label: '恢复草稿' }])
      rename(value.name)
      move(same ? 0 : 1)
      return true
    },
  )
  function reset(next = '') {
    fail('')
    propose(undefined)
    compare(false)
    setLocal(undefined)
    describe('')
    setChart(undefined)
    point(next)
  }
  function select(next: string) {
    if (changing || next === target?.id || !parsed.items.some(t => t.id === next)) return
    reset(next)
    if (panel.current) panel.current.scrollTop = 0
  }
  function layout(source: string, label: string, next: string) {
    if (prior || busy || proposal || local || (chart && label !== '图表')) return
    try {
      const result = plainFrame(engine, { ...current, source })
      if (!targets(result.root).length) throw Error('请保留至少一个可编辑区域。')
      if (result.frame.source === current.source) {
        // Swapping two identical paragraphs changes only the active selection.
        select(next)
        if (chart) {
          setChart(undefined)
          fail('')
        }
        return
      }
      const edits = [...history.slice(1, step + 1), { frame: result.frame, label }].slice(-16)
      record([history[0], ...edits])
      move(edits.length)
      reset(next)
      if (tab === 'insert') switchTab('region')
    } catch (e) {
      fail(errorText(e, '未能应用版式。'))
    }
  }
  React.useLayoutEffect(() => {
    if (!workspace) return
    workspace.insert.current = frame => {
      if (changing || prior) throw Error('请先完成当前选区的修改。')
      const next = parsed.root.cloneNode(true) as HTMLElement
      next.append(materialElement(engine, frame))
      const parts = targets(next)
      if (parts.length <= parsed.items.length) throw Error('此素材无法插入当前版式。')
      layout(next.outerHTML, '插入素材', parts[parts.length - 1].id)
      switchTab('region')
    }
    return () => {
      workspace.insert.current = undefined
    }
  })
  async function retain() {
    if (!workspace || !target || task.current || changing || prior || signal.aborted) return
    const job = (task.current = new AbortController())
    wait('material')
    fail('')
    try {
      const material = plainFrame(engine, fragment(parsed.root, target)).frame
      await authorize()
      job.signal.throwIfAborted()
      await workspace.retain(material, target.label, job.signal)
    } catch (e) {
      if (!job.signal.aborted) fail(errorText(e, '无法保存素材。'))
    } finally {
      if (task.current === job) {
        task.current = undefined
        wait(undefined)
      }
    }
  }
  function historyAt(pos: number) {
    if (changing || !history[pos]) return
    reset()
    move(pos)
  }
  function preview(change: Suggestion) {
    const source = renderRegion(parsed.root, target, change)
    // Preview the same clean frame the collection will read back, never
    // editor marks, generated chart nodes or a live message's form state.
    const result = plainFrame(engine, { ...current, source }).frame
    if (result.source === current.source) throw Error('没有可见修改，请换个要求。')
    propose({ frame: result, label: names[region.kind], change })
    compare(false)
    fail('')
  }
  async function suggest() {
    if (!target || prior || signal.aborted || task.current || proposal) return
    const job = (task.current = new AbortController())
    wait('request')
    fail('')
    try {
      const result = await requestRevision({
        call,
        sessionId,
        libraryId,
        requestId: newId(),
        authorize,
        region,
        idea,
        signal: job.signal,
      })
      if (task.current === job && !job.signal.aborted) preview(result)
    } catch (e) {
      if (!job.signal.aborted) fail(errorText(e, '未能获取修改建议。请重试或手动调整。'))
    } finally {
      if (task.current === job) {
        task.current = undefined
        wait(undefined)
      }
    }
  }
  function interrupt() {
    task.current?.abort()
    task.current = undefined
    wait(undefined)
  }
  function manual() {
    if (proposal) setLocal(proposal.change)
    mode('manual')
    fail('')
    propose(undefined)
    compare(false)
  }
  function tryLocal() {
    if (!region || busy || proposal) return
    try {
      preview(local || seed(region))
    } catch (e) {
      fail(errorText(e, '请检查修改内容。'))
    }
  }
  function keep() {
    if (!proposal || busy || prior) return
    // Bound undo memory for unusually large cards. The base is always kept.
    const drafts = [...history.slice(1, step + 1), { frame: proposal.frame, label: proposal.label }].slice(-16)
    record([history[0], ...drafts])
    move(drafts.length)
    reset(target.id)
  }
  async function commit() {
    if (!changed || prior || pending || task.current || signal.aborted) return
    const job = (task.current = new AbortController())
    wait('save')
    fail('')
    try {
      const work = revisionWork(original, id, title, Date.now())
      if (!workspace?.fresh && linked) {
        work.designFrom = original.designFrom || original.key
        work.designParent = stored || workspace ? original.id : undefined
        work.designOrigin = original.designOrigin || (stored || workspace ? undefined : original.origin)
      }
      if (workspace) {
        const charts = engine.chartSources(plainFrame(engine, display).root).map(entry => entry.series)
        work.metrics = Array.from(
          new Set(
            charts
              .map(g => [g.metric, g.unit].filter(Boolean).join(' · ').trim().slice(0, 120))
              .filter(Boolean),
          ),
        ).slice(0, 32)
        work.summary = summary(charts).trim().slice(0, 320)
      }
      await save(work, job.signal, display)
      cache.clear()
    } catch (e) {
      if (!job.signal.aborted) fail(errorText(e, '未能保存新版，草稿已保留。'))
    } finally {
      if (task.current === job) {
        task.current = undefined
        wait(undefined)
      }
    }
  }
  if (props.paused) return null
  if (!target)
    return (
      <div className="fl-empty" role="status">
        <Icon name="locate" size={30} />
        <strong>这张卡没有可单独修改的区域</strong>
        <p>支持独立标题、正文、带颜色的内联 SVG 和原生图表。绑定字段请用「做下一期」更新。</p>
        {workspace && (
          <button
            type="button"
            data-workspace="first-text"
            onClick={() => {
              const next = parsed.root.cloneNode(true) as HTMLElement
              const paragraph = next.ownerDocument.createElement('p')
              paragraph.textContent = '补充一段文字。'
              next.append(paragraph)
              layout(next.outerHTML, '插入正文', 'r1')
            }}
          >
            添加一段正文
          </button>
        )}
        {step < history.length - 1 && (
          <button type="button" onClick={() => historyAt(step + 1)}>
            重做
          </button>
        )}
        {failure && <p role="alert">{failure}</p>}
        <button type="button" onClick={back}>
          返回
        </button>
      </div>
    )
  const editable = !proposal && !prior
  const reference = prior && !proposal
  const source = prior ? (proposal ? current : frame) : proposal?.frame || parsed.marked
  return (
    <section className="rv-editor" data-studio={!!workspace || undefined}>
      <style>{css}</style>
      <div className="rv-board">
        <div className="rv-bar">
          {changed ? (
            <div className="rv-switch" role="group" aria-label="查看修改">
              <button
                type="button"
                data-revision="before"
                aria-pressed={prior}
                onClick={() => compare(true)}
                disabled={!!busy}
              >
                {proposal && step ? '修改前' : '原卡'}
              </button>
              <button
                type="button"
                data-revision="after"
                aria-pressed={!prior}
                onClick={() => compare(false)}
                disabled={!!busy}
              >
                {proposal ? '修改预览' : '当前稿'}
              </button>
            </div>
          ) : (
            <span>
              <Icon name="locate" />
              点选卡片中的区域
            </span>
          )}
          <div className="rv-history">
            <button
              type="button"
              disabled={!step || changing}
              data-revision="undo"
              onClick={() => historyAt(step - 1)}
              title="撤销上一次保留的修改"
            >
              撤销
            </button>
            <button
              type="button"
              disabled={step === history.length - 1 || changing}
              data-revision="redo"
              onClick={() => historyAt(step + 1)}
            >
              重做
            </button>
          </div>
        </div>
        {workspace && (
          <div className="fw-size">
            <span>画布预览</span>
            <div className="rv-switch">
              {['', '375', '768'].map((w, i) => (
                <button
                  type="button"
                  key={w}
                  data-workspace={'width-' + w}
                  aria-pressed={width === w}
                  onClick={() => size(w)}
                >
                  {['自适应', '手机 375', '平板 768'][i]}
                </button>
              ))}
            </div>
          </div>
        )}
        <Canvas
          width={width}
          {...{ engine, catalog, call, target, select, folds }}
          frame={source}
          editable={editable && !busy}
        />
      </div>
      <div className="rv-side" ref={panel}>
        {reference && (
          <div className="rv-main">
            <div className="rv-excerpt" role="status">
              <span>正在查看原卡</span>
              <p>刚才的修改保留在当前稿中。切回当前稿后可继续编辑或保存新版。</p>
            </div>
            <button type="button" data-revision="resume" className="rv-try" onClick={() => compare(false)}>
              返回当前稿
            </button>
          </div>
        )}
        <div className="rv-main" hidden={reference}>
          {cache.banner}
          {workspace && (
            <div className="rv-switch">
              {(['region', 'layout', 'insert'] as const).map((which, i) => (
                <button
                  type="button"
                  key={which}
                  data-workspace={which}
                  aria-pressed={tab === which}
                  disabled={changing}
                  onClick={() => {
                    switchTab(which)
                    fail('')
                  }}
                >
                  {['选区', '版式', '素材'][i]}
                </button>
              ))}
            </div>
          )}
          <label className="rv-label">
            选中区域
            <select
              ref={targetChoice}
              data-revision="region"
              disabled={changing}
              value={target.id}
              onChange={e => select(e.currentTarget.value)}
            >
              {parsed.items.map(option => (
                <option key={option.id} value={option.id} data-kind={option.region.kind}>
                  {names[option.region.kind]} · {option.label}
                </option>
              ))}
            </select>
          </label>
          {workspace && tab === 'insert' && region.kind !== 'chart' && (
            <button
              type="button"
              data-workspace="retain"
              disabled={changing || prior}
              onClick={() => void retain()}
            >
              <Icon name="folder" />
              {busy === 'material' ? '保存中…' : '把选区存为素材'}
            </button>
          )}
          {workspace && tab !== 'region' ? (
            <Tools
              root={parsed.root}
              target={target}
              landscape={workspace.landscape}
              change={layout}
              error={fail}
              insert={tab === 'insert'}
              standalone={standalone}
              draft={chart}
              locked={!!busy}
              update={value => {
                setChart(value)
                fail('')
              }}
            />
          ) : (
            <>
              <div className="rv-excerpt" data-revision="original">
                <span>
                  {proposal
                    ? '修改前'
                    : region.kind === 'chart'
                      ? '图表类型'
                      : region.kind === 'illustration'
                        ? '原色板'
                        : '原文'}
                </span>
                <Excerpt value={region} />
              </div>
              {proposal ? (
                <>
                  <div className="rv-excerpt rv-result" data-revision="proposal" role="status">
                    <span>{method === 'agent' ? 'Agent 建议' : '手动调整'}</span>
                    <Excerpt value={proposal.change} />
                  </div>
                  <div className="rv-row">
                    <button type="button" data-revision="adjust" onClick={manual} disabled={!!busy}>
                      <Icon name="edit" />
                      继续调整
                    </button>
                    <button
                      type="button"
                      data-revision="discard"
                      onClick={() => {
                        propose(undefined)
                        setLocal(undefined)
                        compare(false)
                        fail('')
                      }}
                      disabled={!!busy}
                    >
                      放弃这次修改
                    </button>
                  </div>
                  <button
                    type="button"
                    data-revision="keep"
                    className="rv-try"
                    onClick={keep}
                    disabled={!!busy || prior}
                  >
                    <Icon name="plus" />
                    保留修改，继续选区
                  </button>
                </>
              ) : (
                <>
                  <div className="rv-switch rv-method" role="group" aria-label="修改方式">
                    <button
                      type="button"
                      data-revision="agent"
                      aria-pressed={method === 'agent'}
                      onClick={() => {
                        mode('agent')
                        fail('')
                      }}
                      disabled={!!busy || pending}
                    >
                      <Icon name="spark" />
                      Agent 建议
                    </button>
                    <button
                      type="button"
                      data-revision="manual"
                      aria-pressed={method === 'manual'}
                      onClick={manual}
                      disabled={!!busy}
                    >
                      <Icon name="edit" />
                      手动调整
                    </button>
                  </div>
                  {method === 'agent' ? (
                    <>
                      <label className="rv-label">
                        修改要求
                        <textarea
                          data-revision="idea"
                          placeholder={examples[region.kind]}
                          rows={3}
                          maxLength={800}
                          value={idea}
                          disabled={!!busy}
                          onChange={e => describe(e.currentTarget.value)}
                        />
                      </label>
                      <p className="rv-caption">
                        <Icon name="shield" size={14} />
                        只将上方
                        {region.kind === 'chart'
                          ? '图表类型'
                          : region.kind === 'illustration'
                            ? '色板'
                            : '选中文字'}
                        和修改要求发送给当前会话的模型。
                        {region.kind === 'chart' ? '不发送读数。' : '不附加聊天记录。'}
                      </p>
                      {busy === 'request' ? (
                        <button type="button" data-revision="stop" className="rv-try" onClick={interrupt}>
                          <Icon name="stop" />
                          正在生成建议 · 停止
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-revision="ask"
                          className="rv-try"
                          onClick={() => void suggest()}
                          disabled={prior || !idea.trim() || !!busy}
                        >
                          <Icon name="spark" />
                          获取建议
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <Manual
                        value={local || seed(region)}
                        change={v => {
                          setLocal(v)
                          compare(false)
                          fail('')
                        }}
                      />
                      <button
                        type="button"
                        data-revision="try"
                        className="rv-try"
                        onClick={tryLocal}
                        disabled={!!busy}
                      >
                        <Icon name="preview" />
                        预览调整
                      </button>
                      {pending && (
                        <div className="rv-row rv-caption">
                          <span>请先预览这次调整。</span>
                          <button
                            type="button"
                            className="fl-link"
                            data-revision="reset"
                            onClick={() => {
                              setLocal(undefined)
                              fail('')
                            }}
                          >
                            放弃调整
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
              {region.kind === 'chart' && (
                <p className="rv-note">
                  {workspace && !original.issue
                    ? '点「素材」可编辑工作室插入的图表。'
                    : '这里仅改图表外观。更新读数请用「做下一期」。'}
                </p>
              )}
            </>
          )}
          {failure && (
            <p role="alert" className="fl-error">
              {failure}
            </p>
          )}
        </div>
        <footer hidden={reference}>
          {changed && (
            <label className="rv-label">
              新版名称
              <input
                data-revision="name"
                maxLength={80}
                placeholder={version}
                value={name}
                disabled={!!busy}
                onChange={e => rename(e.currentTarget.value)}
              />
            </label>
          )}
          {workspace?.fresh ? (
            <p>保存到作品库，之后可继续修改和回看版本。</p>
          ) : (
            <label className="fw-link">
              <input
                type="checkbox"
                data-revision="link"
                checked={linked}
                disabled={!!busy}
                onChange={e => link(e.currentTarget.checked)}
              />
              {stored || workspace ? '加入设计历史，保留版本关联' : '保留设计来源，方便沿用到下一期'}
            </label>
          )}
          {!workspace?.fresh && <p>另存独立作品，原卡和系列读数保持不变。</p>}
          <button
            type="button"
            className="fl-main"
            data-revision="save"
            disabled={!changed || !!busy || prior || pending}
            onClick={() => void commit()}
          >
            <Icon name="check" />
            {busy === 'save' ? '正在保存…' : workspace?.fresh ? '保存作品' : '确认并保存新版'}
          </button>
        </footer>
      </div>
    </section>
  )
}
