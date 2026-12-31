import { type Series, numeric } from '../core/series.ts'
import { parseRecords, reconcileImport } from '../core/tabular.ts'

type Entry = Parameters<typeof reconcileImport>[1][number]
const columns = ['期号', '图号', '项目', '本期', '单位', '指标', '时间坐标']

// A batch declares every reading, including explicit blanks. Never infer a
// missing column, add a label, or carry forward an unobserved period.
export function parsePeriods(groups: Series[], text: string, first: number) {
  if (!groups.length || !Number.isSafeInteger(first) || first <= 0 || first > 999999999)
    throw Error('请先确认上期期号和图表。')
  const [header, ...rows] = parseRecords(text)
  const issueIndex = header.indexOf('期号')
  if (issueIndex === -1) throw Error('请使用含「期号」的表头。')
  if (header.some(key => !key) || new Set(header).size !== header.length)
    throw Error('列名为空或重复，请检查表头。')
  const long = header.includes('项目') && header.includes('本期')
  if (long && header.some(key => !columns.includes(key)))
    throw Error('请检查表头。支持 ' + columns.join('、') + '。')
  if (!long && groups.length !== 1) throw Error('多图时请提供期号、图号、项目和本期四列。')
  if (!long && header.length < 2) throw Error('请在期号后填写图表项目名。')
  const periods = new Map<number, Entry[][]>()
  for (const [i, row] of rows.entries()) {
    if (row.length !== header.length) throw Error('第 ' + (i + 2) + ' 行列数与表头不一致。')
    if (!/^[1-9]\d{0,8}$/.test(row[issueIndex])) throw Error('第 ' + (i + 2) + ' 行期号无效。')
    const issue = Number(row[issueIndex])
    if (!long && periods.has(issue)) throw Error('第 ' + issue + ' 期重复。')
    const charts: Entry[][] = periods.get(issue) || groups.map(() => [])
    periods.set(issue, charts)
    if (periods.size > 24) throw Error('每批最多 24 期。')
    if (long) {
      const cell = (key: string) => row[header.indexOf(key)]
      const chart = cell('图号') ?? (groups.length === 1 ? '1' : '')
      const target = charts[Number(chart) - 1]
      if (!/^[1-9]\d*$/.test(chart) || !target) throw Error('第 ' + (i + 2) + ' 行请填写有效图号，从 1 开始。')
      target.push({
        label: cell('项目'),
        raw: cell('本期'),
        unit: cell('单位'),
        metric: cell('指标'),
        time: cell('时间坐标'),
      })
    } else {
      header.forEach((label, j) => {
        if (j !== issueIndex) charts[0].push({ label, raw: row[j] })
      })
    }
  }
  if (!periods.size) throw Error('请在表头下填写数据。')
  return [...periods]
    .sort(([a], [b]) => a - b)
    .map(([issue, charts], index) => {
      if (issue !== first + index)
        throw Error('请从第 ' + first + ' 期开始，连续填写期号。缺少第 ' + (first + index) + ' 期。')
      return {
        issue,
        groups: groups.map((group, i) => {
          const plan = reconcileImport(group, charts[i])
          const place = '第 ' + issue + ' 期 · 图 ' + (i + 1) + ' · '
          const conflict = plan.conflicts[0]
          if (conflict) throw Error(place + conflict.label + ' ' + conflict.reason)
          if (plan.additions.length)
            throw Error(place + '无法匹配项目「' + plan.additions[0].label + '」。如需新增，请先单期编辑。')
          if (plan.missing.length)
            throw Error(place + '缺少项目「' + plan.missing[0].label + '」。缺测请保留项目并留空读数。')
          const rows = group.rows.slice()
          for (const { index, raw } of plan.matches)
            rows[index] = { ...rows[index], raw, value: raw ? numeric(raw) : null }
          return { ...group, rows }
        }),
      }
    })
}
