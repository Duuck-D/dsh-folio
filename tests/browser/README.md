# Folio · 画页验证方法

建议使用 Node.js 26.15.1、Chromium 161 和 DSH Web 0.4.0-rc.2。侧栏场景另需 Better Sidebar 0.36.0。命令从项目根目录运行。Chrome 使用临时用户目录，DSH 测试服务只监听回环地址。集成用例使用独立的 `HOME`、`DSH_HOME` 和本地模拟模型，不向真实模型发送请求。模拟会话用临时工作区作为文档目录，适用于未配置桌面文档目录的 Linux 环境。

**浏览器前置条件**　`npm ci --prefix tests/browser` 只安装测试依赖，不下载浏览器。`test:all`、`test:post`、其他 Web 用例及截图均需本机可运行 Chromium 内核浏览器。可用 `CHROME_PATH` 指定可执行文件的绝对路径。macOS 需专用 `chrome-headless-shell`，Linux 默认查找 `google-chrome`，Windows 见下文。`test:post` 还需要可执行的 DSH，默认运行原生对话，无需侧栏插件。

**原生对话独立回归**　运行 `node tests/integration/chat-regression.mjs`，串行检查插件引用、官方翻译与 Markdown 引用、小鲸邮局、对比、目录、图表与脚本、风格、复用、作品库、创作和工作室。每项都要核对退出码和场景专属结果。作品库场景另核对 `FOLIO_SHARED_LIBRARY_PASS=4`。11 项均通过才输出 `FOLIO_CHAT_PASS=11`，与 Web 矩阵和插件管理页验收分别记录。只排查单个场景时可用 `node tests/integration/dsh.mjs --translation` 等命令。

## 基础验证

```sh
npm ci
npm ci --prefix tests/browser
npm run verify
npm run test:all
```

- 前两条分别安装构建依赖和独立的浏览器测试依赖。macOS 只使用专用的 `chrome-headless-shell`。将 `CHROME_PATH` 设为该可执行文件的绝对路径，或把它放在 `PATH` 中。缺失或指向桌面 Chrome 时停止测试。启动参数包含 `--use-mock-keychain`、`--password-store=basic` 和 `--disable-sync`，无需创建或重置系统钥匙串。解压后的安装包已有生成文件，只需安装浏览器测试依赖并执行 `npm run test:all`。
- `npm run verify` 先运行 `npm run typecheck`，再从源码重建并逐字节对比交付物，最后检查文件清单。改动源码后运行 `npm run format` 和 `npm run build`。完整构建会同步 KaTeX 字体和第三方声明。
- `npm run test:all` 检查已构建的 JavaScript，执行 Node 回归和无头浏览器场景，Windows 上会额外检查设备名、目录联接和文件名大小写。Node 测试包含渲染器的真实浏览器检查、流式切分与改写、文档链接、样式、宿主接口、偏好写入、失败恢复、字体来源、数据联动、导入、来源定位、并发保存、冲突重试、实例隔离与存储上限。

浏览器场景由 `tests/browser/run.mjs` 调度。可用逻辑核至少 8 个且内存上限达到 16 GiB 时，默认使用 4 个独立的 Chromium 进程。其余环境至少有 4 个可用逻辑核且内存上限达到 6 GiB 时使用 2 个进程，否则串行运行。每个场景使用独立页面和本地端口。可用环境变量 `FOLIO_BROWSER_JOBS` 指定 1 至 4 个进程，设为 `1` 可串行排查。实际场景数以本次运行的汇总为准。

`RECYCLE` 和 `FONTKEYS` 的键盘操作需要前台焦点。运行器只在这两个场景的目标标签页启用 Chromium 焦点模拟，避免并行窗口争夺焦点。

## 工作室、备份和分享

