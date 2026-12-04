# 統合モバイル API

[English](mobile-ui-api.md) · [한국어](mobile-ui-api.ko.md) · [日本語](mobile-ui-api.ja.md) · [简体中文](mobile-ui-api.zh-CN.md)

UI パッケージのビルドは既存のモバイルコンポーネント6種をルートと個別のサブパスから提供します。デスクトップとモバイルで同じスタイルシートを使用します。これは npm での公開が完了したことを意味しません。

```tsx
import { BottomSheet, BottomNavigation } from '@oddmash/ui';
import '@oddmash/ui/styles.css';
```

| コンポーネント | サブパス |
| --- | --- |
| BottomSheet | `@oddmash/ui/bottom-sheet` |
| AdaptiveDialog | `@oddmash/ui/adaptive-dialog` |
| SwipeAction | `@oddmash/ui/swipe-action` |
| PullToRefresh | `@oddmash/ui/pull-to-refresh` |
| ActionSheet | `@oddmash/ui/action-sheet` |
| BottomNavigation | `@oddmash/ui/bottom-navigation` |

実装は非公開のモバイル検証ワークスペースにあり、唯一の公開パッケージ `@oddmash/ui` にバンドルされます。既存のアルファ版ユーザーは互換性のある UI 版が公開されるまで現在の import を維持してください。旧リポジトリの廃止とレジストリ公開には別途検証が必要です。
