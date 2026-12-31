# 青瓷蓝（porcelain-data）

> - 主义/流派：内置风格
> - 适用场景：数量、排名、进度对比，也适合有序时间趋势
> - 标签：数据, 排名, 对比, 周报, 趋势, 进度
> - 色板（底色、文字、主色、辅助色）：`#F7F2EB` / `#081F5C` / `#334EAC` / `#7096D1`
> - 字体：系统宋体标题，正文使用系统阅读字体

## 设计思路

读者最想知道哪项更高、高多少。先写结论，再把标签、同一比例尺和原值放到一行。保留可比的精度。

## 怎么排

- 汇总数字居左，右侧做等距比较，窄屏上下排。
- 排名可按高低排，星期、年龄段和时间序列保留自然顺序。比较数量可用最大值作分母，完成率必须用目标值。差异很小时直接标出差值。
- 默认标题 23 px，内边距 24 px，圆角 12 px，无阴影。窄屏优先保证正文可读。
- 蓝色明度对应量级，最大值用深蓝。仅悬停标亮。

## 新卡优先使用原始数值

用[画页的数据图形](_CHARTS.md)传入真实值、单位和采样时刻，插件负责等比例排布和断点。在 HTML 文件中单独复用本页示例时，仍可按示例手算宽度。

## 什么时候换风格

只有一项且要聚焦成果，选 [Apple 极简](./apple-minimal.md)。要逐行复核成本、收入和变动率，选 [金融终端](./finance-terminal.md)。

## 独立示例

```html
<div id="vcp-root" data-vcp-style="porcelain-data">
  <div data-vcp-kicker>任务完成量 <span>周一至周三 · 项</span></div>
  <h2>周三完成量是周一的两倍</h2>
  <div style="display:grid;grid-template-columns:auto 1fr 2em;gap:10px;align-items:center">
    <span>周一</span><span data-vcp-track><i style="width:50%"></i></span><b data-vcp-number>7</b>
    <span>周二</span><span data-vcp-track><i style="width:78.57%"></i></span><b data-vcp-number>11</b>
    <span>周三</span><span data-vcp-track><i style="width:100%"></i></span><b data-vcp-number>14</b>
  </div>
  <div data-vcp-note>三天合计 32 项。最长条对应 14 项。</div>
</div>
```

可单独借鉴配色、字体或间距。版式由回答内容决定，整套预设仅在用户指定或需要兜底时使用。参见[风格索引](./_INDEX.md)与[设计规范](../DESIGN.md)。