- `node tests/browser/run.mjs REPLYCONFIRM SESSIONPROFILE VAULTCLIENTS` 检查快捷回复须由用户确认、实例偏好和脚本授权重置、多个客户端读写同一份主机数据。
- 在临时 DSH 中分别用两个浏览器配置保存和查看作品、模板、已存期次及星标。核对清除浏览器站点数据和切换平台账户不会删除或分隔主机记录，未确认的编辑草稿不会传到另一台设备。换一个独立 `DSH_HOME`，核对作品库、设置、风格和自备字体相互独立。
- `npm run test:workspace` 在临时 DSH 对话中通过真实指针打开工作室、选中作品、修改标题并刷新页面。恢复本标签页草稿后，保存、比较和恢复历史设计，检查原作、备份入口与成册预览。
- `node tests/browser/run.mjs COLLECTIONWORKSPACE COLLECTIONWORKSPACEMOBILE COLLECTIONFRAGMENTS COLLECTIONWORKSPACEMETA COLLECTIONDRAFT COLLECTIONVERSIONS` 检查素材复用、同名段落移动后的选区、字号调整、预览宽度、旧版对照、未应用的图表输入、改名后的草稿恢复与实例切换。
- `node tests/browser/run.mjs COLLECTIONBACKUP COLLECTIONBACKUPPARTS COLLECTIONBACKUPMOBILE COLLECTIONBACKUPGUARD COLLECTIONBACKUPDAMAGED COLLECTIONBACKUPSTALE` 检查导出范围、超限分份与逐份恢复、跨窗口清单变动、损坏索引、冲突与回滚。
- `node tests/browser/run.mjs COLLECTIONCONTINUITY COLLECTIONCONTINUITYMOBILE` 检查批量续作、部分收录后的重试和设计沿用。
- `node tests/browser/run.mjs COLLECTIONLIFE COLLECTIONSTALEEXPORT MATERIALSSTALE` 检查同版号回导时的详情刷新、跨窗口静默变动后的单张与长图导出，以及删除和套用模板前的核对。
- `node tests/browser/run.mjs COLLECTIONALBUM COLLECTIONALBUMLIFE COLLECTIONALBUMMOBILE` 验证离线阅读、章节排序、跨窗口修改后的编排保留、PDF 内部链接、取消与移动端布局。

## Windows

源码中的 `.github/workflows/windows.yml` 在 `windows-2025`（AMD64）和 `windows-11-arm`（ARM64）上分别运行。测试会核对 Windows、Node.js 和浏览器 PE 头中的架构，在原生进程中逐字节检查构建产物，并验证原生全屏、触屏模拟、中文目录下离线安装的 npm 包以及 DSH Web。

本机复现可用对应架构的 Node.js 26.15.1、DSH 0.4.0-rc.2 和 pnpm 12.30.1。在项目根目录打开 PowerShell，依次执行以下命令。

```powershell
node -p "process.platform + ' ' + process.arch"
npm.cmd ci
npm.cmd ci --prefix tests/browser
npm.cmd run verify
npm.cmd run test:all
npm.cmd run test:dpi
npm.cmd run test:presentation
npm.cmd run test:aurabot
node tests/integration/dsh.mjs --link --metadata
node tests/integration/chat-regression.mjs
```

- 工作流还会在临时 Windows 虚拟机的桌面浏览器中检查 `document.fullscreenElement`，要求演示真正进入原生全屏。常规无头用例另行验证窗口演示、焦点、键盘与触屏。参数 `--windows-desktop` 仅供 GitHub Actions 的 Windows 运行器使用。
- `npm run test:dpi` 用浏览器开发者协议模拟 125%、150% 和 200% 的缩放。每档分别验证 12 个场景，共 36 次，包含字体、小鲸邮局 PNG、复用、作品库和演示。演示应填满扣除系统滚动条后的可用区域。可用 `node tests/browser/run.mjs --dpi COLLECTIONSTAGE` 单独复现。
- 浏览器按 Edge、Chrome、Chromium 的顺序检查系统和用户安装目录。需要指定路径时，运行 `$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'`，按实际安装位置调整。测试使用独立的用户数据目录。也可将 `CHROME_PATH` 设为 Chromium Headless Shell 的可执行文件路径。
- `--link` 在带中文及空格的临时路径中运行 `dsh plugin --profile web add`，使用 `--offline` 验证本地链接、插件版本和详情页。执行该命令需要 pnpm。
- DSH 从 PATH 定位。也可设置 `$env:DSH_BIN = "$env:APPDATA\npm\dsh.cmd"` 或直接指定 DSH 的 `lib\bin.js`。真实 Web 测试只加载临时配置和本地模型，以上命令无需 Better Sidebar。用 `npm.cmd` 和 `dsh.cmd` 可直接调用 npm 的启动脚本，无需改动 PowerShell 执行策略。

