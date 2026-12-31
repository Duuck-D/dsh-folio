# 常见结构

先决定信息之间的关系，再设计最简单的结构。可以参考[三种独立排版](../examples/README.md)，也可自行编排。以下片段展示预设提供的可选属性，省略预设时用自己的 CSS 指定样式。

## 需要一个结论和一条依据

```html
<h2>按时交付还差两项验证</h2>
<p><strong data-vcp-metric>8</strong> / 10 项通过</p>
<span data-vcp-track><i style="width:80%"></i></span>
<div data-vcp-note>待测项目为弱网重试、历史回放。</div>
```

只有一项结果时也可以只用一句话。多个项目要比较时，把它们放在同一张表或同一组横条里。

## 需要同时看几个独立模块

```html
<h2>上线前检查</h2>
<div data-vcp-grid>
  <section style="grid-column:1/-1"><strong>当前决定</strong><p>暂缓发布。</p></section>
  <section><strong>已完成</strong><p>准备了迁移清单。</p></section>
  <section><strong>还需要</strong><p>复测回滚流程。</p></section>
</div>
```

先按阅读顺序写出完整内容，再用网格增强扫读。不要依赖固定列数定位重要信息。

## 需要时间线或操作顺序

把动作写在有序列表中。每一步注明输入、动作或结果。已经发生的事件用实际时间，计划中的事项标明预计或待定。真正有分支时再加流程图。

## 需要保留原话与补充说明

正文按原顺序排，原话用 `blockquote`，补充说明用 `aside data-vcp-note`。隐去非关键细节时，可用 `details` 配 `summary`，展开标题说明里面有什么。

完整卡片与其他用途见[风格索引](./_INDEX.md)。
