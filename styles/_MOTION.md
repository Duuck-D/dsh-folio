# 交互反馈和动效

动效应帮助确认一次操作、说明变化方向或解释过程。读者只需看数据、长文或结论时，静态排版更合适。

- 链接、按钮和可展开内容提供清晰的悬停、按下、键盘焦点状态。触屏无需悬停也能看到所有关键数据。
- 控件反馈可用 120–180 ms 的颜色过渡。以最终状态为初始画面，流式输出和历史重挂载时不要重复播放入场。
- 数据按真实比例直接绘制，避免从零跳到目标值的假实时效果。无法观察的进度写成“处理中”，不自行编造百分比。
- 长时间变化的内容应能暂停或停止。关闭动效时仍然能完成核心操作。避免闪烁和大面积位移。
- 自定义动画仅限卡内，关键帧使用独立名称。交互沙箱中也应主动遵循系统减少动态效果设置。

```css
#vcp-root button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
@media (prefers-reduced-motion: no-preference) {
  #vcp-root button { transition: border-color 140ms ease; }
}
#vcp-root button:hover { border-color: currentColor; }
```

默认模式下的交互范围见[交互规范](../VCP-INTERACTIONS.md)。
