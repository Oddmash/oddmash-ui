# Oddmash UI

[English](../../README.md) · [한국어](../ko/README.md) · **日本語** · [简体中文](../zh-CN/README.md)

Oddmash UI は、Oddmash 製品で共有するインターフェース基盤です。小規模な React 開発ツールに、一貫したビジュアル言語、アクセシブルな操作パターン、テーマ変更可能なデザイントークンを提供しつつ、製品固有のレイアウトまでは規定しません。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/playground-dark.png">
  <img alt="コンポーネントギャラリーを表示する Oddmash UI ドキュメント" src="../assets/playground.png">
</picture>

## 提供するもの

- フォーム、フィードバック、ナビゲーション、オーバーレイ、データ表示に使えるアクセシブルな React コンポーネント
- 色、タイポグラフィ、余白、角丸、影、境界線、モーションを定義する JSON デザイントークン
- アプリ全体または一部に適用できるライト・ダークテーマ
- カード上で操作できるコンポーネントギャラリー、API ガイド、アクセシビリティ情報、トークンエクスプローラーを備えたドキュメントサイト
- コンポーネントを組み合わせた開発者ツールの UI で、フォーカス、キー入力、クリックを確認できる Interaction Lab
- リンクカード、コード例、サイトナビゲーション、レンダリング済み Markdown、プラットフォーム・アイコンリンク、コピーフィードバック、通知管理、言語選択、スクロール方向に応じたヘッダー、グループ検索の構成要素と静的 HTML のクラス契約
- 同じ UI パッケージのソースに含まれる実験的なモバイル操作: Bottom Sheet、Adaptive Dialog、Swipe Action、Pull to Refresh、Action Sheet、Bottom Navigation
- [ネイティブフロントエンドの基盤](../native-frontends.ja.md)では、SwiftUI、Jetpack Compose、Flutter 向けの共通トークンと実行可能なサンプルを提供します。

## 対象

Interaction Inspector のように、明確な操作と信頼できる挙動が必要でも、製品ごとに新しいコンポーネントシステムを作る必要はない小規模ツールを対象にしています。製品固有のレイアウト、情報設計、ブランド表現は各製品が担います。

## デザイン原則

- **最初から一貫性を。** 共有コンポーネントとセマンティックトークンで Oddmash 製品の統一感を保ちます。
- **色で操作状態を伝える。** 画面とコントロールは無彩色で構成し、フォーカスは青、エラーは赤で示します。
- **挙動もアクセシブルに。** キーボード操作、フォーカス、視差効果の軽減、強制カラーをコンポーネントの契約に含めます。
- **テーマ可能だが押し付けない。** 製品はコンポーネントを複製せず、セマンティックトークンを上書きできます。
- **意図的に小さく。** あらゆる UI を先回りせず、実際の製品ニーズに応じて拡張します。

## 現在の範囲

Oddmash UI は 1.0 前の段階で開発中です。0.13.0 では、イベントを表示する ScheduleCalendar と、情報量の多い画面に選択して適用できるワークスペーススタイルを追加しました。React 18.3.1 と React 19 を引き続きサポートします。

[Docs](https://oddmash.github.io/oddmash-ui/) · [npm](https://www.npmjs.com/package/@oddmash/ui) · [GitHub](https://github.com/Oddmash/oddmash-ui) · [コントリビューターガイド](../../CONTRIBUTING.md) · [MIT License](../../LICENSE)
