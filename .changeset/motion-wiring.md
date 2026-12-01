---
'@usezeno/tokens': minor
'@usezeno/core': minor
'@usezeno/react': minor
'@usezeno/vue': minor
'@usezeno/svelte': minor
---

Every element now moves with the motion tokens. Buttons and small controls (chip and tag remove, pagination, close buttons, the hamburger, the theme toggle, calendar days) give a little when pressed, scaling to .98 in 100ms, and nothing lifts on hover any more; the button's ripple is gone. A hover highlight appears at once and fades out over 160ms. Transitions name their properties instead of `all`, and no element transitions a layout property: `zeno-progress-bar` and the `zeno-file-upload` progress fill grow with `transform: scaleX()` from the start edge (the right edge in right-to-left text), with the stripes kept at their size and angle. Focus rings are a 2px outline in `--zeno-color-focus-ring`, set off from the control by `--zeno-focus-ring-offset`, and are never animated: inputs, selects, checkboxes, radios, switches and the slider no longer use a 3px box-shadow halo, and invalid or valid fields colour the outline instead. The select, date picker and toggletip grow from the side of their trigger over 240ms and leave over 160ms; dialogs open from scale .98 over 320ms and close over 240ms; drawers use the sheet curve. The accordion opens with grid rows, and a closed panel's content is hidden from assistive technology and leaves the tab order. Under reduced motion (the system setting, or `data-motion="reduce"`) all of this is a fade of 120ms or less and loops pause; the elements no longer switch motion off with their own media queries.

Breaking: `zeno-hamburger` no longer has the `elastic` variant (its overshoot is kept for celebrations); `HamburgerVariant` is `'basic' | 'spin' | 'squeeze' | 'vortex'`.

New tokens `--zeno-control-height-xs` to `-xl` (28, 32, 40, 44 and 48px). Buttons, inputs, selects, date pickers, chips, pagination and the minimum height of textareas read them, so a theme or a density setting changes every control by setting these five values. Rendered sizes are unchanged.
