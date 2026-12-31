# 卡片示例

## 小鲸邮局

[上周的明信片](whale-post-before.html)送了 118 封信，[本周周报](whale-post.html)送了 156 封。打开 **画页 → 风格库 → 自由设计 → 数据**，就能看到[周报实景](../docs/preview/whale-post.png)。点底部的信封可展开回信。鲸鱼是内联 SVG，折叠用原生 `details`，两者都能离线显示。

两周使用相同的指标、单位和岛名。把两个片段分别放进同一会话的两条助手回复，即可[按岛名对比](../docs/preview/comparison-originals.png)。点任一行可核对两周各自的读数。[窄屏](../docs/preview/post-mobile.png)下，插画会让开文字，图表随可用宽度重排。

[可联动的第 12 期](whale-post-bound.html)保留同一幅插画，并为期号、合计、单位、增减和回信添加[字段绑定](../styles/_CHARTS.md#将读数绑定到文字)。用 **复用 → 做下一期** 将三行改成 72、44、40，合计不变，珊瑚岛少 8 封。再把薄荷岛改为 80，合计变成 196 封。见[完整步骤和 CSV](../docs/reuse.md)。

这些文件是交给画页渲染的源码片段。需要能独立打开的网页时，请用卡片工具栏的「下载 HTML」。静态导出可能保留表单里的内容，交互式 HTML 打开后可能重新运行脚本。分享前请核对文件。

## 其他自由设计示例

| 内容 | 源码与效果 | 可以留意的地方 |
| --- | --- | --- |
| 数据比较 | [交付记录](free-report.html) · [预览](../docs/preview/free-report.png) | 合计与差异并置，原值直接交给条形图。缩窄后[上下排列](../docs/preview/narrow-report.png) |
| 服务状态 | [故障时间线](free-service.html) · [预览](../docs/preview/free-service.png) | 先读影响和是否恢复，横向时间线随容器变窄改为纵向 |
| 连续阅读 | [雨中随笔](free-article.html) · [预览](../docs/preview/free-article.png) | 小幅内联 SVG 引出主题，正文限制行长并保留段落 |

只借鉴需要的细节，结构可随每次回答重新设计。比较进度、净变化和不规则时间序列见[数据图形示例](../styles/_CHARTS.md)。折叠、快捷回复、公式和流程图见[交互与导出](../VCP-INTERACTIONS.md)。

## 19 套预设图鉴

从[风格索引](../styles/_INDEX.md)可打开每个预设的文档。图鉴用于比较预设和查看源码，启用自由设计后无需从中挑选。

在已构建的源码仓库或已解压的安装包根目录运行以下命令。

```sh
npm run gallery
```

打开 `dist/dsh-folio-cards.html`。图鉴可离线使用，按任务筛选，展开“查看源码”即可看到生成该样例的 HTML。页面只读取内置示例，不含真实会话和自定义风格。可查看[图鉴预览](../docs/preview/gallery.png)。

## 在 DSH 中试用

打开画页的“渲染 HTML”和“美学注入”，在风格库启用“自由设计”。给 Agent 一份数据和一个具体问题，例如下面这组虚构数据。

> 东区库存变化 +24、西区 −8、南区 +12、北区 0，单位为件。做张 HTML 卡片，比较今天各区净变化，指出总体净变化。请用 data-folio-bars，保留零和负号。

在对话中核对结果，再试试点击卡片左上角的名称，临时换成自定义风格。下载 HTML 或 PNG 可以单独保存到自己的设备。若点 **存入作品库**，副本会留在运行 DSH 的设备上，所有获授权使用同一实例的人都可以查看、修改或删除。

## 在画页里操作

静态预览中的外部资源仍可能联网。点击快捷回复后先核对内容，只有点 **确认发送** 才会尝试发送。**引用此卡** 只填入草稿。

先在[对话](../docs/preview/chat.png)里试一张卡。下面的截图使用示例数据。侧栏布局取决于 DSH 当前可用的视图。

| 要做的事 | 从这里开始 |
| --- | --- |
| 核对图表 | [条形图](../docs/preview/bars.png)把正负数画在零线两边。打开[趋势图](../docs/preview/trend.png)，沿折线移动指针或用方向键[逐点读数](../docs/preview/inspect.png) |
| 看公式和流程 | [公式和流程图](../docs/preview/media.png)可以静态显示。遇到需要脚本的卡片，先看源码，再决定是否[仅运行此卡](../docs/preview/local-run.png) |
| 找回对话中的卡片 | 从[侧栏入口](../docs/preview/directory-guide.png)打开[会话卡片](../docs/preview/directory.png)。点[原文](../docs/preview/directory-source.png)回到消息。也可[并排查看文件](../docs/preview/directory-split.png)，或在[窄屏](../docs/preview/directory-mobile.png)中查找 |
| 对比两期周报 | 选一张基准卡，点[找可比卡](../docs/preview/post-match.png)，再选同指标的另一张。看[深色模式的差异表](../docs/preview/comparison-dark.png)，从增减列找变化最大的项目 |
| 试用风格 | 点击卡片顶部的[风格名称](../docs/preview/picker.png)临时试用。到[风格库](../docs/preview/styles.png)可比较[深色预设](../docs/preview/dark.png)，也可以在[编辑器](../docs/preview/editor.png)里调整字号、配色和字体并查看[窄屏预览](../docs/preview/draft-narrow.png) |

## 验证示例

在项目根目录执行 `npm ci --prefix tests/browser`，另按[测试说明](../tests/browser/README.md)准备 Chromium 内核浏览器。macOS 需要专用的 `chrome-headless-shell`。下面第一条命令验证文档中的示例，第二条还需要 DSH，测试小鲸邮局两张卡的匹配、读数和原文回溯。两条都无需私有的混排测试插件。

```sh
node tests/browser/run.mjs WHALEPOST FREE CATALOG EXAMPLES
npm run test:post
```

要检查图鉴的移动端宽度和筛选，并另存预览图，将 `VCP_SHOTS` 设为项目目录以外的绝对路径。以下示例使用系统临时目录。命令只向该目录输出截图，不会覆盖文档现有的图片。

```sh
export VCP_SHOTS="$(mktemp -d)"
npm run gallery -- --screenshots
```
