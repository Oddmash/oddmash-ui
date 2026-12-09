# Control, guide and gallery audit

The approved HTML was unavailable in the working directory. The written specification defines the visual and interaction checks below. Direct comparison of pulse shape and timing against the HTML is still unavailable.

## Findings and changes

| Scope | Finding and change | Evidence |
| --- | --- | --- |
| Button, Input, Checkbox, Switch, Tabs | Unified theme focus and default field geometry. Button hover settles after two edge pulses. Checkbox animates one stroke after the native state changes. Switch uses knob position as well as track contrast. Tabs moves one indicator while selection changes immediately. | [Primary controls report](primary-control-baseline.md) and [PR #343](https://github.com/Oddmash/oddmash-ui/pull/343). |
| Select, Textarea and native date fields | Separated the focus outline from the field border and kept the invalid border visible. Existing Select positioning, disabled options and Escape handling are checked below. | [PR #357](https://github.com/Oddmash/oddmash-ui/pull/357). |
| DateCalendar, DateSelect, DatePicker, DateRangePicker | Checked month and year navigation, bounded and disabled dates, the six-field timestamp, the single-date editor, and independent range endpoints. The copied examples share the live year limits. | [Year bound parity](https://github.com/Oddmash/oddmash-ui/pull/359) and Calendar checks below. |
| Dialog and fullscreen | Calendar Escape previously reached the enclosing dialog first. Fullscreen also closed Calendar together with its Year menu in Chromium and WebKit. Each step now closes one layer and restores focus. The copied Dialog guide demonstrates save and cancel. | [Package fix](https://github.com/Oddmash/oddmash-ui/pull/345), [fullscreen regression](../tests/browser/preview-fullscreen.spec.ts), and [guide examples](https://github.com/Oddmash/oddmash-ui/pull/356). |
| Radio and Pagination | Selected fills could hide the inset theme outline. A gap now separates the outline from the fill, including WebKit arrow-key radio changes. | [PR #353](https://github.com/Oddmash/oddmash-ui/pull/353). |
| Slider, Accordion, Breadcrumbs, Toast dismiss | Aligned previously inset outlines with the shared offset and forced-colors treatment. The 320 px captures and Tab tests confirm the outlines clear the control edge. | [Browser regression](../tests/browser/remaining-control-focus.spec.ts), [light comparison](assets/remaining-control-focus/light-comparison.png), and [dark comparison](assets/remaining-control-focus/dark-comparison.png). |
| Gallery discovery | A single-column tile minimum left Input below the first 320 px viewport. Simple tiles are shorter while complex previews can grow. | [PR #347](https://github.com/Oddmash/oddmash-ui/pull/347). |
| Display-only cards | Card, Badge, Summary List, Avatar, Separator and Table now show stable examples. Timed and interactive demonstrations keep individual playback controls. | [PR #349](https://github.com/Oddmash/oddmash-ui/pull/349). |
| Guide code | Breadcrumbs, Inline Loading, Dialog, Progress, Spinner and the date examples now match the tested actions or bounds visible in Preview. | [Breadcrumbs and Inline Loading](https://github.com/Oddmash/oddmash-ui/pull/351), [Dialog and loading](https://github.com/Oddmash/oddmash-ui/pull/356), and [dates](https://github.com/Oddmash/oddmash-ui/pull/359). |

## Reproduction and visual evidence

| Route | Action | Expected result |
| --- | --- | --- |
| `/#/interaction-pattern` | Focus each control using Tab. Hover Save project with a mouse. Press Space on the mixed checkbox and on the switch. Change tabs twice in quick succession. | The neutral outline has a visible gap. The pointer pulse stops. The native states change immediately. One checkbox mark and one tab underline settle at the selected state. |
| `/#/select`, `/#/textarea` | Use Tab to enter the field, then open and dismiss Select using the keyboard. In the targeted regression, set `aria-invalid` without moving focus and enable forced colors. | Focus remains visible outside the field and the invalid border remains distinguishable. Escape closes the menu before leaving its trigger. |
| `/#/dialog` and `/#/date-picker` | Edit and cancel, then reopen. In the fullscreen Date Picker preview at 320 px, open Calendar and its Year menu, then press Escape three times. | Cancelling discards the draft. In fullscreen, each Escape closes one layer. Focus returns to Year, Calendar, and Expand preview in that order. |
| `/#/date-select`, `/#/date-calendar`, `/#/date-picker`, `/#/date-range-picker` | Change locale. At 320 px, move between periods and use each guide's date fields. Check Code against the available year choices. | The seconds field, inline calendar, single date and two independent bounds retain their respective roles. The year choices and copied props agree. |
| `/#/overview` | At 320 px, toggle Light and Dark. Interact with a running example on the first attempt and pause only that card. Then enable reduced motion and visit a display-only card. | Button and Input are both discoverable in the first view. Action and focus stay with the live control. Display-only cards show their content without playback controls. |

Paired captures use the same browser profile and viewport before and after. See [compact gallery](assets/compact-gallery/gallery-light-320-comparison.png), [display-only gallery](assets/static-gallery/dark-comparison.png), [selected Radio and Pagination](assets/selected-control-focus/dark-comparison.png), and the [field focus PR](https://github.com/Oddmash/oddmash-ui/pull/357) for the Linux Chromium comparison. The Select screenshot differences are confined to the trigger outline. The snapshot thresholds are the existing repository defaults.

The 45 main guide snippets were extracted from Code, type-checked against the built package declarations and mounted independently in Chromium. Each rendered without a page exception. The browser cases for the changed guides exercise their actions in Preview. The six Mobile guides are covered by the separate workspace suites listed below.

## Browser results by component

The following 156 checks passed against the built primary-control candidate `9ea5685` in Chromium, Firefox and WebKit. The component guide cases exercise the package in both themes under reduced motion and scan the active preview for axe violations. The assertions vary by component. Refer to each linked test for the exact enabled, selected, disabled and focus states exercised. Dialog uses the dedicated overlay checks linked above.

| Browser check | Chromium | Firefox | WebKit | Test |
| --- | --- | --- | --- | --- |
| localized Calendar periods stay intact in the guide and gallery at 320px | passed | passed | passed | [test](../tests/browser/calendar-period.spec.ts#L4) |
| localized Calendar periods stay intact in the guide and gallery at 1280px | passed | passed | passed | [test](../tests/browser/calendar-period.spec.ts#L4) |
| date range calendar fits narrow screens in each documentation language | passed | passed | passed | [test](../tests/browser/components.spec.ts#L411) |
| button: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| input: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| card: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| badge: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| tabs: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| tooltip: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| docs-navigation: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| table-of-contents: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| scroll-header: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| locale-picker: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| clipboard-button: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| toast-provider: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| summary-list: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| inline-loading: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| link-controls: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| link-card: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| code-block: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| site-layout: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| prose: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| slider: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| toggle-group: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| command-palette: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| textarea: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| date-select: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| date-calendar: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| date-picker: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| date-range-picker: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| select: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| checkbox: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| radio: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| switch: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| field: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| alert: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| toast: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| progress: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| spinner: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| skeleton: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| empty-state: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| accordion: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| breadcrumbs: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| pagination: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| avatar: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| separator: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| table: real component and active-state accessibility | passed | passed | passed | [test](../tests/browser/components.spec.ts#L443) |
| toggle-group: localized examples and 320px layout | passed | passed | passed | [test](../tests/browser/components.spec.ts#L462) |
| date-calendar Today button is fully opaque as soon as it is enabled | passed | passed | passed | [test](../tests/browser/components.spec.ts#L486) |
| Select reserves the widest label and honors an explicit width | passed | passed | passed | [test](../tests/browser/select-interaction.spec.ts#L3) |
| select separates pointer feedback from keyboard focus and keeps its menu in the viewport | passed | passed | passed | [test](../tests/browser/select-interaction.spec.ts#L29) |
| wheel motion inside a select never chains into the documentation scroll container | passed | passed | passed | [test](../tests/browser/select-interaction.spec.ts#L68) |

## Mobile browser components

The 36 mobile checks passed against candidate `4608bbf`. They cover the package examples for Action Sheet, Adaptive Dialog, Bottom Navigation, Bottom Sheet, Pull to Refresh and Swipe Action. Touch input here is browser emulation.

| Browser check | Chromium | Firefox | WebKit | Test |
| --- | --- | --- | --- | --- |
| mobile gallery sheets preserve confirmed inputs and restore focus | passed | passed | passed | [test](../tests/browser/gallery-mobile-interactions.spec.ts#L20) |
| swiping and pulling a real gallery surface work on the first drag | passed | passed | passed | [test](../tests/browser/gallery-mobile-interactions.spec.ts#L66) |
| Mobile component guides preserve the en locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L11) |
| Mobile component guides preserve the ko locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L11) |
| Mobile component guides preserve the ja locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L11) |
| Mobile component guides preserve the zh-CN locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L11) |
| the Mobile workspace still opens its live examples and Markdown index | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L51) |
| all six Mobile examples run in the integrated documentation | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L74) |
| Mobile controls and live messages use the ko locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L116) |
| Mobile controls and live messages use the ja locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L116) |
| Mobile controls and live messages use the zh-CN locale | passed | passed | passed | [test](../tests/browser/mobile-workspace.spec.ts#L116) |

## Contrast and installed package

In Chromium at 320 px the theme foreground against the surface measured 17.93:1 in light and 16.13:1 in dark. Input border against background measured 3.54:1 and 4.10:1. The error border measured 6.30:1 and 11.12:1. Forced-colors emulation on the five primary controls showed a separate 2 px-offset outline at 320 px and 1280 px in Chromium, Firefox and WebKit.

The built archive installed into separate scratch projects with React 18.3.1 and 19.3.1. Public subpaths, styles and SSR were verified with `node scripts/verify-packed-workspace.mjs`. The browser tests above load the compiled workspace package.

## Integration evidence

| Topic | Verified head | GitHub CI |
| --- | --- | --- |
| Compact gallery | `8a2db02` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48239560809) |
| Display-only gallery cards | `8e2d0c5` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48239562741) |
| Breadcrumbs and Inline Loading guide code | `5063353` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48239564066) |
| Radio and Pagination selection and focus | `357e6a4` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48239210488) |
| Dialog and loading guide code | `6b1582f` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48240566988) |
| Textarea, Select and date field focus | `46ae361` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48240689475) |
| Date guide year bounds | `acfc567` | [CI](https://github.com/Oddmash/oddmash-ui/actions/runs/48239903621) |

The integration also verifies the 24 standard and forced-colors focus cases for the four remaining controls, and the three fullscreen cases in each browser over three repeats. Review follow-up exercises the localized bound examples at 1280 px and forced-colors invalid borders for Textarea and Select. See [the integration issue](https://github.com/Oddmash/oddmash-ui/issues/360) and its linked PR for the combined CI and release records.

## Checks to repeat with additional access

Compare the pulse, stroke and underline frames against the original HTML when it becomes available. On a physical phone, visit the gallery and Slider guide, tap a live control, and drag the Slider while checking that the page does not scroll. With a screen reader, open the Spinner guide, activate Show loading state, reset it, and activate it again. The DOM test confirms a persistent live region and focus on the button. Spoken output and physical-device behavior require separate verification. The guide matrix covers the listed states and representative example actions.
