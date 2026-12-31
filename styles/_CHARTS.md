# 对比与趋势

让读者能从图上读出结论，也能核对原始数据。下面是虚构样本，生成时用实际观测替换。卡片直接写在正文中，示例里的代码围栏只用于展示语法。

自由设计时在根内写自己的样式，省略 `data-vcp-style`。用 `--vcp-accent` 控制图形主色，`--vcp-paper` 和 `--vcp-ink` 控制读数提示的文字和背景。可参阅[独立排版的比较图](../examples/free-report.html)。下方例子显式采用预设或结构兜底，方便集中查看数据语法。

## 跨卡对比

把指标名写在图表组的 `data-folio-metric` 上，例如 `data-folio-metric="交付量"`。同一指标跨卡沿用相同名称、单位和标签，时间范围放在标题里。卡内有多个图表时分别标记。如果图表缺少指标名，先看原卡并确认统计口径。

只有各项互不重叠、相加有意义时才给图表组加 `data-folio-aggregate="sum"`。两张图都声明后，合计也只使用成对的有效值。温度、比例、均值和目标完成率不要求和。图表的 `data-total` 表示每一项共用的目标，画页会分别计算两张卡的完成率。

| 数据 | 对比时的处理 |
| --- | --- |
| 分类顺序不同 | 用去掉首尾空白后的标签对齐。标签不能重复或为空。先列基准卡中的项目，再列另一侧新增的项目 |
| 缺失与零 | 未记录和缺失单独标注。真实的零保留，基准为零或负数时只算绝对变化 |
| 百分数 | 80% 到 85% 显示增加 5 个百分点 |
| 趋势图 | 两边都写 `data-x` 时，同名时间点必须同坐标。都省略时按标签先后对齐。无法确定顺序时直接展示原卡 |
| 统计口径冲突 | 不自动转换单位，也不从像素、普通 HTML 或脚本结果猜测数据。交付量和返工量即使都以“项”为单位，也应使用不同的指标名 |

## 看谁增加得多

每行填标签和带符号的数值。组上写单位，一组只使用一种量纲。标题说出结论，注解交代基准和缺口。

```html
<div id="vcp-root" data-vcp-style="porcelain-data">
  <div data-vcp-kicker>库存盘点 <span>今日净变化</span></div>
  <h2>东区增量最大，西区减少了 8 件</h2>
  <div data-folio-bars="件" data-folio-metric="库存净变化" data-folio-aggregate="sum">
    <span data-value="24">东区</span>
    <span data-value="-8">西区</span>
    <span data-value="12">南区</span>
    <span data-value="0">北区</span>
  </div>
  <p data-vcp-note>四个仓库合计增加 28 件。斜纹表示库存减少。</p>
</div>
```

插件以同一刻度向零点两侧绘制条形。负值带斜纹和负号，0 保留数字，空值显示横线。输入 `2.00` 会保留末尾的零。把千位分隔符、百分号和单位放在数值属性之外。

## 看离目标还有多远

只有各项共用同一个正数目标时才写 `data-total`。目标 10 件时，7 件占七成，12 件保留实际值，满格并标出超额。出现负数时，改用零点两侧的比较。标注多个不同目标时，直接展示原值、目标和达成率表格。

```html
<div id="vcp-root" data-vcp-style="auto">
  <h2>乙组超额 2 件，甲组还差 3 件</h2>
  <div data-folio-bars="件" data-folio-metric="完成量" data-total="10">
    <span data-value="7">甲组</span>
    <span data-value="12">乙组</span>
  </div>
</div>
```

## 看变化发生在什么时候

等间距序列可以省略 `data-x`。不等间距时，每行都给出来自同一时间基准的递增数字，例如自起点起的小时数。标签照常写给读者看。对已知缺测保留一行空的 `data-value`，折线会在该处断开。

```html
<div id="vcp-root" data-vcp-style="porcelain-data">
  <div data-vcp-kicker>观测记录 <span>08:00 — 18:00</span></div>
  <h2>下午两点测得当天最高温 18 °C</h2>
  <div data-folio-trend="°C" data-folio-metric="气温">
    <span data-value="7" data-x="8">08:00</span>
    <span data-value="11" data-x="9">09:00</span>
    <span data-value="10" data-x="10">10:00</span>
    <span data-value="" data-x="11">11:00</span>
    <span data-value="15" data-x="12">12:00</span>
    <span data-value="18" data-x="14">14:00</span>
    <span data-value="16" data-x="15">15:00</span>
    <span data-value="17" data-x="16">16:00</span>
    <span data-value="12" data-x="18">18:00</span>
  </div>
  <p data-vcp-note>11 点缺少记录。最后一次读数比观测峰值低 6 °C。</p>
</div>
```

