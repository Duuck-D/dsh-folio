# 字体与可读性

新卡片优先使用设备已有的阅读字体。中文正文使用系统黑体或宋体，代码、计时和对齐数字使用等宽字体。标题与正文通常两种就够用。

```css
#vcp-root {
  font-family: system-ui, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 15px;
  line-height: 1.7;
}
#vcp-root h2 {
  font-family: "Songti SC", "Noto Serif SC", SimSun, serif;
  font-size: 24px;
  line-height: 1.35;
}
#vcp-root code, #vcp-root [data-vcp-number] {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
```

内置主题已有基础排版，上面是自定义示例。标题较长时允许自然换行。不要给中文正文设置过大的字距或依赖超细字重。页面放大后检查单位、数字和标点。

## 内置字体与自备字体

画页不另提供字体包。需要更多字体时，请自行准备有权使用并向访问者提供的字体文件。随包的[七个字体子集](./_FONT_ALIASES.md)适合排版点缀，遇到生僻字请保留系统字体作为后备。例如，可以把以下规则放在卡片的 `<style>` 内。

```css
#vcp-root h2 {
  font-family: "LXGWWenKaiGBLite-Regular-Subset", "Songti SC", serif;
}
```

1. 打开 **画页 → 风格库 → 字体管理**，点 **启用自备字体**。画页会在 DSH 主机上创建 `$DSH_HOME/storages/dsh-folio/fonts/`。未设置 `DSH_HOME` 时，从运行 DSH 的系统用户主目录下的 `.dsh` 找起。
2. 在主机上把 TTF、OTF、TTC、WOFF 或 WOFF2 文件放入该目录。点 **重新扫描**，搜索文件名，点击文件预览字形。实际支持情况取决于浏览器。
3. 在风格编辑器的 **字体偏好** 中，分别为标题、副标题、正文或装饰文字选择字体并保存。文件改动后重新扫描，必要时重新打开编辑器。

同一实例的获授权使用者可以通过浏览器读取该目录及子目录里的字体。**停用自备字体** 会保留原文件，不影响管理员另行配置的共享目录。网页上无法指定任意服务器路径。[访问范围与存储位置](../SECURITY.md#自备字体)

## 预览与导出

自定义风格会保存字体偏好。同一 DSH 实例的使用者可以查看和修改这些风格。画页的排版提示只提供字体类别、配色和版式等参数，不传递字体目录。

导出单卡或对比 HTML 时，画页会尝试嵌入随包正文字体子集及公式字体，并附上相应的许可说明。自备字体和管理员另行提供的字体不会自动嵌入，即便它们和内置文件同名。离线查看时，字形可能与预览不同。
