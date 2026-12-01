# 统一移动端 API

[English](mobile-ui-api.md) · [한국어](mobile-ui-api.ko.md) · [日本語](mobile-ui-api.ja.md) · [简体中文](mobile-ui-api.zh-CN.md)

UI 包构建通过根入口和独立子路径提供现有的六个移动端组件。桌面端和移动端使用同一份 UI 样式表。这并不表示 npm 版本已经发布。

```tsx
import { BottomSheet, BottomNavigation } from '@oddmash/ui';
import '@oddmash/ui/styles.css';
```

| 组件 | 子路径 |
| --- | --- |
| BottomSheet | `@oddmash/ui/bottom-sheet` |
| AdaptiveDialog | `@oddmash/ui/adaptive-dialog` |
| SwipeAction | `@oddmash/ui/swipe-action` |
| PullToRefresh | `@oddmash/ui/pull-to-refresh` |
| ActionSheet | `@oddmash/ui/action-sheet` |
| BottomNavigation | `@oddmash/ui/bottom-navigation` |

迁移期间与原工作区包共享实现。现有 Alpha 用户应保持当前导入方式，直到兼容的 UI 版本发布。独立包发布和旧仓库退役仍需单独验证。
