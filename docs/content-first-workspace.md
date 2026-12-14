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

## Workspace neutral surfaces

Use the supplied workspace hover and selected tokens before inventing per-component gray fills. Hover is the lighter emphasis, while an expanded Select and its selected option use the stronger surface. Keep the checkmark when the pointer is over a selected option. Keyboard navigation retains the outline and forced colors are left to the system. The light and dark workspace palettes ship with neutral defaults, and a consumer can change the roles through `--om-semantic-workspace-hover`, `--om-semantic-workspace-selected`, and `--om-semantic-workspace-selected-text` in its own scope.

The comparison toolbar gives search and filter the table's light divider tone and the same resting surface. Editing fields keep a stronger boundary. Option rows use the trigger's type scale and text inset, with a reserved checkmark slot and a clear visual separation between the selected option and keyboard focus. Touch rows keep their larger hit target.

The candidate uses self-hosted Pretendard Variable for Korean and English across headings, controls, and table content. Japanese and Simplified Chinese retain locale-appropriate font stacks. The compact table filter shares the search field’s resting border. The active locale’s option labels determine its width, and its text-only menu uses a checkmark for the current choice. The editor reuses the table’s colored badges as visual option content while Select retains its text labels for typeahead and accessibility.

## Icon and label alignment

Use a shared 16 px icon slot for the reference's small controls, with icons centered on the label's line box rather than aligned as inline font characters. Check the visible path inside the SVG or mask too. A centered bounding box can still hold an off-center drawing. Give status labels consistent inset. Use semantic blue and green ink for active and completed stages, and neutral gray for closed. Review the search icon, Select chevron, back arrow, and status labels in the rendered Korean and English examples, then verify that focus, menu opening, and changing a value leave their alignment unchanged. The chevron flips immediately to show whether the menu is open.

## Row navigation and form composition

A workspace table can opt in one ordinary anchor per navigable row with `data-om-row-link`. The row supplies the hover and keyboard focus treatment, so the link does not add an underline or a second focus ring. Interactive siblings retain their own hit targets. Keep text-only rows unchanged, and do not use a stretched link in rows that require selection of otherwise uncovered text.

Use `.om-field-stack` for one label and its text, select, or textarea control. Use DateSelect with `partControl="select"` when its date parts should share the same menus, options, focus, and motion as other Select controls. The date-part trigger and menu share a width. The field grid reserves room for a four-digit year, its checkmark and a classic scrollbar, and wraps before squeezing the controls. The DateSelect default still uses native controls. In either mode, DateSelect owns the date value, validation, and leap-year rules. Place the primary submit and quiet cancellation in `.om-form-actions`, which wraps without changing their order. The reference exercises link navigation, focus restoration, native validation, and a polite save confirmation. It is not an application implementation or a persistence example.

## Reference and rollout

Run `pnpm exec vite design/workspace-reference --host 127.0.0.1`. Compare Baseline and Candidate on the same list and editor with the same synthetic records and actual Input, Select, Button, Badge and Table components. Baseline is a representative, panel-led assembly of the current workspace profile. It is not a screenshot reconstruction of Next Role or a second production theme. This lab is not routed from the published docs. Open `?example=date-filter` in the same lab to compare the shared Select with the native control on an independent two-date form. This fixture exercises empty, out-of-order, applied, and reset states without changing the applications example. Open `?example=feedback` to exercise the existing Tabs, Dialog, and Toast together in a settings form. Saving is immediate, resetting asks first, and the Activity tab keeps a readable record without depending on the toast. Keyboard focus enters the first control of the form panel directly. The text-only panel remains reachable and frames only its text. The workspace toast uses shadow for separation and retains its border in forced colors. Standalone toasts without progress share a right edge and use one of two widths, capped by available space. Use 240 CSS px for title-only confirmations and 352 CSS px when a description or action is included. The error preview adds a recovery sentence and wraps without widening the toast. Use the display selector to compare a single toast with a stack. In stack mode, Show 3 notifications opens three distinct samples together and keeps them visible until dismissed, without changing the form. In stack mode, each action creates a new toast even if its message repeats. When three toasts are already visible, the oldest closes before the newest enters. The provider enables this with `overflow="replace-oldest"`; the default overflow policy remains `queue`. Single mode briefly refreshes an existing toast for a repeated action, and lets the current toast exit before a different notification enters. Consumers that want to coalesce equivalent notifications in a stack can opt into a stable `dedupeKey` per operation. Set `stackLayout="list"` on ToastProvider or ToastViewport to show every visible toast at once, with the newest at the bottom and the previous toasts moving upward. The workspace list matches the standalone widths for plain toasts and aligns their right edge. Timed confirmations in this example use `showProgress: false` to keep the expiry behavior without displaying a countdown. The overlapping stack remains available as the default for existing consumers. Keep activity history in the activity panel. Stacked and progress toasts keep their existing widths. Tabs reserve semibold for the active label. During a sustained pointer press the background changes, with only the existing selection underline visible.