## 真实 DSH

**单独的混排测试**　带 `--mixed` 参数的集成测试需要另行取得并构建私有插件 `dsh-user-markdown`。该插件不随画页分发。将 `USER_MARKDOWN_DIR` 指向有构建产物的插件根目录。未指定时，测试会在本机 DSH Web 的安装目录查找它。仅在显式使用 `--sidebar` 时还需准备 Better Sidebar。缺少依赖时单列未覆盖的联测。`npm run test:post` 和 `node tests/integration/chat-regression.mjs` 均不依赖该私有插件。

准备好混排依赖后，执行以下两条命令检查插件的两种加载顺序。

```sh
node tests/integration/dsh.mjs --mixed
node tests/integration/dsh.mjs --mixed --reverse
```

| 命令 | 检查内容 |
| --- | --- |
| `npm run test:aurabot` | 仅需 DSH。比较两份隔离配置中的系统消息正文摘要，覆盖基础预设、五种人格、委派、扩展预设、普通预设带 Bot 上下文、移除标记及新的 Web 会话。用同一临时身份核对受保护会话会直接拒绝局部建议。使用测试预设，无需 Chrome、QQ 或模型 |
| `npm run test:compare` | 两条独立消息分别生成乱序图表，在对话中通过滚轮和鼠标操作验证选择、对齐、反向联动、返回、交换和退出 |
| `npm run test:directory` | 在 DSH 原生对话中核对引导入口、目录、有效配对、连续回溯、星标、文件标签共存、全屏、换会话及窄屏操作 |
| `npm run test:sidebar` | 加载 Better Sidebar，分别检查目录、复用、作品库、局部创作和工作室。单独检查文件与目录分栏、回溯后恢复布局等操作，运行 `node tests/integration/dsh.mjs --directory --sidebar` |
| `npm run test:metadata` | 从插件管理器左侧选择 Folio · 画页，核对插件名、图标与详情页开关，在版本信息、概述和设置页签检查来源、详情图和组件名称 |
| `npm run test:reference` | 在真实 DSH 输入 `@dsh-folio`，验证候选、插入和发送后的原生插件引用 |
| `node tests/integration/dsh.mjs --mixed --sidebar` | 联合用户 Markdown 和 Better Sidebar，检查代码示例、注释、卡片和两张图片。流式输出中检查 DSH 代码块的换行、复制和组件身份。临时插件切换图库，并以 −5、−10 和 −20 分别注册助手入口，检查画页退出和恢复。可加 `--reverse` 反向加载。用 `USER_MARKDOWN_DIR` 指定已构建的用户 Markdown 目录 |
| `npm run test:matrix` | 运行本地链接、普通对话、混排正序、混排反序、快捷回复与草稿保护五项检查。需要 pnpm 和已构建的 `dsh-user-markdown`，目录用 `USER_MARKDOWN_DIR` 指定。通过时输出 `FOLIO_WEB_NATIVE_PASS=5` |
| `npm run test:studio` | 自由设计与指定预设分别进入模型请求，三种自写排版在五种窗口宽度下的预览、草稿、调色、字体、自定义副本、中文字体名搜索和实际字体加载、在旧消息中换肤、刷新、全屏与导出 |
| `npm run test:post` | 需要 DSH 与 Chromium 内核浏览器。实际加载 README 中的两张小鲸邮局卡片，核对折叠回信、窄屏、深浅色切换、星标、两周投递量、差异与原文回溯。联测 Better Sidebar 时运行 `node tests/integration/dsh.mjs --post --sidebar` |
| `npm run test:creation` | 在对话中验证真实鼠标选区，核对送达本地模拟模型的内容与调用次数，检查中止、重试、对照、连续编辑、保存和双卡演示。窄屏与横屏覆盖 320 至 810 像素 |
| `npm run test:presentation` | 真实浏览器全屏、触摸插画翻页、长卡纵向滚动、展开回信、动态效果偏好切换、退出后焦点与全屏被拒时的窗口回退 |
| `npm run test:collection` | 在对话中核对主动收录、刷新、跨会话检索与来源跳转、三期投递量、长图排序及下载一致性、解除来源和删除。模型请求只有最初的一次 |
| `npm run test:reuse` | 在对话中加载[绑定版小鲸邮局](../../examples/whale-post-bound.html)，核对草稿 A 与 B、连续保存第 13 和 14 期、三期回溯、刷新、历史分支和对比。另在新会话中从风格库套用并删除空白模板，核对引用预览与实际追加的内容一致，DSH 草稿原文与图片附件保留，引用不会自动发送，也不会额外调用模拟模型 |
| `npm run test:showcase` | 对话中的折线缺口、不规则时间吸附、表格、净变化、单卡脚本授权与撤回、公式和流程图 |
| `npm run test:installed` | 定位本机 Web 已安装的 `dsh-folio`，核对版本并将其链接到临时配置再测试 |
| `npm run test:studio -- --installed`、`npm run test:showcase -- --installed` | 使用本机已安装的画页重复相应界面流程 |

