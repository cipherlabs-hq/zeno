# @usezeno/core

## 0.2.0

### Minor Changes

- 5040b1c: `data-register="app"` follows Linear's density, still in IBM Plex Sans:

  - Body 13px on a 19.5px line (was 14px), letter-spacing -0.01em. The register's type scale moves down with it: `sm` 12px, `md` 13px, `lg` 14px, `xl` 16px, `2xl` 18px, `3xl` 20px.
  - Details 12px on a 16px line, as new tokens `--zeno-font-size-detail` and `--zeno-font-line-height-detail` (12px and 1.3333 outside the register).
  - Weights 400, 510 and 590 on Plex Sans's variable axis (`--zeno-font-weight-regular`, `-medium`, `-semibold`).
  - Controls 28px, 24px compact (were 32px and 28px): `--zeno-control-height-xs` to `-xl` are 20, 24, 28, 32 and 36px.
  - New row tokens for app markup: `--zeno-size-row-nav` (28px), `--zeno-size-row-table` (36px) and `--zeno-size-row-table-header` (32px); 36, 48 and 40px outside the register. Zeno's own elements do not read them yet.
  - Tabular numerals stay on.
  - On a coarse pointer controls stay at least 44px, nav rows go to 44px, and text fields use at least 16px type so iOS Safari does not zoom in. New token `--zeno-font-size-field-min` (0px, no floor, outside the register); `zeno-input`, `zeno-textarea`, `zeno-combobox` and the `zeno-select` search field read it (the date picker's field is a button, which iOS does not zoom).

  Nothing changes outside `data-register="app"`.

  The registers also follow one discipline (the Sift reference): few sizes, hierarchy from colour, flat surfaces.

  - Type roles, one short scale per register: `--zeno-font-size-display`, `-lead`, `-heading`, `-body` and `-detail`. The app register uses three sizes (13 body, 12 details, 16 heading; lead and display point at body and heading). The editorial register uses display (36 to 56px, fluid), lead 20px, body 17px and detail 14px. The Tokens page has the table.
  - New `--zeno-color-border-hairline` (8% ink in light, 8% white in dark), `--zeno-color-border-divider` (table and list rows; the subtle border by default), `--zeno-color-border-surface` (a card's outline; none by default) and `--zeno-shadow-surface` (a card's shadow; `xs` by default). `zeno-card` at its default elevation and `zeno-data-table` read them. In the app register cards are flat with a 1px hairline and no shadow, and table rows divide with hairlines. Outside the register nothing changes.

- 2861243: The postal icon set takes the `zeno-icon` name, and the Feather `zeno-icon` of `@usezeno/core` is deprecated. Nothing that worked in 0.1 stops working before 1.0.

  - `@usezeno/icons/element` now defines `<zeno-icon>` (class `ZenoIcon`, also at `@usezeno/icons/zeno-icon` without registering it, and as a React component in `@usezeno/icons/react-element`). It still defines `<zeno-postal-icon>` and exports `ZenoPostalIcon`, which are deprecated, warn once outside production builds, and go at 1.0. `size` also takes a plain number of pixels (`size="18"`).
  - Nine new icons drawn in the postal style for Zeno's own elements: `chevron-up`, `menu`, `sun`, `moon`, `file`, `file-text`, `image`, `video` and `music`. The set has 77 icons.
  - `@usezeno/core` depends on `@usezeno/icons`. Its `zeno-icon` keeps the whole 0.1 API and draws the postal icon for any name in the set, so every icon the Zeno elements draw (alert, input, select, date picker, toaster, pagination, theme toggle, file upload...) is now postal, at a 1.5px stroke. Feather names with a postal equivalent (`x`, `alert-triangle`, `alert-circle`, `external-link`, `more-horizontal`, `user`, `upload-cloud`, `help-circle`, `map-pin`, `mail`, `refresh-cw`, `film`) draw that icon. Other Feather names still draw the Feather shape. Names an app registers keep their own drawing. `size` also takes any CSS length.
  - Deprecated, with one console warning each outside production: the core `ZenoIcon` class and `@usezeno/core/icon`, Feather names, `src`, a slotted SVG, `variant`, `rotate`, `pulse`, and `ZenoIcon.registerIcon()`/`registerIcons()`/`getIcon()`/`clearIcons()`. The custom-elements manifest marks the element deprecated, and the React, Vue and Svelte bindings carry the `@deprecated` note.
  - Both packages define `zeno-icon` only if the tag is free, so loading both never throws. If `@usezeno/icons/element` loads first, the postal-only element keeps the tag and the deprecated 0.1 features do not work; load `@usezeno/core` first while you still use them.

  At 1.0 the core element, its Feather set and `zeno-postal-icon` are removed, and `zeno-icon` is the postal element from `@usezeno/icons`. The Icons page on the site has the name table for moving off Feather.

- ea15357: Breaking: `zeno-toast`, deprecated in 0.1.0, is removed. So are its entry point `@usezeno/core/toast`, the `ZenoToast` class export, the React `ZenoToast` component (`@usezeno/react` and `@usezeno/react/toast`) and its Vue and Svelte template types. Use one `<zeno-toaster>` on the page and call `toast()` from `@usezeno/core/toaster`: `toast('Saved')`, `toast.success(title, { description })`, `toast.error(...)`, with `duration`, an `action` or `undo`. A page that still has `<zeno-toast>` markup shows nothing for it, because the tag is no longer defined. The Vue `ZToast` single-file component is a separate implementation and is not affected.
- 77491e9: `zeno-checkbox`, `zeno-radio` and `zeno-switch` are on the `--zeno-control-height-*` scale. The box, the radio button and the switch thumb are half the control height (sm, md and lg read `-sm`, `-md` and `-xl`, as fields do), and the switch track is one thumb tall and two wide, plus its spacing. In the default register nothing changes size: 16, 20 and 24px boxes, 36x20, 44x24 and 52x28px switches. In `data-register="app"` they are denser: 14, 16 and 20px boxes, 32x18, 36x20 and 44x24px switches. On a coarse pointer all three take presses over at least 44px (`--zeno-size-target-touch`) around the control and its label, without changing the layout. `--checkbox-size-*`, `--radio-size-*` and `--switch-*-{sm,md,lg}` can still be set to fixed sizes.
- f340602: New entry point `@usezeno/core/toast-store`: `toast()`, `toastStore` and the toast types, with no Lit and no element. A module that only calls `toast()` no longer loads the toaster, Lit and the icon element through `@usezeno/core/toaster`. Register `<zeno-toaster>` once, where it is mounted; it reads the same list. `@usezeno/core/toaster` still exports `toast` as before.
- 1804616: `zeno-tooltip` has an explicit delay group. `group="toolbar"` puts tooltips in a named group: inside it, once one has shown, the next shows at once with no entrance; a warm group does not warm another, so moving from a toolbar to a list waits again. `group="none"` always waits its `delay`. `skip-delay` (default 300) sets how long a group stays warm after a tooltip closes. Tooltips with no `group` keep today's page-wide group, so nothing changes unless you set it. Only one tooltip shows at a time, whatever its group.

### Patch Changes

- a080257: `zeno-sheet` with `peek` now follows the window while open: crossing 40rem turns the side panel into a modal bottom sheet, or back, without closing it and without sending `open` or `close`. Focus inside the sheet stays on the same element; if the page had focus when the panel becomes modal, focus moves into the sheet. The swap does not replay the entrance.
- Updated dependencies [5040b1c]
- Updated dependencies [9224a7f]
- Updated dependencies [8249ae8]
- Updated dependencies [2861243]
- Updated dependencies [cecaec0]
- Updated dependencies [77491e9]
- Updated dependencies [802af26]
  - @usezeno/tokens@0.2.0
  - @usezeno/icons@0.2.0

## 0.1.0

### Minor Changes

- 3afca37: Five new elements: `zeno-code-snippet` (copy button with a spoken “Copied”), `zeno-link` (its own anchor, or styles a router's), `zeno-toggletip` (a click-to-open note that can hold links), `zeno-inline-loading` and `zeno-disclosure` (a `<details>` section whose content is markup). `zeno-icon` has 50 built-in icons from Feather, so the icons other elements ask for now draw, and takes a size in pixels. Fixes: `zeno-alert` is assertive only for errors and warnings, has `live="off"`, `heading`, `heading-level` and `close-label`; `zeno-input` has `help-text` and its clear and password buttons are in the tab order; `zeno-tag` has a background by default, is no longer a live region, and shows its `prefix` slot; the `zeno-slider` thumb is no longer cut off and shows keyboard focus; `zeno-hamburger` reports `aria-expanded` and keeps one name (“Menu”); `zeno-spinner` drops `aria-busy`.
- bdc6a93: First public pre-release of Zeno: 39 Lit elements in `@usezeno/core`, design tokens for light and dark themes in `@usezeno/tokens`, and bindings for React, Vue and Svelte. The API can still change in any 0.x minor release.
- 70b0d97: Five new elements, each with a React component in `@usezeno/react` and Vue and Svelte types:

  - `zeno-toaster` with `toast()`: toasts that stack, open out on hover or focus, pause their timers, swipe away, and carry an action, an Undo button or a promise's loading, success and error states. Alt+T moves focus to them. With no toaster on the page, `toast()` adds one.
  - `zeno-command-menu`: a ⌘K command menu with fuzzy search over labels and keywords, groups, descriptions, icons, shortcut hints and full keyboard control.
  - `zeno-combobox`: a form field that filters its options as you type, on the command menu's search.
  - `zeno-sheet`: a bottom sheet on narrow screens that can be dragged closed or between snap points, with a spring that keeps the release speed, and a side panel on wide screens. With `peek`, the wide-screen panel is not modal: no scrim, no focus trap, the page stays usable so a list can drive it, and Escape closes it.
  - `zeno-animated-number`: digits that roll when the value changes, with `Intl.NumberFormat` formatting (built on number-flow).

  `zeno-tooltip` tooltips now share one delay: the default is 400ms, and once one has shown the next shows at once, with no entrance. They grow from the side facing the element. `zeno-skeleton` has a `loaded` attribute that fades in the real content, every line of a paragraph shimmers, and the shimmer stops under reduced motion. `zeno-toast` is deprecated in favour of `zeno-toaster` and `toast()`, warns once in the console outside production builds, and will be removed in 1.0. `zeno-select`'s `searchable` mode now ranks with the same fuzzy search as the command menu and combobox, so matches at a word start come first. `@usezeno/core` exports `scoreText`, `scoreItem` and `searchItems`, the fuzzy search the command menu uses. `@usezeno/core` now depends on `motion` (loaded only when a sheet is released) and `number-flow`.

- 2a1c0d2: Motion tokens retuned to one scale: durations 0, 100, 160, 240, 320, 480 and 700ms (`instant` to `2xl`), and named curves `out` (the default), `out-strong` (entrances), `in` (exits), `in-out`, `sheet` and `celebrate` (the only overshoot). The older easing names stay as aliases. New: `--zeno-motion-stagger-sm`/`-md`, `--zeno-motion-travel` and `--zeno-motion-loop`. Reduced motion follows the system and can be forced with `data-motion="reduce"` or `data-motion="full"`, like `data-theme`: durations over 120ms drop to 120ms, travel goes to 0 and loops pause. `@usezeno/core` exports `prefersReducedMotion(node)` and `motionDuration(element, step)`, which follow the same rules. `MotionDuration` is now `0 | 100 | 160 | 240 | 320 | 480 | 700`.
- 2a1c0d2: Every element now moves with the motion tokens. Buttons and small controls (chip and tag remove, pagination, close buttons, the hamburger, the theme toggle, calendar days) give a little when pressed, scaling to .98 in 100ms, and nothing lifts on hover any more; the button's ripple is gone. A hover highlight appears at once and fades out over 160ms. Transitions name their properties instead of `all`, and no element transitions a layout property: `zeno-progress-bar` and the `zeno-file-upload` progress fill grow with `transform: scaleX()` from the start edge (the right edge in right-to-left text), with the stripes kept at their size and angle. Focus rings are a 2px outline in `--zeno-color-focus-ring`, set off from the control by `--zeno-focus-ring-offset`, and are never animated: inputs, selects, checkboxes, radios, switches and the slider no longer use a 3px box-shadow halo, and invalid or valid fields colour the outline instead. The select, date picker and toggletip grow from the side of their trigger over 240ms and leave over 160ms; dialogs open from scale .98 over 320ms and close over 240ms; drawers use the sheet curve. The accordion opens with grid rows, and a closed panel's content is hidden from assistive technology and leaves the tab order. Under reduced motion (the system setting, or `data-motion="reduce"`) all of this is a fade of 120ms or less and loops pause; the elements no longer switch motion off with their own media queries.

  Breaking: `zeno-hamburger` no longer has the `elastic` variant (its overshoot is kept for celebrations); `HamburgerVariant` is `'basic' | 'spin' | 'squeeze' | 'vortex'`.

  New tokens `--zeno-control-height-xs` to `-xl` (28, 32, 40, 44 and 48px). Buttons, inputs, selects, date pickers, chips, pagination and the minimum height of textareas read them, so a theme or a density setting changes every control by setting these five values. Rendered sizes are unchanged.

- c24acfb: Per-element entry points: `@usezeno/core/<element>` registers one element and the elements it renders, and `@usezeno/react/<element>` is its React component. `@usezeno/react` is now free of side effects, so importing a few components from its index also bundles only those elements. `@usezeno/core/web-components` still registers all of them.
- 20cd29a: A postal kit of five new elements: `zeno-postmark` (a circular postmark with text on its arcs and optional cancel lines, decoration unless given a `label`), `zeno-stamp-frame` (a perforated stamp frame that keeps its aspect ratio, with an optional footer strip), `zeno-cancel-lines` (wavy lines for a divider), `zeno-paper-grain` (a faint grain over its parent) and `zeno-postcard` (a card laid out like a postcard, with a stamp corner, a postmark and ruled address lines). They draw in the neutral theme and read `--postal-ink`, `--postal-paper` and `--postal-accent`, so a theme can recolour them. `@usezeno/core` also exports `perforatedPath`, `wavePath` and `holesFor`, the shapes they are drawn with.

### Patch Changes

- Updated dependencies [be3ea17]
- Updated dependencies [bdc6a93]
- Updated dependencies [2a1c0d2]
- Updated dependencies [2a1c0d2]
  - @usezeno/tokens@0.1.0
