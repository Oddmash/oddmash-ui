# Scoped control density


[한국어](appearance-profiles.ko.md) · [日本語](appearance-profiles.ja.md) · [简体中文](appearance-profiles.zh-CN.md)

Oddmash UI uses the default density when there is no profile. Theme, corner style and density are independent. Use the same controls and keep their accessible names when switching profiles.

| Interface | Density | Control minimum |
| --- | --- | --- |
| Dense workspace with fine pointers | `compact` | 28 CSS px |
| Neutral project screen | `default` | 36 CSS px |
| Touch-first task queue | `touch` | 44 CSS px |

Apply the profile to the area containing the controls. Interactive controls that intentionally use their small or icon variant retain their specialized dimensions. Check the effective target size when a constrained layout or a consumer override limits it.

```tsx
<section data-om-theme="dark" data-om-density="compact" aria-label="Event workspace">
  <Input aria-label="Filter events" />
  <Button>Export</Button>
  <section data-om-density="default" aria-label="Project settings">
    <Button>Save settings</Button>
  </section>
  <section data-om-density="touch" aria-label="Task queue">
    <Button>Review next task</Button>
  </section>
</section>
```

The inherited `--om-profile-control-height` override applies to standard Button, Input, Select, Textarea, Tabs, Slider, Pagination and ToggleGroup sizing. Place density and theme attributes on the portal container when controls render outside the original DOM subtree. Keep color overrides on the same scope as the chosen theme, and verify contrast and focus in light, dark and forced colors. Set `data-om-density="default"` in a nested area to restore semantic control sizing.
