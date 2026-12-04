# Semantic motion

[한국어](semantic-motion.ko.md) · [日本語](semantic-motion.ja.md) · [简体中文](semantic-motion.zh-CN.md)

Use the generated variables from `@oddmash/ui/styles.css` or the typed references from `@oddmash/ui/tokens`. Light and dark resolve the same timings. Existing generic duration and easing variables remain available for existing overrides.

| Intent | Duration | Approach |
| --- | --- | --- |
| Instant | 0 ms | Apply the functional state immediately. |
| Press | 120 ms | Use the press easing and up to the 1 px press displacement. |
| Reveal | 160 ms | Use the reveal easing and up to the 5 px reveal displacement. |
| Exit | 220 ms | Use the exit easing for visuals that can safely outlive the semantic state. |
| Reflow | 240 ms | Use the reflow easing for measured movement between layouts. |

Enable transitions under `prefers-reduced-motion: no-preference`. Use transform and opacity for movement that does not require layout. For a reversible interaction, use transition endpoints tied to CSS state so reversal starts from the current rendered value. Update the native checked state, open state, accessible name and focus immediately. Cancel pending JavaScript animation work on replacement and unmount. Snapshot geometry once per layout phase if it is necessary, then batch writes.

Set `data-om-motion="none"` on a section to remove shared CSS animations and transitions in that section. For a portaled Dialog, set the attribute on the chosen portal container as well. The preference affects CSS presentation. Component-level lifetimes such as notification expiration stay independent of visual durations.

```css
.editor {
  --om-semantic-motion-press-duration: var(--om-semantic-motion-instant-duration);
}
```

Define consumer overrides on the component's actual DOM ancestry and validate both themes. A closer scope can override an inherited token. Use [the baseline capture](https://github.com/Oddmash/oddmash-ui/issues/186) to compare repeated interactions before adopting layout animation.

Toast preserves scoped legacy duration and easing overrides. To tune only Toast, set `--om-toast-reflow-duration`, `--om-toast-reflow-ease`, `--om-toast-exit-duration`, or `--om-toast-exit-ease` on its viewport or an ancestor.

## Oddmash Fold

With the package stylesheet loaded, set `data-om-motion="fold"` on a Switch, a ClipboardButton, or their shared parent. The switch thumb compresses on press and settles in the direction of the checked state. The default ClipboardButton label shows a check only after the clipboard write succeeds. If you render custom children, supply your own icon. Reduced motion and a nested `data-om-motion="none"` scope keep the states visible without movement.

Try both controls and copy the example in the [Motion Gallery](https://oddmash.github.io/oddmash-ui/#/motion-gallery). Fold is not included in version 0.12.0.
