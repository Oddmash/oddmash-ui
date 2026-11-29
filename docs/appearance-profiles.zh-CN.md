# 指定范围的控件密度

[English](appearance-profiles.md) · [한국어](appearance-profiles.ko.md) · [日本語](appearance-profiles.ja.md)

控件密度独立于颜色主题和圆角样式。省略设置时使用标准密度。

| 界面 | 设置 | 最小高度 |
| --- | --- | --- |
| 精细指针工作区 | `compact` | 28 CSS px |
| 通用项目界面 | `default` | 36 CSS px |
| 触控任务队列 | `touch` | 44 CSS px |

```tsx
<section data-om-theme="dark" data-om-density="compact">
  <Button>Export</Button>
  <section data-om-density="default"><Button>Save settings</Button></section>
  <section data-om-density="touch"><Button>Review next task</Button></section>
</section>
```

在嵌套区块上设置 `data-om-density="default"` 可恢复标准尺寸。门户在原 DOM 范围之外时，请在门户容器上设置密度和主题。小按钮和图标按钮保留各自的尺寸。覆盖颜色或 `--om-profile-control-height` 时，请检查实际点击目标的大小以及浅色、深色和强制颜色下的焦点和对比度。

继承的 `--om-profile-control-height` 适用于标准 Button、Input、Select、Textarea、Tabs、Slider、Pagination 和 ToggleGroup 的尺寸。
