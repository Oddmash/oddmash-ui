# Visual and motion baseline

The baseline is develop commit `0c98bca4afc362ebe6beceeec6ceb82c861551b6`. Chromium 158.0.8127.18 ran on macOS with simulated viewport and forced-colors settings. The full unit suite passed 125 tests at the baseline. Browser emulation does not represent physical Android or iOS input.

## Reproduce the capture

From the checkout containing the audit script, create a separate build checkout at the pinned baseline. Keep the preview running in this terminal.

```sh
git worktree add --detach ../oddmash-ui-motion-baseline 0c98bca4afc362ebe6beceeec6ceb82c861551b6
cd ../oddmash-ui-motion-baseline
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run build:demo
git rev-parse HEAD > demo-dist/audit-revision.txt
pnpm exec vite preview --config demo/vite.config.ts --port 4173 --strictPort
```

In a second terminal, start in the original audit checkout.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec playwright install chromium
pnpm exec tsx scripts/audit-motion.mts http://127.0.0.1:4173/
```

Open `report.json` in the printed `test-results/motion-audit/capture-*` directory. Check that it records the pinned commit as `sampledRevision` and the original checkout's commit as `auditRevision`. Each completed run has its own directory. Interrupted runs cannot replace a completed capture. Ignore any hidden `.capture-*` staging directory left by forced termination. The regular Pages build omits the local revision marker.

The report inventories all 43 component preview routes from the audit checkout's documentation catalog. It records eight representative components across four widths (320, 390, 768 and 1440 CSS pixels), light and dark, and normal and forced colors. The output includes computed colors, border, radius, dimensions and timing declarations. Dialog and Switch screenshots allow visual comparison. The Dialog trace records a keyboard dismissal and reopen, with style/layout counts and durations from Chromium's performance API.

The reduced-motion sample opens and dismisses the Dialog at 390 CSS pixels, records its computed entry animation and checks whether focus returns to the trigger after Escape. The existing browser suite covers additional components and interactions. The baseline sample is limited to the Dialog.

## State coverage

| Family | Inspect | Baseline coverage |
| --- | --- | --- |
| Inputs | Idle, focus, disabled, invalid and form submission | Button and Switch computed samples. Existing browser cases cover native keyboard operation and invalid styles. |
| Selection | Hover, pressed, selected, disabled, reversal and focus retention | Switch sampled in its initial state. Existing Slider tests check keyboard, light/dark and forced colors. |
| Overlay and disclosure | Closed, open, dismissal, rapid reopen, focus return and viewport collision | Dialog open, Escape and reopen trace. Select open and Accordion closed style samples. Existing Dialog and Select browser coverage exercises keyboard dismissal. |
| Navigation | Idle, current, disabled and focus | Inventory and existing navigation cases. Pending contributor changes are outside the audit. |
| Feedback and display | Pending, complete, failed, dismissed, stacked and static alternatives | Spinner, Progress and Skeleton activated explicitly. Existing notification tests cover multiple toasts and timer behavior. |

## Findings

- No document-level horizontal overflow in 128 representative route and media combinations. The browser's computed rectangle is a visual bound. It does not measure effective touch area supplied by a wrapping label.
- At 390 CSS pixels in light mode, the sampled Button was 36 pixels high, the Switch input was 36 × 20 pixels and the open Dialog was 358 pixels wide. The Dialog and Select used 120 ms entry animations. Skeleton pulsed twice at 1600 ms per iteration, while Spinner rotated continuously at 750 ms per iteration.
- One Dialog trace recorded 7 layouts and 30 style recalculations. The cumulative layout, style and main-thread task durations were approximately 0.82 ms, 4.42 ms and 49.86 ms. These are single-run desktop measurements. Repeat the same sequence on the same environment before comparing distributions or setting a budget.
- Prioritize phase-specific tokens and reduced-motion handling before adjusting component effects. Measure Switch and selection reversal, overlay focus and placement, and toast reflow and loading visibility independently. Keep Slider touch-device verification and the independently assigned nested Escape issue on their existing tracks.

Judge usability by operability, focus and readable state. Judge visual consistency by matching semantic tokens and measured boundaries. Judge interruption by semantic updates and final rendered state under repeated input. Contrast checks belong to the existing axe and component browser suites. Offscreen motion and full per-component state capture require follow-up verification.
