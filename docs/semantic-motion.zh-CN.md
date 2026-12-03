# 语义动效令牌

[English](semantic-motion.md) · [한국어](semantic-motion.ko.md) · [日本語](semantic-motion.ja.md)

使用 `@oddmash/ui/styles.css` 生成的变量或 `@oddmash/ui/tokens` 的类型化引用。浅色和深色主题使用相同的时长。现有通用时长和缓动变量仍可使用。

| 用途 | 时长 | 用法 |
| --- | --- | --- |
| `instant` | 0 ms | 立即应用功能状态。 |
| `press` | 120 ms | 使用按压缓动，位移不超过 1 px。 |
| `reveal` | 160 ms | 使用显示缓动，位移不超过 5 px。 |
| `exit` | 220 ms | 用于功能状态结束后仍可安全保留的视觉元素。 |
| `reflow` | 240 ms | 用于已测量的布局间位移。 |

在 `prefers-reduced-motion: no-preference` 时启用过渡。无需改变布局的动效应使用 transform 和 opacity。将过渡终点绑定到 CSS 状态，使反向过渡从当前渲染位置开始。立即更新选中、打开、无障碍名称和焦点。替换交互或卸载组件时，取消尚未完成的 JavaScript 动画。需要测量位置时，每个布局阶段只读取一次，之后批量写入。

在区块上设置 `data-om-motion="none"` 可关闭其中的共享 CSS 动效。Dialog 使用门户渲染时，也要在实际的门户容器上设置。通知过期等功能时长与视觉过渡时长相互独立。

```css
.editor {
  --om-semantic-motion-press-duration: var(--om-semantic-motion-instant-duration);
}
```

在组件实际的 DOM 祖先上设置覆盖值，并验证两种主题。更近的作用域可以覆盖继承值。采用布局动画前，请使用[基线测量](https://github.com/Oddmash/oddmash-ui/issues/186)比较重复交互。

Toast 保留作用域内原有的时长与缓动覆盖。若只调整 Toast，请在其视口或祖先元素上设置 `--om-toast-reflow-duration`、`--om-toast-reflow-ease`、`--om-toast-exit-duration` 或 `--om-toast-exit-ease`。

## Oddmash Fold

加载包样式表后，在 Switch、ClipboardButton 或共同的父元素上添加 `data-om-motion="fold"`。按压时，开关滑块会收缩，并朝选中状态的方向移动后回稳。默认的 ClipboardButton 标签只会在剪贴板写入成功后显示勾号。自定义子内容时，请自行提供图标。减少动态效果或内层的 `data-om-motion="none"` 会保留状态显示，只跳过动画。

在[动效图库](https://oddmash.github.io/oddmash-ui/?lang=zh-CN#/motion-gallery)可以试用这两个控件并复制示例代码。0.12.0 不包含 Fold。
