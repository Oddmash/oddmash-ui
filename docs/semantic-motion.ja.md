# モーションのセマンティックトークン

[English](semantic-motion.md) · [한국어](semantic-motion.ko.md) · [简体中文](semantic-motion.zh-CN.md)

`@oddmash/ui/styles.css` の生成変数、または `@oddmash/ui/tokens` の型付き参照を使います。ライトとダークの時間設定は共通です。従来の汎用の時間・イージング変数も引き続き使えます。

| 用途 | 時間 | 使い方 |
| --- | --- | --- |
| `instant` | 0 ms | 機能状態をすぐに反映します。 |
| `press` | 120 ms | 押下用イージングと最大 1 px の移動を使います。 |
| `reveal` | 160 ms | 表示用イージングと最大 5 px の移動を使います。 |
| `exit` | 220 ms | 機能状態が終了したあとも安全に残せる視覚要素に使います。 |
| `reflow` | 240 ms | 測定したレイアウト間の移動に使います。 |

`prefers-reduced-motion: no-preference` でトランジションを有効にします。レイアウトを変える必要がない動きには transform と opacity を使います。反転する動きは、現在の描画位置から戻るよう CSS 状態に終点を結び付けます。選択・展開状態、アクセシブルな名前、フォーカスは即時に更新します。動作を置き換えるときやアンマウント時は古いアニメーション処理を取り消します。位置の測定はレイアウト段階で一度行い、書き込みをまとめます。

セクションに `data-om-motion="none"` を設定すると、範囲内の共有 CSS の動きが止まります。Dialog がポータルに描画される場合、実際のポータルコンテナにも設定します。通知の有効期限などの機能上の時間は、見た目の遷移時間から独立しています。

```css
.editor {
  --om-semantic-motion-press-duration: var(--om-semantic-motion-instant-duration);
}
```

実際の DOM の祖先で上書きし、両テーマで確認します。より近い範囲で継承した値を上書きできます。レイアウトアニメーションを採用する前に、[基準の計測](https://github.com/Oddmash/oddmash-ui/issues/186)で繰り返し操作を比較します。

Toast はスコープ内の従来の時間とイージングの上書きを引き続き適用します。Toast だけを調整するには、ビューポートまたは祖先要素に `--om-toast-reflow-duration`、`--om-toast-reflow-ease`、`--om-toast-exit-duration`、`--om-toast-exit-ease` を設定します。
