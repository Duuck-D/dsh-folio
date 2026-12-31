# <img src="icon.svg" alt="" width="34" height="34"> Folio · 画页

> **原始项目 [plolpl789/dsh-raw-html-v2](https://github.com/plolpl789/dsh-raw-html-v2)**
>
> 画页从这个 HTML 渲染插件发展而来。谢谢原作者和每一位贡献者，给了我一个可以继续许愿的起点。
>
> **本人对代码一窍不通，这个项目完全是向 GPT 许愿来的。**
>
> 我负责许愿、试用、挑毛病，再把没实现的部分许一遍。画页在原项目基础上的开发、测试和文档整理都交给了 GPT。
>
> 尾大，无需多言。

画页让你在 **DSH Web 对话**里直接看 HTML 卡片。让助手把一周的数据画成图，和上周并排对比。下周换掉读数，就能再出一期。

[安装](#安装) · [试一张卡](#试一张卡) · [画页工作室](#画页工作室) · [添加字体](#添加字体) · [隐私与安全](#隐私与安全) · [更新日志](CHANGELOG.md)

![小鲸邮局本周送达 156 封信，月牙岛 68 封、珊瑚岛 52 封、薄荷岛 36 封](docs/preview/whale-post.png)

上图是虚构周报「小鲸邮局」在对话里的效果。卡片底部的回信可以展开，无需运行脚本。[看卡片源码](examples/whale-post.html) · [看手机效果](docs/preview/post-mobile.png) · [看两周对比](docs/preview/comparison-originals.png)

## 安装

画页 `1.0.1` 适配 **DSH Web `0.4.0-rc.1` 和 `0.4.0-rc.2`**。请在运行 DSH 的电脑上检查环境和安装插件。手机或其他电脑可通过浏览器访问同一实例。

- 用 `dsh --version` 和 `node --version` 核对版本。Node.js 支持 24.x（从 24.22.3 起）和 26.13.1 及以上版本，不含 25.x。
- 所有安装方式都需要 pnpm。离线前请在运行 DSH 的环境中确认 `pnpm --version` 可用。从 GitHub 安装还需要 Git 和网络。

以下命令用于 Windows、macOS 和 Linux 上的 `web` 配置。**只安装你信任的来源。**

### 从 GitHub 安装

默认分支已包含构建产物，可直接安装。无法连接 GitHub 时，请用[本地目录安装](#从本地目录安装)。

**在插件页安装** 打开 **插件 → 添加插件**，把下面的地址粘贴到「包名或地址」，核对来源后点 **安装**。安装完成后可点 **立即启用**。

```text
github:Duuck-D/dsh-folio
```

**或通过命令行安装** 在运行 DSH 的电脑上执行以下命令。Windows PowerShell 也可以用 `dsh.cmd`。

```sh
dsh plugin --profile web add github:Duuck-D/dsh-folio
```

未指定版本时，DSH 会从默认分支安装，可能包含尚未发布的改动。安装后不会自动更新到最新正式版。若想安装指定的稳定版，可在安装地址末尾加上版本标签。以 v1.0.0 为例，在插件页填入 `github:Duuck-D/dsh-folio#v1.0.0`，或执行以下命令。

```sh
dsh plugin --profile web add "github:Duuck-D/dsh-folio#v1.0.0"
```

**更新** 通过未指定标签的 GitHub 地址安装后，想跟进默认分支，可运行 `dsh plugin --profile web update dsh-folio`。重复执行 `add` 可能保留已锁定的版本。若安装时指定了标签，请在上面的 `add` 命令中换成目标版本的标签后再执行。

### 从本地目录安装

进入含 `package.json` 和 `lib/client.js` 的画页目录，按系统选择一条命令。若只有未构建的源码，请先按[开发说明](CONTRIBUTING.md#从源码构建)构建。安装后请保留这个目录，DSH 会通过链接加载插件。

**macOS / Linux**

```sh
dsh plugin --profile web add "link:$PWD" --offline
```

**Windows PowerShell**

```powershell
dsh.cmd plugin --profile web add "link:$((Get-Location).Path)" --offline
```

<details>
<summary>使用通用 TGZ 安装包（含离线安装）</summary>

**Windows（AMD64 和 ARM64）、macOS 和 Linux 共用同一个安装包。** 从 [GitHub Releases](https://github.com/Duuck-D/dsh-folio/releases) 下载安装包和校验清单。以 v1.0.0 为例，将 `dsh-folio-1.0.0.tgz` 和 `SHA256SUMS.txt` 放在同一目录。

**先校验** `SHA256SUMS.txt` 只有一行，记录安装包的 SHA-256 和文件名。在下载目录按系统执行下列命令，校验不通过请勿安装。

| 系统 | 校验方法 |
| --- | --- |
| Windows PowerShell | 执行 `(Get-FileHash .\dsh-folio-1.0.0.tgz -Algorithm SHA256).Hash`，与清单中的摘要比对，忽略大小写 |
| macOS | `shasum -a 256 -c SHA256SUMS.txt` |
| Linux | `sha256sum -c SHA256SUMS.txt` |

**直接安装** 在下载目录执行 `dsh plugin --profile web add ./dsh-folio-1.0.0.tgz`。Windows PowerShell 可将 `dsh` 换成 `dsh.cmd`。pnpm 可能联网解析依赖。

**离线安装** 把校验过的 TGZ 放到一个空目录，在该目录执行 `tar -xzf dsh-folio-1.0.0.tgz`。进入解压出的 `package/` 目录，按上面的[本地目录安装说明](#从本地目录安装)执行对应系统的命令。安装后请勿移动或删除 `package/` 目录。

</details>

**安装或更新后** 在 DSH Web 的「插件」页确认 **Folio · 画页** 已启用，刷新页面，在对话输入框旁找画页图标。若没有图标或仍显示旧版本，先确认装在当前实例的 `web` 配置中。用目录安装的还要检查链接目标是否仍在原位。保存手头的工作后，按平时的启动方式重启 DSH Web，再刷新浏览器。

<!-- windows-release:start -->

### Windows 正式包验收

**v1.0.0**　AMD64 通过，ARM64 通过。[GitHub Actions 验收记录](https://github.com/Duuck-D/dsh-folio/actions/runs/53007718316)（2026-12-31，UTC）

| 架构 | 系统 | 原生环境 | SHA-256 | 离线安装与加载 | 插件详情 | 对话回归（11 项） | AuraBot 隔离 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [AMD64 日志](https://github.com/Duuck-D/dsh-folio/actions/runs/53007718316/job/164129500910) | Windows Server 2025 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| [ARM64 日志](https://github.com/Duuck-D/dsh-folio/actions/runs/53007718316/job/164129500548) | Windows 11 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |

跨平台安装包 [`dsh-folio-1.0.0.tgz`](https://github.com/Duuck-D/dsh-folio/releases/download/v1.0.0/dsh-folio-1.0.0.tgz) 和 [`SHA256SUMS.txt`](https://github.com/Duuck-D/dsh-folio/releases/download/v1.0.0/SHA256SUMS.txt)。安装包 SHA-256 为 `5965afb7abbd81917da3c3014a92e77bef25f615bef1d320537d89363b5c9e88`。

两个架构分别从含中文和空格的路径离线安装画页，核对 DSH 加载的版本和 Web 插件详情。AuraBot 隔离测试使用模拟预设，不连接 QQ。

<!-- windows-release:end -->

## 试一张卡

打开 **画页 → 风格库 → 自由设计**，在数据示例中先试着拆开小鲸的回信。想让助手也做一张，打开 **渲染 HTML**，在风格库点 **启用自由设计**，然后把下面这段话发给助手。

> 请用画页做一张「小鲸邮局」周报。月牙岛、珊瑚岛、薄荷岛上周分别收到 46、40、32 封信，本周分别收到 68、52、36 封。请画一只送信的小鲸，用条形图展示本周数据，把变化最大的小岛写进一封能展开的回信。不要用脚本。

**看到的是代码？** 画页只预览助手正文中另起一行、以 `<div id="vcp-root">…</div>` 标记的卡片。可以请助手「把卡片直接写在正文里，不加 Markdown 代码围栏」。普通代码块、表格和思考过程保留原来的显示方式。

**每次都想用同一套版式？** 在风格库里选择一套[预设](styles/_INDEX.md)，点 **应用风格**。只想临时换一张，点卡片左上角的风格名称即可。[查看示例和写法](examples/README.md)

<details>
<summary>想自己写一张卡？这是小鲸周报里最简单的图表。</summary>

```html
<div id="vcp-root">
  <style>
    #vcp-root {
      --vcp-accent: #5269c4;
      color: #253566;
      background: #fff8ea;
      padding: clamp(12px, 3cqi, 20px);
      border-radius: 16px;
    }
    #vcp-root h2 { margin: 0; font-size: clamp(17px, 4cqi, 24px); }
  </style>
  <h2>小鲸邮局 · 本周投递</h2>
  <div data-folio-bars="封" data-folio-metric="投递量" data-folio-aggregate="sum">
    <span data-value="68">月牙岛</span>
    <span data-value="52">珊瑚岛</span>
    <span data-value="36">薄荷岛</span>
  </div>
</div>
```

把数值放在 `data-value`，岛名写在标签内。换一个数字，横条长度就会按新的比例计算。[更多图表写法](styles/_CHARTS.md)

</details>

## 画页工作室

打开 **画页 → 画页工作室**，选「海岸来信」，点标题改几个字，再切到手机宽度看效果。手动排版无需调用模型。

点 **保存作品** 后，换台电脑连接同一 DSH 实例，打开 **画页 → 作品库** 就能接着编辑。**同一实例共享作品库。** 获授权的本机和远程使用者都能查看、修改和删除作品。

![在画页工作室选中海岸来信的标题，右侧调整纸张、文字、边距和圆角](docs/preview/workspace.png)

| 想做什么 | 从哪里开始 |
| --- | --- |
| 找回刚才的卡片 | 打开 **画页 → 会话卡片**，按标题或指标搜索，点 **原文** 回到那条消息 |
| 核对这周多送了多少封信 | 在上周的卡片点 **对比 → 找可比卡**，选中本周周报。[查看差异](docs/preview/comparison.png) |
| 沿用版式做下一期 | 点 **复用 → 做下一期**，粘贴表格或导入 CSV。[更新一张卡](docs/reuse.md) · [批量更新](docs/continuity.md) |
| 单独改标题、插画或图表 | 点 **复用 → 局部创作**，手动调整或请求建议。[选区与演示](docs/creation.md) |
| 在其他会话中再用 | 点 **复用 → 存入作品库**，也可以在工作室存下常用素材。[作品库](docs/collection.md) · [工作室指南](docs/workspace.md) |
| 分享给没安装画页的人 | 单张可下载 PNG 或 HTML，多张可在作品库拼成长图、做成离线 HTML 或多页 PDF。[制作作品集](docs/album.md) |

## 添加字体

**本项目不提供额外字体包。需要更多字体，请自行获取有权使用的字体并添加。**

画页默认使用系统字体，另随插件附带少量正文字体子集和公式字体。子集只包含部分字符，遇到缺字可以换用覆盖更全的字体。

1. 打开 **画页 → 风格库 → 字体管理**，点 **启用自备字体**，画页会在运行 DSH 的设备上创建字体目录。
2. 将字体文件放入该设备的 `$DSH_HOME/storages/dsh-folio/fonts/`。未设置 `DSH_HOME` 时，从运行 DSH 的系统用户主目录下的 `.dsh` 找起。使用远程 DSH 时，可请管理员协助。
3. 点 **重新扫描**，在列表中预览字体。到风格编辑器的 **字体偏好** 里搜索文件名，就能把它指定给标题或正文。

同一实例的浏览器可以读取该目录及子目录中的字体，请先确认有权共享。**停用自备字体** 会保留原文件。导出 HTML 时不会自动嵌入自备字体，换设备后显示效果可能不同。[内置字体与来源](THIRD_PARTY.md#字体)

## 隐私与安全

- **切换平台账户不会换库。** 作品、模板、已存期次、星标、风格和设置保存在 DSH 设备上。期次和星标按会话显示。未保存的草稿只在当前标签页暂存。
- **卡片脚本默认关闭。** 外部图片、样式或嵌入网页仍可能联网。开启 **可信模式** 会影响本页其他完整卡片，包括历史消息。快捷回复请先核对待发全文，再点 **确认发送**。
- **模型请求可能产生费用。** 风格编辑器的 **生成草稿** 使用 DSH 首个可用模型，可能与当前会话不同。局部创作的 **获取建议** 使用当前会话模型。
- **备份是明文，可跨主机恢复。** 只导入可信文件，先预览再确认。恢复只补缺失记录，已有内容会保留。[备份与恢复](docs/backup.md)

分享 HTML 前请检查表单值、隐藏内容、外部资源和脚本。详见[数据存放、导出风险与安全反馈](SECURITY.md)。

## 兼容性与反馈

- **[AuraBot](https://github.com/aureth-labs/dsh-aurabot)** 会话被画页识别后，会跳过卡片提示，并停用复用、作品库和工作室等功能。自定义接入若移除了识别标记，可能按普通会话处理。
- **遇到问题或有新愿望？** 欢迎在 [Issues](https://github.com/Duuck-D/dsh-folio/issues) 说说想做的事和现在卡住的地方。我负责把愿望转达给 GPT。[反馈与参与](CONTRIBUTING.md)

## 来源与许可

感谢 [plolpl789 和 dsh-raw-html-v2 的贡献者](https://github.com/plolpl789/dsh-raw-html-v2)。[项目沿革](UPSTREAM.md)记录了画页的来源。

画页沿用原项目的 [MIT 许可](LICENSE)。你可以使用、修改和分发代码，也可以商用。分发时请保留[上游版权声明](licenses/UPSTREAM-MIT.txt)和本项目的版权及许可文本。

字体与第三方组件各自遵循原有许可，详见[字体声明](licenses/FONT-NOTICES.txt)和[第三方声明](THIRD_PARTY_NOTICES.txt)。