可通过 `DSH_BIN`、`DSH_LLM_DIR` 和 `BETTER_SIDEBAR_DIR` 指定各自的入口或目录。仅验证核心对话时运行 `npm run test:integration`。

传入 `--screenshots` 时必须把 `VCP_SHOTS` 设为仓库或解压目录之外的绝对路径，解析符号链接后也须满足这一要求。截图不会自动替换 `docs/preview/` 的配图。只用合成示例，分享前请检查消息、侧栏、路径和标识。

模拟模型可以验证自由设计和手选风格对应的提示已分别进入请求，响应在真实页面按约定呈现。它不能衡量任意在线模型的审美判断、指令遵循率和延时。独立配置也不会加载本机其他插件或已有会话。

## 定位浏览器问题

```sh
VERBOSE=1 node tests/browser/run.mjs LOCAL INERT
VERBOSE=1 node tests/browser/run.mjs RECYCLE CHARTGAPS
VERBOSE=1 node tests/browser/run.mjs TREND CHART MEDIA FAMILIES
node tests/browser/run.mjs FREE CATALOG EXAMPLES
node tests/browser/run.mjs DIRECTORY DIRECTORYMATCH DIRECTORYTRACE DIRECTORYNATIVE
node tests/browser/run.mjs COLLECTION COLLECTIONLIFE COLLECTIONSOURCE COLLECTIONCANCEL
VERBOSE=1 node tests/browser/run.mjs COLLECTIONMANY COLLECTIONTREND COLLECTIONPOSTER COLLECTIONMOBILE
export VCP_SHOTS="$(mktemp -d)"
node tests/integration/dsh.mjs --collection --screenshots
node tests/integration/dsh.mjs --creation --screenshots
npm run test:presentation -- --screenshots
npm run gallery -- --screenshots
```

