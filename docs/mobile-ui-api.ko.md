# 통합 모바일 API

[English](mobile-ui-api.md) · [한국어](mobile-ui-api.ko.md) · [日本語](mobile-ui-api.ja.md) · [简体中文](mobile-ui-api.zh-CN.md)

UI 패키지 빌드는 기존 모바일 컴포넌트 6종을 루트 및 개별 경로로 제공합니다. 데스크톱과 모바일에 동일한 UI 스타일시트를 사용합니다. 아직 npm 배포가 완료되었다는 의미는 아닙니다.

```tsx
import { BottomSheet, BottomNavigation } from '@oddmash/ui';
import '@oddmash/ui/styles.css';
```

| 컴포넌트 | 개별 경로 |
| --- | --- |
| BottomSheet | `@oddmash/ui/bottom-sheet` |
| AdaptiveDialog | `@oddmash/ui/adaptive-dialog` |
| SwipeAction | `@oddmash/ui/swipe-action` |
| PullToRefresh | `@oddmash/ui/pull-to-refresh` |
| ActionSheet | `@oddmash/ui/action-sheet` |
| BottomNavigation | `@oddmash/ui/bottom-navigation` |

모바일 구현은 비공개 검증 워크스페이스에 있으며 유일한 공개 패키지인 `@oddmash/ui`에 번들됩니다. 기존 알파 사용자는 호환되는 UI 버전이 배포될 때까지 현재 import를 유지하세요. 기존 저장소 정리와 레지스트리 배포는 별도의 검증 절차입니다.
