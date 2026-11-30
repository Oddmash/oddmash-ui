# Motion Gallery startup and idle performance

This engineering measurement uses a static site build and five cold browser contexts at each width. Each sample waits for the Spring switch link, hovers it, clicks it and waits for its switch. Chromium's network request start times are compared with the browser's click activation mark, so a request started on hover counts as premature. The check samples preview animations and Chromium's cumulative task, layout and style counters over one second without interacting with the preview.

The [contributor verification procedure](../CONTRIBUTING.md#motion-gallery-performance-capture) explains how to reproduce the capture.

## Baseline

The build at `42c5bb2cb1226d6e404c5cd08df03f0c079dd1c5` ran in Chromium 158.0.8127.18 on macOS 26.7.3 (arm64). Browser widths are emulated.

| Width | Index ready, median (range) | Preview ready, median (range) | Idle task time, median (range) | Idle layouts | Idle style recalculations |
| --- | --- | --- | --- | --- | --- |
| 320 CSS px | 61 ms (54–76) | 26 ms (26–78) | 27.35 ms (12.51–28.06) | 1 | 5–8 |
| 1440 CSS px | 59 ms (58–63) | 26 ms (25–26) | 28.21 ms (26.26–28.54) | 1 | 7 |

Every sample requested zero Spring switch chunks before selection and two after selection, covering the preview module and its raw source. No running animation was observed in the idle preview. The script fails if the selected recipe is fetched early, is missing after selection, or has a running animation during the idle sample.

Read the times as a same-host baseline. `TaskDuration` includes work elsewhere on the page and the observation itself. Repeat the capture on the same browser, hardware and viewport before attributing a timing change to the gallery. The check covers one representative idle preview. It does not measure active or offscreen recipe interaction.
