# Motion Gallery startup and idle performance

The capture uses a static build and five fresh Chromium contexts at each width. Each sample waits for the Spring switch link, scrolls its inline card into view, and waits for the control to render. The inline card loads one runtime chunk. Elastic drag stays below the viewport and its chunks stay unloaded.

The sample then hovers the Spring switch link and opens its detail view. Network timestamps and the browser's activation mark verify that detail reuses the runtime and requests one raw source chunk after activation. The capture waits for the source copy button to become enabled. It then samples the detail preview over one idle second and records Chromium's task, layout, and style counters.

Use the [contributor verification procedure](../CONTRIBUTING.md#motion-gallery-performance-capture) to reproduce the capture.

## Baseline

The static build at `297a9f44c307012329008e9741620bf74276912c` ran in Chromium 158.0.8127.18 on macOS 26.7.3 (arm64). Browser widths are emulated. Inline-ready time includes Playwright's scroll to the card. Detail-ready time starts at the link activation and ends when the switch renders.

| Width | Index ready, median (range) | Inline ready, median (range) | Detail ready, median (range) | Idle task time, median (range) | Idle layouts | Idle style recalculations |
| --- | --- | --- | --- | --- | --- | --- |
| 320 CSS px | 66 ms (62–69) | 885 ms (881–894) | 57 ms (32–59) | 8.30 ms (7.37–12.33) | 1 | 6–7 |
| 1440 CSS px | 70 ms (69–72) | 393 ms (382–394) | 31 ms (30–57) | 9.52 ms (7.10–10.19) | 1 | 6 |

Across all ten samples, the visible card requested one Spring switch runtime chunk, detail requested one raw source chunk, and Elastic drag requested zero chunks. No running animation was observed in the idle detail preview.

Repeat the capture on the same browser, hardware, and viewport when comparing timing changes. Chromium's task counter includes work elsewhere on the page and the sampling itself. This capture covers one representative idle detail preview, with a separate check for one offscreen card.
