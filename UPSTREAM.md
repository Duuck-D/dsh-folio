# Folio · 画页的来历

**原项目是 plolpl789 的 [dsh-raw-html-v2](https://github.com/plolpl789/dsh-raw-html-v2)。** 感谢原作者和贡献者让 DSH 中的对话有了可以直接查看的 HTML 卡片。

在这个基础上，我向 GPT 许愿，让卡片可以收藏、对比、局部修改，再把多张卡片编成作品集。OpenAI Codex 根据这些需求，用 TypeScript 和 React 重写了渲染和编辑功能。独立插件以 `dsh-folio` 为包名，版本从 1.0.0 开始。

## 来源与许可

画页沿用了原项目的卡片标记、部分风格资料和配色算法。其中 `assets/vendor/VCPColorEngine.js` 源于原项目，调整了模块导出方式。这些上游内容继续遵循 [MIT 许可](licenses/UPSTREAM-MIT.txt)，原版权声明如下。

> Copyright (c) 2026 Lanxi / dsh-raw-html-v2 contributors

Duuck-D 对画页的新增和修改也采用 [MIT 许可](LICENSE)。分发代码时请保留原作者、贡献者与 Duuck-D 的版权声明及 MIT 许可全文。第三方软件与字体各自保留原有许可。

部分内置字体子集也来自原项目，许可和来源见[第三方资源说明](THIRD_PARTY.md)。
