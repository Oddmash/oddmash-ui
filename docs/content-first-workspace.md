# Content-first workspace design direction

**Status:** proposed. This is an internal design contract with a runnable reference, not a package default or a public release.

## Direction

Content is easy to scan at rest. Controls respond immediately and without moving their surroundings when touched. Start from the product's tasks, not from a collection of visual effects. Vercel is a reference for neutral surfaces and toolbar density, Apple for coherent interaction feedback, and Notion for the reading order and presentation of document properties. Do not copy their brands or treat their visual systems as interchangeable.

| Principle | Decision |
| --- | --- |
| Visual hierarchy | The page title and current work lead. One high-emphasis action per task region. Make secondary and routine actions quiet; reserve semantic color for a real state. |
| Layout and density | Align headings, toolbars, and content on shared edges. Use whitespace within regions and one separator between regions. A compact desktop toolbar may wrap as a group; touch hit targets do not shrink with visual density. |
| Progressive disclosure | Keep everyday actions visible. Keep infrequent options behind deliberate controls. A revealed shortcut must remain reachable before hover with keyboard or touch. |
| Interaction feedback | Use one cue per intent: a surface change on hover, a visible keyboard outline, and a semantic error or selected state. Never move a label or change box dimensions as feedback. Motion explains entry, exit or movement, and never delays the first action. |
| Accessibility | Do not rely on color, hover, or motion alone. Keep input boundaries, labels, focus, native semantics and contrast. Reduced motion disables nonessential transitions without removing state. |

## Component contract

| Family | At rest | When used |
| --- | --- | --- |
| Input, Textarea, Select, DateSelect | Editing fields have a readable boundary and use their grid column. A filter control takes a compact width in a toolbar instead of inheriting editing form layout. | Hover does not replace the focus outline. Errors keep their own boundary and are labeled. Keep native editing, clearing, and date semantics. |
| Button, icon controls, links | Use primary for the next commitment, secondary for an equivalent alternative, and ghost for contextual actions. Keep icon controls labeled. | Press feedback stays inside a fixed box. Keep an action's slot the same size while busy. |
| Tabs, navigation, lists, tables | A single active cue. Navigation uses links; tabs switch related views. Rows and properties use alignment and dividers rather than repeated cards. | Distinguish keyboard focus from selection. Keep interactive rows keyboard-operable and do not add a second animated title cue to a hovered row. |
| Badge, progress, empty states | Badge text carries the meaning. Neutral metadata stays neutral; do not use semantic color as decoration. Empty states explain the next action only when it exists. | Keep busy, empty, and error states distinguishable. Reserve stable space for small feedback when useful. |
| Dialog, popover, menu, Toast | Put related controls near the trigger. Keep overlays and feedback secondary to the task. | Restore focus on dismissal and preserve entered data where expected. Respect reduced motion and do not auto-open a blocking overlay in examples. |
| Gallery and guides | Use a real editable example and matching code. The gallery is for discovery; a guide explains use and constraints. | The first valid click, tap, or key activates the real control; no duplicate animation or hidden lookalike. |

The spacing rhythm and component geometry are distinct. In this prototype, section gaps use an 8/16/24/32 scale and related editing fields share the same height and column edges. The application owns the page layout, copy, and semantic meaning of statuses. Oddmash UI owns native interaction, state affordances, shared control sizes and tokens. Preserve the opt-in workspace profile and existing default appearance until changes prove useful on more than one consumer.

## Icon and label alignment

Use a shared 16 px icon slot for the reference's small controls, with icons centered on the label's line box rather than aligned as inline font characters. Check the visible path inside the SVG or mask too. A centered bounding box can still hold an off-center drawing. Treat small status dots as markers rather than icons, and center them against the adjacent label. Review the search icon, Select chevron, back arrow, and status markers in the rendered Korean and English examples, then verify that focus, menu opening, and changing a value leave their alignment unchanged.

## Reference and rollout

Run `pnpm exec vite design/workspace-reference --host 127.0.0.1`. Compare Baseline and Candidate on the same list and editor with the same synthetic records and actual Input, Select, Button, Badge and Table components. Baseline is a representative, panel-led assembly of the current workspace profile. It is not a screenshot reconstruction of Next Role or a second production theme. This lab is not routed from the published docs.

The candidate uses a quieter heading, an icon-led search field, and text-first status markers. The menu opens at its final size with a short opacity transition instead of a clipping reveal. Reduced motion shows the menu immediately. These are reference overrides only, not default package changes.

1. Accept or revise the visual direction on the list and editor. Compare light and dark, desktop and 320 CSS px, empty search, and keyboard navigation.
2. Apply only repeatable primitives to the package, starting with field boundaries, action emphasis, and state geometry. Validate each state with pointer, touch, keyboard, reduced motion, and forced colors as applicable.
3. Apply the component contract to data, navigation, feedback, and overlays. Check status text, focus recovery, and async geometry before touching defaults.
4. Update localized docs and gallery examples last, with real examples and matching snippets. Review before/after renders and preserve API compatibility.

## Direction summary in the supported guide locales

- **한국어** — 내용이 먼저 읽히고 조작은 정확하게 반응한다. 편집 필드와 툴바 필터의 무게를 나누고, 한 작업 영역에 주 행동은 하나만 둔다. 경계와 포커스는 숨기지 않는다.
- **日本語** — 内容を先に読み取れ、操作には明確な反応を返す。編集欄と絞り込みは用途に応じて密度を変え、主要な操作は領域ごとに一つに絞る。入力境界とフォーカスは保つ。
- **简体中文** — 优先呈现内容，同时让每次操作获得明确反馈。区分编辑字段与工具栏筛选的视觉层级，每个任务区域只突出一个主要操作，并保留输入边界和焦点提示。