The candidate uses a quieter heading, an icon-led search field, and text-first status labels. The menu reveals as one surface from the edge closest to its trigger over 180 ms, without translating, scaling, or staggering options. Above the trigger, the reveal direction reverses. It closes immediately. A checkmark distinguishes the selected option. Pointer hover uses one quiet background tone on the trigger and across option rows, without changing the border, text, or geometry. A closed Select shows a 2 px keyboard focus outline outside the button. On focus entry, text fields and closed Select triggers bring an already visible outline to full color over 120 ms without moving it. When a keyboard-active option is visible, the outline moves inside that row immediately while DOM focus stays on the trigger. Reduced motion and forced colors skip the color transition. Reduced motion opens the menu and flips the chevron without a transition. These are reference overrides only, not default package changes.

1. Accept or revise the visual direction on the list and editor. Compare light and dark, desktop and 320 CSS px, empty search, and keyboard navigation.
2. Apply only repeatable primitives to the package, starting with field boundaries, action emphasis, and state geometry. Validate each state with pointer, touch, keyboard, reduced motion, and forced colors as applicable.
3. Apply the component contract to data, navigation, feedback, and overlays. Check status text, focus recovery, and async geometry before touching defaults.
4. Update localized docs and gallery examples last, with real examples and matching snippets. Review before/after renders and preserve API compatibility.

## Direction summary in the supported guide locales

- **한국어** — 내용이 먼저 읽히고 조작은 정확하게 반응한다. 편집 필드와 툴바 필터의 무게를 나누고, 한 작업 영역에 주 행동은 하나만 둔다. 경계와 포커스는 숨기지 않는다.
- **日本語** — 内容を先に読み取れ、操作には明確な反応を返す。編集欄と絞り込みは用途に応じて密度を変え、主要な操作は領域ごとに一つに絞る。入力境界とフォーカスは保つ。
- **简体中文** — 优先呈现内容，同时让每次操作获得明确反馈。区分编辑字段与工具栏筛选的视觉层级，每个任务区域只突出一个主要操作，并保留输入边界和焦点提示。

The feedback lab pairs Reset settings (Dialog) with Delete sample (AlertDialog). They share width, title and description spacing, and a trailing action row. The destructive action uses a solid danger button with a matching border and opens with Cancel focused. Escape and clicking the backdrop both cancel. The sample deletion shows feedback only and does not modify real data. Workspace dismissal uses a short fade and respects reduced-motion settings.

Open `?example=list-states` to compare initial load, loaded, refresh with retained rows, no applications, no matches, and failed load in the same applications table. Finish loading makes the before/after difference inspectable without a timer. Retry simulates a short request in the preview only. First-use and filtered-empty states are distinct, and retry is inline rather than delegated to a toast.

For variable content that has already rendered, use `useReservedSize({ pending, layoutKey, fallbackBlockSize })`. Attach its ref to the measured content and apply the returned `minBlockSize` to the outer container. Keep the first-load skeleton in CSS. The hook does not reuse a measurement at a different inline size or layout key and does not fix missing scroll position, overlay scrollbars, or late-loading fonts.