- 读者可以悬停或点按图面，也可以按 Tab 聚焦，用方向键逐点查看，Home 和 End 跳到首尾。读数取最近的实际样本。下方的“原始数据”可展开核对。
- 时间重复、倒序、部分缺坐标、仅有一个时间点或全都缺失时，插件展示说明和原始表格。不要擅自重排、补齐或平滑数据。
- 条形和趋势容器的直接子元素全部使用 `<span data-value="…">标签</span>`。标签用纯文字，额外说明写在容器外。提供同页文字结论，便于导出和小屏阅读。
- 如果同组中已有带 `data-value` 的记录，个别纯文字 `span` 漏写该属性时仍保留原位置，并在图下提示。已知缺测请明确写 `data-value=""`，这时只保留缺口，不提示漏填。时间坐标仍须完整。请勿在图表数据行中嵌入表单或按钮。
- 这些图形由静态渲染器生成，可信模式关闭也能使用。在独立脚本页面内请使用自包含的绘图方式。多序列、误差范围、不同量纲或需精确复制的报表优先使用表格，必要时手绘带图例和坐标的 SVG。

## 将读数绑定到文字

需要[做下一期](../docs/reuse.md)时，把数据放在原生图表中，在图表外的文字元素上写 `data-folio-bind`。一个字段占一个不含子元素的文字节点，如 `span`、`strong`、`small`、`p`、标题或表格单元格。为每个字段写入可直接阅读的初始值，方便在未加载画页的环境中查看。完整示例见[小鲸邮局](../examples/whale-post-bound.html)。

```html
<div id="vcp-root" data-folio-issue="12">
  <h2 data-folio-static>小鲸邮局 <small data-folio-bind="issue">第 12 期</small></h2>
  <p><strong data-folio-bind="sum">156</strong> <span data-folio-bind="unit">封</span> · <span data-folio-bind="change">比上期多 38 封</span></p>
  <div data-folio-bars="封" data-folio-metric="投递量" data-folio-aggregate="sum">
    <span data-value="68" data-previous="46">月牙岛</span>
    <span data-value="52" data-previous="40">珊瑚岛</span>
    <span data-value="36" data-previous="32">薄荷岛</span>
  </div>
  <p data-folio-bind="highlights">月牙岛最多，68 封，比上期多 22 封，变化幅度也最大</p>
</div>
```

| 字段 | 结果 |
| --- | --- |
| `issue` | 读取根节点 `data-folio-issue` 的正整数，显示“第 12 期”。新草稿承接原卡或刚保存的期次 |
| `unit`、`value` | 图表单位、指定项目的原始读数。后者需写 `data-folio-item="月牙岛"`，保留小数位 |
| `sum`、`delta`、`change` | 可加图表的本期有效值合计、带符号的合计变化、变化说明。增量只使用两期都有数值的项目 |
| `item-change` | 由 `data-folio-item` 指定项目，说明本期相对上期的变化。百分比的差用百分点 |
| `max`、`max-label`、`max-note` | 本期最高读数、对应的所有标签、带单位的文字结论 |
| `largest-change-label`、`largest-change` | 按变化绝对值找出幅度最大的项目，提供标签或结论。并列时列出多个项目，持平时不指定第一名 |
| `highlights` | 合并最高读数与最大变化的结论，两者落在同一项时只报一次数字 |

单图可省略图表选择。多图在文字节点上写 `data-folio-for="投递量"`，对应唯一的 `data-folio-metric`。同指标多图可分别给图表指定不同的 `data-folio-key`，此时 `data-folio-for` 使用该键。字段只接受表中名称，不执行表达式。无法唯一匹配时保留原文供核对。

`data-previous` 仅在确有上期读数时填写。进入下一期后，画页按标签和时间坐标从所选原卡读取基准，新增或缺失的项目不计入变化。没有有效读数时显示“—”或“暂无读数”，没有可比项时不计算变化。稳定的栏目名称和折叠标题可标 `data-folio-static`，含数字的未绑定文字仍需核对。

参阅[比例复核](_METRICS.md)、[风格索引](_INDEX.md)及[交互与导出](../VCP-INTERACTIONS.md)。
