import * as React from 'react'
import { number } from '../core/metrics.ts'
import { fraction, nearest } from '../core/series.ts'
import { workName } from './model.ts'
import { trendMetrics, trendPaths, trendSeries, type TrendPeriod, type TrendPoint } from './trend.ts'
import type { ToolProps, Work } from './types.ts'
import css from './trends.css'

type Result = ReturnType<typeof trendMetrics>
type Plot = ReturnType<typeof trendSeries>
const position = (value: number) => value * 100 + '%'
const more = '从原卡「做下一期」，保存后选择「存入作品库」。'

function Chart({ plot, item, metric }: { plot: Plot; item: string; metric: string }) {
  const { points, count } = plot
  const { high, low } = plot.scale!
  const [index, move] = React.useState(points.length - 1)
  const point = points[index]
  const ticks = low === high ? [low] : [high, low]
  const zero = fraction(0, low, high)
  if (zero > 0.14 && zero < 0.86 && low < 0 && high > 0) ticks.push(0)
  const path = React.useMemo(
    () =>
      points.map(p => (p.y === undefined ? '' : (p.join ? 'L' : 'M') + p.x * 1000 + ' ' + p.y * 300)).join(' '),
    [points],
  )
  function locate(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width) move(nearest(points, (event.clientX - box.left) / box.width))
  }
  function key(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        move(Math.max(0, index - 1))
        break
      case 'ArrowRight':
      case 'ArrowUp':
        move(Math.min(points.length - 1, index + 1))
        break
      case 'Home':
        move(0)
        break
      case 'End':
        move(points.length - 1)
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
  }
  const title = '第 ' + point.issue + ' 期 · ' + item
  const delta = point.change === '—' ? '' : '较上期 ' + point.change
  const first = points[0].issue
  const end = points.at(-1)!.issue
  return (
    <section className="flt-figure">
      <header data-trend="reading">
        <div>{title}</div>
        <strong>{point.reading}</strong>
        {delta && <span>{delta}</span>}
      </header>
      <div className="flt-axes">
        <div className="flt-ticks" aria-hidden="true">
          {ticks.map(value => (
            <span key={value} style={{ top: position(1 - fraction(value, low, high)) }}>
              {number(value)}
            </span>
          ))}
        </div>
        <div
          className="flt-plot"
          data-trend="plot"
          tabIndex={0}
          role="slider"
          aria-label={metric + '，' + item + '，按方向键逐期查看'}
          aria-valuemin={1}
          aria-valuemax={points.length}
          aria-valuenow={index + 1}
          aria-valuetext={[title, point.reading, delta].filter(Boolean).join('，')}
          onPointerDown={locate}
          onPointerMove={locate}
          onKeyDown={key}
        >
          {ticks.map(value => (
            <i key={value} className="flt-grid" style={{ top: position(1 - fraction(value, low, high)) }} />
          ))}
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path d={path} vectorEffect="non-scaling-stroke" />
          </svg>
          <i className="flt-guide" style={{ left: position(point.x) }} />
          {points.map(
            (p, i) =>
              p.y !== undefined &&
              (points.length < 50 || i === index || !p.join || !points[i + 1]?.join) && (
                <i
                  key={p.issue}
                  className="flt-dot"
                  data-active={i === index || undefined}
                  style={{ left: position(p.x), top: position(p.y) }}
                />
              ),
          )}
        </div>
        <div className="flt-dates" aria-hidden="true">
          <span>第 {first} 期</span>
          {(end - first) % 2 === 0 && <span>第 {first + (end - first) / 2} 期</span>}
          <span>第 {end} 期</span>
        </div>
      </div>
      <small>{count} 期有读数 · 点按图表或用方向键查看</small>
    </section>
  )
}

