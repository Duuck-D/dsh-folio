// User-facing strings only. CSV aliases and render states are stable identifiers
// and do not change when wording or the display language changes.
export const themeText = {
  unknown: '未匹配风格',
  unavailable: '风格加载失败',
  retry: '风格加载失败，请重新打开',
  loading: '正在读取风格…',
  picker: '临时换肤',
  currentCard: '只更改这张卡',
  original: '原始样式',
  personal: '我的风格',
  builtins: '内置风格',
  switchCard: '仅切换当前卡片的风格',
}

export const tableText = {
  size: '表格超过 1 MB，请分批导入。',
  empty: '请粘贴有项目和本期数值的表格。',
  limit: '最多导入 5,000 行、32 列。',
  quote: '双引号只能包围整个字段。',
  trailing: '引号后有多余字符，请检查分隔符。',
  unclosed: 'CSV 中的双引号没有闭合。',
  batch: '含期号的表格请使用「批量做下一期」。',
  duplicate: '列名重复，请保留唯一的项目、读数、单位、指标和坐标列。',
  noRows: '表头下没有数据。',
  noHeader: '无表头时依次提供项目、本期、单位、指标和时间坐标，至少前两列。',
  width: (line: number) => '第 ' + line + ' 行列数不一致。缺值请留空单元格。',
  emptyLabel: '标签为空',
  duplicateLabel: '标签重复，无法唯一定位',
  metric: (value: string) => '指标不同（' + value + '）',
  unit: (value: string) => '单位不同（' + value + '）',
  invalidValue: '数值无效',
  invalidAxis: '原图时间坐标无效',
  invalidTime: '时间坐标无效或口径不同',
  timeMismatch: '同名时间点的坐标不同',
  uniqueTime: '新增时间点需有唯一坐标',
}

export const periodText = {
  hint: '多图请使用「期号、图号、项目、本期」或 issue,chart,label,value。可增加单位、指标和时间坐标列核对。',
  first: '请先确认上期期号和图表。',
  issueHeader: '请使用含「期号」、issue 或 period 的表头。',
  duplicate: '列名为空或重复，请检查表头。',
  invalidHeader: '请检查表头。支持期号、图号、项目、本期、单位、指标和时间坐标。',
  charts: '多图时请提供期号、图号、项目和本期四列。',
  missingLabel: '请在期号后填写图表项目名。',
  width: (line: number) => '第 ' + line + ' 行列数与表头不一致。',
  issue: (line: number) => '第 ' + line + ' 行期号无效。',
  repeatedIssue: (issue: number) => '第 ' + issue + ' 期重复。',
  limit: '每批最多 24 期。',
  chart: (line: number) => '第 ' + line + ' 行请填写有效图号，从 1 开始。',
  noRows: '请在表头下填写数据。',
  gap: (first: number, missing: number) =>
    '请从第 ' + first + ' 期开始，连续填写期号。缺少第 ' + missing + ' 期。',
  place: (issue: number, chart: number) => '第 ' + issue + ' 期 · 图 ' + chart + ' · ',
  added: (label: string) => '无法匹配项目「' + label + '」。如需新增，请先单期编辑。',
  missing: (label: string) => '缺少项目「' + label + '」。缺测请保留项目并留空读数。',
}
