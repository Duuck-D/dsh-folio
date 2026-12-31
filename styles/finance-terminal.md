# 金融终端（finance-terminal）

> - 主义/流派：内置风格
> - 适用场景：核对收支、预算、财报、报价变化
> - 标签：财务, 预算, 财报, 行情, 表格, 等宽
> - 色板（底色、文字、主色、辅助色）：`#0F1C28` / `#E1EAF2` / `#45D3BD` / `#6C93C2`
> - 字体：等宽数字与系统无衬线中文

## 设计思路

让读者按行复算。先标明时点、币种、单位和口径，再展示原值、基准和变化。把方向写成正负号或增减文字。

## 怎么排

- 标题行注明区间和单位，等宽数字按小数点对齐，变化量保留正负号。
- 相同列采用相同精度。百分比和百分点分开写。基数为零时不给无意义的增长率。保留缺失标记，实际与预测分列。
- 默认标题 19 px，内边距 18 px，圆角 6 px，细描边。窄屏优先保证正文可读。
- 柱从零起，涨跌同时用符号和文字，数据不足不画趋势。静止。

## 什么时候换风格

只需突出一个结果，选 [Apple 极简](./apple-minimal.md)。讨论是否应该调预算，选 [编辑极简](./editorial-minimal.md)。

## 独立示例

```html
<div id="vcp-root" data-vcp-style="finance-terminal">
  <div data-vcp-kicker>收支明细 <span>示例 · 4 月 · 元</span></div>
  <h2>本月结余 800 元</h2>
  <table><thead><tr><th scope="col">项目</th><th scope="col" style="text-align:right">金额</th></tr></thead>
  <tbody><tr><th scope="row">收入</th><td data-vcp-number>+2,000.00</td></tr>
  <tr><th scope="row">支出</th><td data-vcp-number>−1,200.00</td></tr></tbody></table>
  <div data-vcp-note>结余占本月收入的 40%。</div>
</div>
```

可单独借鉴配色、字体或间距。版式由回答内容决定，整套预设仅在用户指定或需要兜底时使用。参见[风格索引](./_INDEX.md)与[设计规范](../DESIGN.md)。
