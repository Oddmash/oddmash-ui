# Motion Gallery startup and idle performance

This check uses a static site build and five cold browser contexts at each width. Each sample opens the gallery index, waits for the Spring switch link, opens the recipe and waits for its switch. It then samples preview animations and Chromium's cumulative task, layout and style counters over one second without interacting with the preview.

Run this check from a checkout with a clean tracked tree. The temporary revision marker identifies the build under test and stays out of the published site.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run build:demo
git rev-parse HEAD > demo-dist/audit-revision.txt
pnpm exec vite preview --config demo/vite.config.ts --port 4173 --strictPort
```

In another terminal, run the capture and remove the temporary marker after verification.

```sh
pnpm exec playwright install chromium
node scripts/measure-motion-gallery.mjs http://127.0.0.1:4173/
rm demo-dist/audit-revision.txt
```

## Baseline

The build at `42c5bb2cb1226d6e404c5cd08df03f0c079dd1c5` ran in Chromium 158.0.8127.18 on macOS 26.7.3 (arm64). Browser widths are emulated.

| Width | Index ready, median (range) | Preview ready, median (range) | Idle task time, median (range) | Idle layouts | Idle style recalculations |
| --- | --- | --- | --- | --- | --- |
| 320 CSS px | 56 ms (53–61) | 52 ms (45–58) | 24.77 ms (11.16–26.91) | 1 | 5–7 |
| 1440 CSS px | 63 ms (59–65) | 44 ms (41–62) | 26.51 ms (25.98–26.94) | 1 | 5–7 |

Every sample requested zero Spring switch chunks before selection and two after selection, covering the preview module and its raw source. No running animation was observed in the idle preview. The script fails if the selected recipe is fetched early, is missing after selection, or has a running animation during the idle sample.

Read the times as a same-host baseline. `TaskDuration` includes work elsewhere on the page and the observation itself. Repeat the capture on the same browser, hardware and viewport before attributing a timing change to the gallery. The check covers one representative idle preview. It does not measure active or offscreen recipe interaction.