| 场景 | 核查重点 |
| --- | --- |
| A、B、C、E、IDLE、OFF、DUP、LATE、RETRY、THEMERETRY | 离屏占位、延迟配色、插件关闭、冷启动、去重和失败重试 |
| ASSISTANTCOMPAT、MIXEDSLOTS、NATIVESTREAM | 仅识别官方助手中有明确标记的卡片，核对原生代码与图片节点、表格、相邻卡片、行回收、流式改写、中断恢复、关闭后重新开启渲染与卸载 |
| CARDSCOPE、TRENDSTREAM | 复用行切换会话时清空表单和单次授权，趋势图与原始数据表切换时保留正确的展开状态 |
| STREAM、PAGE、UPDATE、LIFECYCLE | 流式更新、完整文档、改写、清理 |
| RECYCLE | 离屏后的等高占位、返回后的键盘读数，折叠区初始状态和手动开合的区别，以及表单和脚本卡的保留条件 |
| DRAFTCANCEL | 风格草稿停止生成后保留原稿，迟到的结果不覆盖编辑内容 |
| TRUST、LOCAL、INERT、SCRIPTEXPORT | 脚本权限、消息来源、确认发送、停用与沙箱导出 |
| STYLE、THEMES、TYPES、CATALOG、EXAMPLES、KEEP | 隔离样式、字体层次、19 套模板和 8 段实际文档样例、临时风格离屏保持 |
| FREE | 三种自写版面与内联趋势图同时显示、按卡宽重排、无多余主题请求、键盘读数、单卡恢复及 HTML 和 PNG 导出 |
| DIRECTORY、DIRECTORYSTARS、DIRECTORYMATCH | 本会话完整卡片、流式结束后更新、筛选、本机收藏、多图组合和旧图表确认 |
| DIRECTORYTRACE、DIRECTORYREMOVED、DIRECTORYMOBILE | 离屏同名卡定位、交换后回溯、滚动与焦点恢复、切换会话、原消息已卸载、独立面板和窄屏 |
| DIRECTORYNATIVE、DIRECTORYRETRY | 侧栏延迟加载、停靠与浮窗、不同会话标签重号、释放监听、加载失败重试及无宿主回退 |
| DIRECTORYHISTORY、DIRECTORYEXPORT | 161 张离屏卡片只读索引、无资源预取或隐式脚本执行、静态 HTML 与 PNG 导出 |
| COMPARE、COMPAREGUARD、COMPARETREND | 乱序标签双向联动、替换和交换、旧卡确认、目标变化、缺失、正负值、趋势线指针与键盘。双卡对比只使用静态副本，不重新运行原脚本 |
| COMPAREDENSE、COMPAREMOBILE | 80 个时间点的临时标记、375 像素窄屏下长卡独立定位与焦点恢复 |
| COMPARELIFE、COMPAREHISTORY、COMPARERETRY | 只接受完整卡片、会话隔离、基准离屏回收、卸载清理、异步重试和取消 |
| COMPAREEXPORT | 重新打开差异与原卡 HTML、PNG 像素、取消导出 |
| WHALEPOST | 小鲸邮局的读数、八种卡片宽度、插画避让、窄屏切回桌面后的布局、展开状态、离线 HTML 和 PNG 插画像素、月亮位置与圆角 |
| REUSE、REUSEIMPORT、REUSEFIELDS | 同总量不同分布、连续另存、折叠回信、差异、乱序粘贴、多图、UTF-8 CSV、时间轴、冲突项、未绑定与辅助文字、静态 HTML / PNG |
| REUSEGUARD、REUSELIFE、REUSEBOT | 单卡授权与脚本隔离、重复保存、配额失败、原卡表单、离屏回收、历史分支、来源歧义、切换实例或预设、拒绝与离线 |
| REUSEMOBILE、REUSERETRY | 375 像素暗色界面、键盘、焦点恢复、存储禁用、独立目录内加载失败后重试和取消 |
| REUSELEGACY、REUSEACCESS、REUSEHOST | 已改名的图表项目和表单文字核对、样式生成文字、首次打开时的期数、存储重试、重叠工具栏和卸载 |
| MATERIALS、MATERIALSTEXT、MATERIALSBIND、MATERIALSPRIVACY | 模板脱敏、缩略图、分类与删除、跨会话套用、纯文字版式、改名和时间轴插点后绑定同一项目、重试和实例隔离 |
| REGIONS、REGIONPALETTE、REGIONCHART | 文字位置、SVG 多色替换与共用资源、条形和趋势图更改前后的数据与导出像素 |
| REVISION、REVISIONCOPY、REVISIONFOLDS | 用户确认、局部预览、连续保留和撤销重做、已存期次另存、跨窗口删除来源、折叠内容的临时展开和静态下载 |
| REVISIONTHEME | 无样式双图卡首次改色时保留自动主题、未选中的图表和标题，另存副本与 HTML 详情下载共用静止帧 |
| REVISIONPRIVACY、REVISIONSTALE、REVISIONCANCEL | 请求最小化、伪造内容、切换实例或会话、托管预设、权限丢失、主动取消及迟到响应 |
| REVISIONMOBILE、REVISIONRETRY、REVISIONRESUME | 深色窄屏实际坐标选区、避免长卡遮挡，按需模块、模型不可用、写入失败、断开和恢复 |
| COLLECTIONSTAGE、COLLECTIONSTAGEEXPORT | 多卡调序和键盘演示、禁用动效、HTML 与逐字节一致的 PNG |
| COLLECTIONSTAGELIFE、COLLECTIONSTAGEMOBILE、COLLECTIONSTAGEMANY | 跨窗口移除、会话失效、窄屏和触控、181 张作品中选满 12 张逐页挂载和回收 |
| COLLECTION、COLLECTIONSOURCE | 主动收录、取消和去重，跨会话组合搜索、来源识别、回溯、解除关联、单张导出、独立删除 |
| COLLECTIONLIFE、COLLECTIONPRIVACY、COLLECTIONCANCEL | 实例和 Bot 切换、跨窗口版本冲突、来源失效、静态内容净化、等待授权时取消与主机写入失败 |
| COLLECTIONRETRY、COLLECTIONCHUNK | 断连、存储不可用、配额耗尽及模块加载失败后重试 |
| COLLECTIONMANY | 181 张作品，核对只读首屏附近的正文、滚动回收、分类标签按需展开、跨页选择及筛选时的请求数 |
| COLLECTIONTREND、COLLECTIONPOSTER、COLLECTIONMOBILE | 缺期、分支、键盘与触摸，合计和逐岛读数，长图像素顺序、间距、回信展开、预览与下载一致、375 像素深色布局与焦点 |
| QUOTE、QUOTEGUARD | 设计和各图数据独立选择，表格文字、特殊字符和引用边界，预览一致性、取消、重复点击、附件与草稿版本保护、复制回退 |
| FOLIOICON | 将输入框开关两态、设置、风格库、普通卡和空目录中实际解码的图标与包内 `icon.svg` 比对，图表保留类型图标。DSH 侧栏测试另核对新标签页入口 |
| DIRECTORYLABELS、FOLIOCOLORS | 目录读数去重、对比原始标签、深浅色切换、主要控件和文本对比度 |
| CHART、TREND | 正负条、目标、缺失、折线、实际时间、键盘与触控、窄屏和导出像素 |
| CHARTGAPS | 漏写数值属性、显式空值与零值的区别，保留条形刻度、折线缺口、真实时间、原始表格、源码和 HTML 导出 |
| MEDIA、FAMILIES、SVG、FONTS、FONTKEYS、MEDIAEXPORT | 多卡资源、九种图表、失败回退、内置字体及许可、字体搜索键盘操作、自备字体加载与导出隔离、图文导出 |
| TOOLS、DOWNLOAD、RESTORE、PREFS、PRIVATEWINDOW | 源码、复制、文件、偏好恢复、连续写入、禁用浏览器存储 |

设置好外部 `VCP_SHOTS` 后，`npm run gallery -- --screenshots` 会另行核对图鉴的 4 组筛选、源码折叠和 4 种窗口宽度。查看[示例说明](../../examples/README.md)及[架构](../../docs/architecture.md)。

## 安装包复查

先创建 `dist/`，再用 `npm pack --ignore-scripts --pack-destination dist` 制作独立包。解压至干净的临时目录，在其中运行浏览器依赖安装、全量测试和 DSH 界面测试。检查包中含运行模块、7 个正文 WOFF2 字体子集、公式字体、规范、示例及声明，且没有宿主的设置、作品数据库、用户素材、自备字体或测试截图。
