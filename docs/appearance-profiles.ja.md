# 範囲を指定するコントロールの密度

[English](appearance-profiles.md) · [한국어](appearance-profiles.ko.md) · [简体中文](appearance-profiles.zh-CN.md)

色のテーマとコーナースタイルとは独立してコントロールの密度を選べます。指定がない場合は標準の密度です。

| 画面 | 設定 | 最小の高さ |
| --- | --- | --- |
| 精密ポインター向けの作業領域 | `compact` | 28 CSS px |
| 一般的なプロジェクト画面 | `default` | 36 CSS px |
| タッチ向けのタスク一覧 | `touch` | 44 CSS px |

```tsx
<section data-om-theme="dark" data-om-density="compact">
  <Button>Export</Button>
  <section data-om-density="default"><Button>Save settings</Button></section>
  <section data-om-density="touch"><Button>Review next task</Button></section>
</section>
```

入れ子の範囲に `data-om-density="default"` を設定すると標準のサイズに戻ります。ポータルが元の DOM の外にある場合は、ポータルコンテナに密度とテーマを設定します。小型ボタンとアイコンボタンは各スタイルのサイズを保ちます。色や `--om-profile-control-height` を上書きするときは、実際のターゲットの大きさ、ライト・ダーク・強制カラーでのフォーカスとコントラストを確認します。

継承された `--om-profile-control-height` は、標準の Button、Input、Select、Textarea、Tabs、Slider、Pagination、ToggleGroup のサイズに適用されます。
