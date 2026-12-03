# Pre-deployment checks

Record the candidate commit, OS, browser versions, and whether the input is emulated or physical. Use the existing trusted CI check as the remote gate.

| Gate | Reproduction | Pass condition |
| --- | --- | --- |
| Workspace quality | `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm run check` | Token, unit, package, bundle and demo checks pass. |
| UI browser behavior | `pnpm run test:browser` | Chromium, Firefox and WebKit pass relevant focus, reduced motion, overlay, contrast and responsive cases. |
| Mobile behavior and budget | `pnpm --filter ./packages/mobile run verify` and `pnpm --filter ./packages/mobile run test:browser` | Build, alpha docs, browser interactions and the gzip budgets pass. |
| Mobile screen-reader behavior | Exercise the affected flows with TalkBack in an Android emulator or a desktop screen reader. | For mobile interaction changes, record focus and spoken feedback with the environment and candidate revision. |
| Packed consumers | `node scripts/verify-packed-workspace.mjs` | Two clean installs pass SSR, package and subpath imports, and CSS resolution under React 18.3.1 and 19.3.1. |
| Motion evidence | Run the baseline capture in the motion-audit workstream against the exact candidate build. | Record interaction, widths, themes, style/layout counters and repeated samples. Compare against the same device and browser baseline. |

Physical-device testing is optional. Record it as “not run” when skipped. When hardware is available, record the browser, OS, screen reader and outcomes separately from the browser CI and emulator results.

Run the packed-consumer script on macOS or Linux with Node, pnpm and npm on PATH. It builds local archives and installs them into temporary npm projects.

At develop commit `0c98bca4afc362ebe6beceeec6ceb82c861551b6`, the clean React consumers passed. The Mobile build passed with 5,178 of 8,192 JavaScript gzip bytes and 1,613 of 2,048 CSS gzip bytes. One local WebKit run missed the initial mouse drag in the unrelated-cancellation test. Four isolated repetitions passed. Keep full-suite results and isolated rechecks together when deciding whether the failure is intermittent. Production redirect continuity, physical device coverage and npm registry verification remain separately tracked.
