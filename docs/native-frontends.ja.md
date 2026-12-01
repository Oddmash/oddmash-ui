# ネイティブフロントエンド

[English](native-frontends.md) · [한국어](native-frontends.ko.md) · **日本語** · [简体中文](native-frontends.zh-CN.md)

Oddmash UI は SwiftUI、Jetpack Compose、Flutter 向けにソースパッケージを用意しています。最初の対象は Button、Card、アプリ側で選択状態を管理するナビゲーション、ライト・ダークテーマです。React のモバイル操作コンポーネント 6 種類については[個別の API ガイド](mobile-ui-api.ja.md)を参照してください。

| パッケージ | 対象 | ローカルでの検証 |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16 以降、macOS 13 以降 | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android API 23 以降。ビルドには Java 17 と SDK 36 が必要 | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | Material ウィジェットを使用する Flutter プロジェクト。CI は Flutter 3.44.6 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## サンプルを実行する

- **macOS** では `swift run --package-path packages/native-apple OddmashUIDemo` を実行します。iOS/iPadOS では Xcode で SwiftUI アプリを作成し、`packages/native-apple` をローカルパッケージとして追加して、アプリの `WindowGroup` で[サンプルの Gallery ビュー](../packages/native-apple/Sources/OddmashUIDemo/main.swift)を使用します。
- **Android** では Android Studio で `packages/native-android` を開き、SDK 36 をインストールして、エミュレーターまたは実機で `sample` を実行します。別の Gradle アプリに組み込む場合は設定に `packages/native-android/ui` モジュールを追加し、`implementation(project(...))` で参照します。互換性のある AGP と Kotlin Compose プラグインを使用してください。
- **Flutter** では `packages/native-flutter/example` 内で `flutter run -d chrome` を実行します。既存のアプリには `packages/native-flutter` をパス依存関係として追加し、`package:oddmash_ui/oddmash_ui.dart` をインポートします。Android、iOS、デスクトップではアプリ既存のランナーを使用します。

サンプルでは有効・無効のボタンを確認し、Gallery と About を切り替えられます。選択状態と翻訳するラベルはアプリ側で管理します。SwiftUI はプラットフォームに合わせてタブ位置を決め、Compose と Flutter は下部ナビゲーションを提供します。

## テーマと検証

[共通 DTCG JSON](../tokens) を編集して `pnpm run tokens` を実行します。色、基本の間隔、角の丸み、タッチ領域を各プラットフォーム向けに生成します。タッチ領域、テキストの拡大、ナビゲーションには各 UI ツールキットの規約を適用します。CI は `pnpm run tokens:check` で Web とネイティブの生成物を検証します。

CI は iOS シミュレーター用ライブラリと macOS サンプルをビルドし、Android の APK とホスト側テスト、Flutter のウィジェットと Web リリースビルドを確認します。実機の VoiceOver・TalkBack と本番アプリへの統合は個別に検証してください。現在はソースパッケージを利用できます。個別パッケージの公開と残りの Web コンポーネントの移植は今後の対象です。
