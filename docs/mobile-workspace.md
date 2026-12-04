# Mobile workspace

`@oddmash/ui` at the repository root is the only public package. `packages/mobile` is a private source and verification workspace, not an independent publish target. Its components remain experimental, with root and per-component exports and one public stylesheet.

## Work on UI and its Mobile verification harness

Use Node 24 and the pnpm version pinned in the root manifest.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm --filter ./packages/mobile run verify
pnpm --filter ./packages/mobile run test:browser
pnpm pack
node scripts/verify-packed-workspace.mjs
```

The workspace links the UI package into Mobile development via `workspace:*`. Independent lockfiles preserve the root React 18 compatibility checkout and Mobile dependency inputs. Build UI before Mobile docs or tests that consume its distribution. Do not publish the Mobile package from this migration branch.

## Documentation and evidence

- [Mobile product introduction](../packages/mobile/README.md)
- [Mobile planning and implementation docs](../packages/mobile/docs/README.md)
- [Alpha usage and limitations](../packages/mobile/docs/alpha.md)
- [Alpha verification](../packages/mobile/docs/alpha-verification.md)

The integrated [Mobile documentation](https://oddmash.github.io/oddmash-ui/#/mobile-interactions) and [public guide](https://oddmash.github.io/oddmash-ui/mobile/guide/) now use the UI site. Legacy URL retirement is tracked in #196; the standalone release architecture is superseded by #229. Remaining device and registry verification is tracked in #197.

## History and retirement

The initial import preserves the exact source develop and main histories. Original source tree content is under `packages/mobile`; workspace-specific adjustments are separate commits. The first import run verified source tree equality and ancestry before pushing the feature branch. The archived records and source branch refs are preserved in [the Mobile archive](archive/mobile/README.md). Keep the source repository until retirement gates in #198 are verified. No registry publication or source deletion is implied.
