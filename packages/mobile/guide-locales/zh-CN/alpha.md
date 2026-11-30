# 支持范围和限制

源代码的 Alpha 版本提供六个组件，API 在 Alpha 期间可能变化。在确认已发布到 npm 之前，请安装本地打包的 tarball。安装步骤见[快速开始（英文）](quickstart.md)，与现有应用集成的说明见[组合示例（英文）](composition.md)。

<!-- example -->

可查看[底部面板](components/bottom-sheet.md)、[自适应对话框](components/adaptive-dialog.md)、[滑动操作](components/swipe-action.md)、[下拉刷新](components/pull-to-refresh.md)、[操作面板](components/action-sheet.md)和[底部导航](components/bottom-navigation.md)的用法。

按钮可代替拖动。滑动不会直接执行破坏性操作。下拉刷新和底部面板的拖动从手柄开始。非模态面板、复合 API、嵌套滚动交接、路由集成和设备专用改进暂不包含在内。可用 `--om-surface`、`--om-text` 和 `--om-focus` 设置样式，无需全局 CSS 重置。

## 验证范围

已使用 Chromium、Firefox、WebKit 进行浏览器验证，并使用 React 18.3.1 和 19.3.1 验证打包安装。Chromium 中的触摸测试使用模拟输入。[真机验证](device-verification.md)分别记录设备与屏幕阅读器证据。更多信息见 [Alpha 验证记录（英文）](alpha-verification.md)。