function Records({ points }: { points: TrendPoint[] }) {
  return (
    <div className="flt-ledger" tabIndex={points.length > 8 ? 0 : undefined}>
      <table data-trend="table" aria-label="各期读数与变化">
        <thead>
          <tr>
            <th scope="col">期号</th>
            <th scope="col">读数</th>
            <th scope="col">较上期</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point, i) => {
            const start = i ? points[i - 1].issue + 1 : point.issue
            return (
              <React.Fragment key={point.issue}>
                {start < point.issue && (
                  <tr className="flt-gap">
                    <td colSpan={3}>
                      第 {start}
                      {start + 1 < point.issue && '–' + (point.issue - 1)} 期未收录
                    </td>
                  </tr>
                )}
                <tr data-issue={point.issue}>
                  <th scope="row">第 {point.issue} 期</th>
                  <td>{point.reading}</td>
                  <td>{point.change}</td>
                </tr>
              </React.Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Readings({ result }: { result: Result }) {
  const { metrics, notes } = result
  const [index, select] = React.useState(0)
  const [label, choose] = React.useState<string>()
  const metric = metrics[index]
  const item = label ?? (metric?.sum ? '' : metric?.initial)
  const plot = React.useMemo(() => metric && trendSeries(metric, item), [metric, item])
  const gap = plot && plot.count >= 2 && plot.points.some((p, i) => i > 0 && !p.join)
  return (
    <>
      {metric && (
        <div className="flt-selects">
          <label>
            指标
            <select
              data-trend="metric"
              value={index}
              onChange={e => {
                select(Number(e.currentTarget.value))
                choose(undefined)
              }}
            >
              {metrics.map((entry, i) => (
                <option key={i} value={i}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {metric.sum ? '查看' : '项目'}
            <select data-trend="item" value={item} onChange={e => choose(e.currentTarget.value)}>
              {metric.sum && <option value="">合计</option>}
              {metric.labels.map(name => (
                <option value={name} key={name}>
                  {name === '合计' ? '项目 · 合计' : name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {(!plot || plot.count < 2) && (
        <p role="status" data-trend="note">
          {metric?.comparable
            ? '这项读数不足两期，请切换项目。'
            : (!metric ? '未找到可用的原生图表。' : '没有两期能对齐的读数。') +
              '同类图表需标明相同的指标、单位和项目。' +
              more}
        </p>
      )}
      {plot && (
        <div className="flt-results" data-chart={plot.count >= 2 || undefined}>
          {plot.count >= 2 && (
            <Chart key={JSON.stringify([index, item])} plot={plot} item={item || '合计'} metric={metric.name} />
          )}
          <Records points={plot.points} />
        </div>
      )}
      {(notes.length > 0 || gap || plot?.partial) && (
        <p className="flt-notes" data-trend="note">
          {plot?.partial && '合计按各期有效项目计算，增减只算两期都有读数的项目。'}
          {gap && '缺期、缺测或合计范围变化处不连线。'}
          {notes.join('')}
        </p>
      )}
    </>
  )
}

function LoadPath({ path, signal, read, engine, authorize }: ToolProps & { path: Work[] }) {
  const [result, loaded] = React.useState<Result>()
  const [error, fail] = React.useState('')
  const [attempt, retry] = React.useState(0)
  React.useLayoutEffect(() => {
    let active = true
    const stopped = () => !active || signal.aborted
    async function load() {
      if (stopped()) return
      await authorize()
      const periods: TrendPeriod[] = []
      for (const work of path) {
        if (stopped()) return
        const frame = await read(work)
        if (stopped()) return
        const root = engine.staticCard(frame.source, false, true)
        const charts = engine
          .chartSources(root)
          .map(({ element, series }) => ({ ...series, key: element.dataset.folioKey }))
        periods.push({ issue: work.issue!, charts })
      }
      if (stopped()) return
      await authorize()
      if (!stopped()) loaded(trendMetrics(periods))
    }
    void load().catch(() => {
      if (!stopped()) fail('部分期次无法读取，请重试或返回作品库核对作品。')
    })
    return () => {
      active = false
    }
  }, [path, signal, read, engine, authorize, attempt])
  if (error)
    return (
      <p role="alert" data-trend="note">
        {error}
        <button
          type="button"
          data-trend="retry"
          onClick={() => {
            fail('')
            retry(attempt + 1)
          }}
        >
          重试
        </button>
      </p>
    )
  if (!result) return <p role="status">正在读取这 {path.length} 期的图表…</p>
  return <Readings result={result} />
}

export function Trends(props: ToolProps) {
  const { items, focus } = props
  const paths = React.useMemo(() => trendPaths(items, focus), [items, focus])
  const [tipId, select] = React.useState<string>()
  const tip = paths.tips.find(t => t.id === tipId) ?? paths.tips[paths.selected]
  const path = React.useMemo(() => (tip ? paths.path(tip) : []), [paths, tip])
  return (
    <div className="fl-trend">
      <style>{css}</style>
      <div className="flt-context">
        <h2>{workName(focus) || focus.title}</h2>
        {paths.tips.length > 1 && (
          <label className="flt-branch">
            分支
            <select data-trend="branch" value={tip.id} onChange={e => select(e.currentTarget.value)}>
              {paths.names.map((name, i) => (
                <option key={paths.tips[i].id} value={paths.tips[i].id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        {paths.tips.length === 1 && tip.branch && <div className="flt-caption">{paths.names[0]}</div>}
      </div>
      {paths.collision && <p data-trend="note">同一分支有多条路径，已按保存时的上期记录分开显示。</p>}
      {path.length < 2 ? (
        <p role="status" data-trend="note">
          这条路径还没有两期作品。{more}
        </p>
      ) : (
        <LoadPath {...props} key={path.map(w => w.id + '.' + w.revision).join('/')} path={path} />
      )}
    </div>
  )
}
