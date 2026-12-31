# 第三方资源与许可

Folio · 画页基于 [plolpl789/dsh-raw-html-v2](https://github.com/plolpl789/dsh-raw-html-v2) 开发。画页采用 [MIT 许可](LICENSE)，保留了[原作者的版权和许可声明](licenses/UPSTREAM-MIT.txt)。详见[项目来源](UPSTREAM.md)。

## 软件

| 资源 | 用途 | 许可与声明 |
| --- | --- | --- |
| VCPColorEngine | 生成卡片配色 | [上游 MIT 许可](licenses/UPSTREAM-MIT.txt) |
| DOMPurify | 过滤静态 HTML 和图表生成的 SVG | [第三方软件声明](THIRD_PARTY_NOTICES.txt)及 [regenerator 声明](licenses/REGENERATOR-MIT.txt) |
| Mermaid | 绘制流程图和时序图等图形 | [第三方软件声明](THIRD_PARTY_NOTICES.txt)，含随图表模块分发的依赖声明 |
| KaTeX 与 auto-render | 公式排版，样式表适配了画页的字体名称和资源路径 | [软件声明](THIRD_PARTY_NOTICES.txt)及[字体、SVG 字形与样式表许可](licenses/FONT-NOTICES.txt) |

构建产物中的第三方代码保留各自的许可。React 和 DSH 客户端接口由宿主提供。

## 字体

**本项目不提供额外字体包。** 正文默认使用系统字体。需要更多字体，请自行获取有权共享的字体，按[添加字体](README.md#添加字体)的步骤放入 DSH 设备上的自备字体目录。启用后，同一实例的使用者可以通过浏览器读取其中的字体文件。

插件内置的 7 个正文字体文件均为 WOFF2 子集，文件名以 `-Subset.woff2` 结尾。遇到子集未覆盖的字符时，浏览器可以使用其他可用字体显示。

| 字体 | 随附内容 | 上游版本与许可 |
| --- | --- | --- |
| Great Vibes | 常规 | [1.103](https://github.com/googlefonts/great-vibes/blob/v1.103/OFL.txt) |
| 马善政毛笔楷书（Ma Shan Zheng） | 常规 | [2.003](https://github.com/googlefonts/mashanzheng/blob/72c50ec001cea63d223d35562eeb2ba42f0fe67a/OFL.txt) |
| Noto Sans CJK SC | 细体、常规、粗体 | [2.004](https://github.com/notofonts/noto-cjk/blob/Sans2.004/LICENSE) |
| 霞鹜文楷 GB Lite | 细体、常规 | [1.522](https://github.com/lxgw/LxgwWenKaiGB-Lite/blob/v1.522/OFL.txt) |

公式排版另使用 [KaTeX 0.19.1](https://github.com/KaTeX/KaTeX/tree/v0.19.1/src/fonts) 随附的 20 个 WOFF2 文件，保留原始内容和字体名称。KaTeX 部分 [SVG 图形](https://github.com/KaTeX/KaTeX/blob/v0.19.1/src/stretchy.ts#L72-L76) 也改编自这些字体的字形。

以上字体均采用 [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/)。[字体声明](licenses/FONT-NOTICES.txt)收录了版权、保留字体名和完整条款，[SHA-256 清单](licenses/fonts.sha256)列出 27 个字体文件的路径和摘要。

导出单卡或对比 HTML 时，画页可以嵌入使用到的内置字体，并随文件保留相关声明。画页不会自动嵌入自备字体或管理员另行提供的字体。分享作品前，请另行核对自己添加的图片、字体等素材的使用范围。
