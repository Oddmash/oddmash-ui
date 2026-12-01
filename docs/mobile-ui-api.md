# Unified Mobile API

[English](mobile-ui-api.md) · [한국어](mobile-ui-api.ko.md) · [日本語](mobile-ui-api.ja.md) · [简体中文](mobile-ui-api.zh-CN.md)

The UI package build exposes the six existing Mobile primitives at its root and their individual subpaths. Use the same UI stylesheet for desktop and mobile. This source change is not a claim that a registry release already exists.

```tsx
import { BottomSheet, BottomNavigation } from '@oddmash/ui';
import '@oddmash/ui/styles.css';
```

| Component | Subpath |
| --- | --- |
| BottomSheet | `@oddmash/ui/bottom-sheet` |
| AdaptiveDialog | `@oddmash/ui/adaptive-dialog` |
| SwipeAction | `@oddmash/ui/swipe-action` |
| PullToRefresh | `@oddmash/ui/pull-to-refresh` |
| ActionSheet | `@oddmash/ui/action-sheet` |
| BottomNavigation | `@oddmash/ui/bottom-navigation` |

The implementation is shared with the previous workspace package during migration. Existing alpha users should keep their current imports until a compatible UI release is available. The standalone publication and legacy source retirement remain separate verification gates.
