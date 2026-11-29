# Pre-deployment checks

Record the candidate commit, OS, browser versions, and whether the input is emulated or physical. Use the existing trusted CI check as the remote gate.

| Gate | Reproduction | Pass condition |
| --- | --- | --- |
| Workspace quality | `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm run check` | Token, unit, package, bundle and demo checks pass. |
| UI browser behavior | `pnpm run test:browser` | Chromium, Firefox and WebKit pass relevant focus, reduced motion, overlay, contrast and responsive cases. |
| Mobile behavior and budget | `pnpm --filter @oddmash/mobile-interactions run verify` and `pnpm --filter @oddmash/mobile-interactions run test:browser` | Build, alpha docs, browser interactions and the gzip budgets pass. |
| Packed consumers | `node scripts/verify-packed-workspace.mjs` | Two clean installs pass SSR, package and subpath imports, and CSS resolution under React 18.3.1 and 19.3.1. |
| Motion evidence | Run the baseline capture in the motion-audit workstream against the exact candidate build. | Record interaction, widths, themes, style/layout counters and repeated samples. Compare against the same device and browser baseline. |
| Physical device checks | Record the Android browser or WebView build and iOS Safari/PWA version with screen reader enabled. | Verify scope, focus, rotation, scrolling, touch cancellation, accessible alternatives, TalkBack and VoiceOver. |

The packed-consumer script builds local archives and installs them into temporary npm projects. It leaves registry publication and package versions untouched.

At develop commit `0c98bca4afc362ebe6beceeec6ceb82c861551b6`, the clean React consumers passed. The Mobile build passed with 5,178 of 8,192 JavaScript gzip bytes and 1,613 of 2,048 CSS gzip bytes. One local WebKit run missed the initial mouse drag in the unrelated-cancellation test. Four isolated repetitions passed. Keep full-suite results and isolated rechecks together when deciding whether the failure is intermittent. Production redirect continuity, physical device coverage and npm registry verification remain separately tracked.
