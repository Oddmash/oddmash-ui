# サポート範囲と制限事項

ソースのアルファ版は6つのコンポーネントを提供します。API はアルファ期間中に変更される場合があります。レジストリでの公開が確認できるまでは、ローカルで作成した tarball をインストールしてください。[クイックスタート（英語）](quickstart.md)にインストール手順、[組み合わせ例（英語）](composition.md)に既存アプリとの統合手順があります。

<!-- example -->

[ボトムシート](components/bottom-sheet.md)、[適応型ダイアログ](components/adaptive-dialog.md)、[スワイプ操作](components/swipe-action.md)、[引っ張って更新](components/pull-to-refresh.md)、[アクションシート](components/action-sheet.md)、[ボトムナビゲーション](components/bottom-navigation.md)の使い方を確認できます。

ドラッグの代わりに操作ボタンを使えます。スワイプだけで破壊的な操作が実行されることはありません。引っ張って更新する操作とシートのサイズ変更はハンドルから始めます。非モーダルシート、コンパウンド API、入れ子スクロールの引き継ぎ、ルーター統合、端末固有の調整は対象外です。`--om-surface`、`--om-text`、`--om-focus` で装飾でき、グローバルな CSS リセットは不要です。

## 検証範囲

Chromium、Firefox、WebKit と、React 18.3.1 および 19.3.1 でのパッケージインストールを確認しています。Chromium のタッチ操作はエミュレーションです。[実機検証](device-verification.md)では端末とスクリーンリーダーの証拠を分けて扱います。[アルファ版の検証記録（英語）](alpha-verification.md)も参照してください。
