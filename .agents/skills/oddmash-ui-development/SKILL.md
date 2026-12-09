---
name: oddmash-ui-development
description: Use for Oddmash UI brand changes, design tokens, React components, package exports, multilingual documentation, interactive demos, testing, and authorized npm releases.
---

# Oddmash UI development

Use this workflow for substantive work in `Oddmash/oddmash-ui`. Treat the package as an evolving pre-1.0 project: inspect the current code and contributor guide before assuming an API or visual choice is final.

## Establish the change boundary

- Read only the relevant parts of `README.md`, `CONTRIBUTING.md`, `package.json`, and the files being changed.
- Keep localized READMEs focused on the product: what it is, who it serves, the problem it solves, its capabilities, and its status. Put repository setup, local-run, build, test, release, and verification details only in `CONTRIBUTING.md`.
- Distinguish shared foundations from demo-only presentation. Components and tokens under `src/` and `tokens/` are package behavior; `demo/` is documentation and validation unless the task explicitly changes the public package.
- Preserve the package's ESM-only, React peer dependency, component-level export, and no-global-reset boundaries unless the user asks to change them.
- Do not publish to npm, create a release, or modify consumer repositories without explicit authorization.

## Tokens and styles

- JSON under `tokens/` is the source of truth. Do not hand-edit `src/generated/` or `dist/`.
- Put raw palette and scale values in `tokens/primitive.json`. Put intent-based aliases in both semantic theme files.
- Keep light and dark semantic key sets identical. Prefer semantic CSS variables in component SCSS instead of primitive values or duplicate SCSS variables.
- After token edits, run `pnpm run tokens`, review the generated diff, and run `pnpm run tokens:check`.
- Treat product-specific palettes and layout rules as consumer overrides rather than additions to the shared foundation unless more than one Oddmash product needs them.

## Brand, demos, and languages

- Use the existing Oddmash mark as the shape reference. Its folded ribbon appears as paired diagonals and adjoining surfaces in `demo/brand.scss`. Use Geist Sans for UI and Geist Mono for code and event values, with locale-appropriate fallback fonts.
- Keep the palette neutral and limit state color to its semantic purpose. Apply brief opacity-free movement to content that must remain readable during a transition. Honor `prefers-reduced-motion` and keep focus indicators visible in both themes.
- Apply the pinned [Oddmash UI docs and demos playbook](https://github.com/Oddmash/oddmash-ai/blob/482d3bdcc23623b247fdb5960e5a3a2efdc0dc07/catalog/products/oddmash-ui/oddmash-ui-docs-and-demos/SKILL.md) for gallery and guide decisions. Use actual exported components, direct Alert, Dialog, and Toast triggers, and a clear feedback dismissal. Keep Breadcrumbs and Pagination previews local, preserve the keyboard focus and host URL, and use shared settings controls. Do not gate decorative loading states.
- Treat English as source copy. Update `demo/translations.ts` with Korean, Japanese, and Simplified Chinese for changed headings, descriptions, controls, error messages, and accessible labels. Keep API names, props, event names, and copyable code stable. Check the language choice survives reload and all four layouts fit at 320 px.
- Keep preview code and the live example synchronized. For larger recipes, use the same example source for the preview and copyable code. When the public UI changes materially, keep the four READMEs linked to current light and dark captures.

## Documentation layout and reading order

- Share the same width and inline padding between the site header, section navigation and route content. Start article headings on that edge and limit the width of prose and examples inside the frame as needed.
- Apply the existing `om-stable-scrollbar` utility to the documentation root before the app mounts. Check a short route, a long route and a dialog scroll lock with classic scrollbars. Compare the header and heading positions in each state. Overlay scrollbars should consume no extra space.
- Give each route a heading that names the task. Show one representative action per gallery card, group search and filters together, and keep code and API detail on the component page.
- Put usage and accessibility near the live example. Add in-page navigation when setup or API sections would otherwise require hunting. Move keyboard focus to the selected heading and account for sticky navigation.
- Verify the visual hierarchy on the built site. Compare desktop and 320 px views with the actual content, contrast and keyboard controls, and check both themes and all supported languages whenever the shared shell changes.

## Components and exports

- Preserve native element props, refs, `className`, and `style` behavior for wrapper components.
- Verify with the Tab key in light and dark themes, including playground controls and invalid fields. Use one focus outline per control. Align the outline with text field borders and keep the error border visible while focused.
- Keep page navigation static. Check that Accordion visibly expands and collapses, including on keyboard activation, and switches instantly under reduced motion. Preserve native details and summary behavior.
- Keep Button's default `type="button"` behavior and retain keyboard, focus, disabled, reduced-motion, and forced-colors behavior.
- For Tabs and Dialog, preserve the underlying Radix controlled and uncontrolled APIs, keyboard behavior, focus trapping, restoration, and explicit portal-container support.
- Use Select for a styled single choice. Use the HTML select element for native validation, optgroups, or multi-select. Retain the SelectDropdown alias for existing consumers. Check keyboard navigation, type-ahead, cancellation, disabled options, and focus.
- Keep Toast controlled and render its live region before the message appears. Use polite status for confirmations and alert for urgent errors. Keep dismissal available, restore focus to a remaining notification or the trigger, and follow the [shared feedback motion guidance](https://github.com/Oddmash/oddmash-ai/blob/87a1fd7500763d3a2e7d5c3a34d3e117ab1d1f7b/catalog/skills/oddmash-motion-feedback/SKILL.md) for entry, exit, stack reflow, pointer and keyboard expansion, reduced motion, and overflow. A single notification screenshot is not evidence of stack quality.
- Update `src/index.ts`, `package.json` subpaths, `tsup.config.ts` entries, declarations, tests, examples, and documentation together when the public API changes.
- Avoid adding a runtime dependency or component family solely for completeness. Explain the demonstrated consumer need and bundle impact.

## Verify proportionally

- Token-only changes: `pnpm run tokens:check`, `pnpm test`, and `pnpm run build`.
- Component, export, or build changes: `pnpm run typecheck`, `pnpm run lint`, `pnpm test`, `pnpm run build`, and `pnpm run test:bundle`.
- Interaction, focus, theme, responsive, or visual changes: also run `pnpm run test:browser` and `pnpm run build:demo`.
- Documentation-site changes: run `pnpm run build:demo`; run browser tests when navigation, live examples, themes, or responsive behavior changes.
- Keep English, Korean, Japanese, and Simplified Chinese README claims aligned when shared behavior changes.

If a required browser is not installed, report the missing prerequisite instead of claiming the browser suite passed. Do not weaken an accessibility assertion or disable a rule merely to make CI green.

## Release via OIDC

- For an authorized release, update the manifest, lockfile, installation examples, and localized version claims together. Run the full check and verify the packed archive in a fresh React consumer before publishing.
- After CI passes, merge the release PR and publish the matching stable GitHub Release on a commit reachable from `main`. Use `publish-npm.yml` with the registered npm Trusted Publisher. For a failed publish, dispatch that workflow on `main` with the existing published tag.
- Confirm success in Actions and on the npm registry. Install the published version in a fresh project and check public imports and CSS. Distinguish npm release availability from GitHub source or Pages deployment when reporting status.

## Handoff

Report the public API or token impact, generated files, commands actually run, and any remaining manual accessibility or consumer-integration checks. Call out intentional pre-1.0 decisions rather than presenting them as permanent standards.
