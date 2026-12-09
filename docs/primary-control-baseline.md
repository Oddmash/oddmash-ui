# Primary control baseline

This is the first package slice of the wider component audit. The baseline is develop commit `abe7e54`. The candidate uses the installed workspace package and its compiled CSS, not a gallery-only stylesheet. The approved HTML was unavailable in the workspace. The written acceptance criteria supplied the design baseline.

[Light at 320 px](assets/primary-control-baseline/focus-320-light.png) and [dark at 320 px](assets/primary-control-baseline/focus-320-dark.png) show the same five guide previews and keyboard focus before and after. Chromium on macOS used reduced motion, identical viewports, and the bundled fonts. The same capture also ran at 1280 px, with no horizontal overflow in either theme. Open `/#/interaction-pattern` to operate all five components together.

| Component | Finding and change | How to verify |
| --- | --- | --- |
| Button | A fill change was the only hover cue. The fill now stays put and an inset edge pulses twice on a fine hover pointer. Small and icon sizes remain independent. | Hover the main lab button, then Tab to it. Run the primary-controls and press-motion browser tests. |
| Input | An inset focus outline competed with the invalid border. The outline now has a 2 px gap and the error border stays visible. | Tab between Project name and Repository URL in the Input guide. The lab also verifies native form submission. |
| Checkbox | The mixed stroke used different dimensions and a rotation reset. One stroke now interpolates its vertices over 160 ms while the native input commits immediately. | Click the mixed lab checkbox or press Space. The browser test samples an intermediate stroke and checks the native commit separately. |
| Switch | The native control's existing track and thumb distinguished on and off. The 160 ms thumb movement and separated focus outline keep those cues independent. | Click, tap, or press Space once. The lab and press-motion tests check activation and rapid reversals. |
| Tabs | The existing marker was opt-in. Lists such as the Interaction Lab used one border per trigger while the guide opted into a moving marker. Default lists now reuse the 240 ms marker. Preview/Code keeps its segmented treatment. | Click and use arrow keys in the Tabs guide, then resize. Verify that the active panel changes while the indicator travels. |

The common minimum height is 40 px and ordinary Button and Input corners are 8 px. Compact and touch profiles still set their own heights. Checkbox and Switch keep their control-specific shapes. The outline uses the theme foreground and the first five controls use system Highlight in forced colors. Touch tests are emulation, not physical-device checks.

The `db4a2de` Linux Chromium CI candidate also shows the 40 px controls and neutral focus in the Select and Dialog fixtures. Its first and retry captures matched byte for byte. The committed baselines were refreshed from those reviewed renders without changing their tolerances.
