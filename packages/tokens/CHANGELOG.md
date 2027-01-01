# @usezeno/tokens

## 0.9.0

### Patch Changes

- 14a8f4d: Motion that follows the person. Nothing to change in your code, unless it names one of the keyframes below.

  - Popovers, menus, tooltips, modals and sheets are CSS transitions instead of keyframes. One that is closed
    while it is still opening turns back from where it is, where it used to jump to fully open first.
  - A native `<dialog class="zeno-modal">` now arrives the way React Aria's `Modal` does, in a browser with
    `@starting-style`. It still closes at once.
  - A toast at the top of the screen arrives from the top. It used to rise, as if it came from below.
  - On a touch screen, a native button, field, checkbox, link or table row no longer keeps its hover look
    after a tap. The Sass helper `zeno.hover` does the same for your own parts.
  - The keyframes `zeno-fade-in`, `zeno-rise-in`, `zeno-slide-in` and `zeno-pop-in` are gone.
  - The descriptions of the motion tokens say what the stylesheet does with each. No value changed.

## 0.8.0

### Patch Changes

- 23da786: Each package's README links to its page on https://usezeno.dev.
- 8b33c4f: The documentation has its own address, https://usezeno.dev. Each package's home page link points there. The old address, zeno.thecipherlabs.com, redirects to it.

## 0.7.0

### Minor Changes

- a20f7bf: **Breaking: Zeno's default theme changed.** It was blue on cool greys in IBM Plex Sans. It is now Zeno's own: charcoal and silver neutrals with a deep tan accent, set in Jost, with 6px controls. Every token keeps its name; the default values change.

  - **Colour.** Two new palette families, `palette.charcoal` and `palette.tan`, and the light and dark themes now read them. Light: page `#f6f6f4`, surface `#ffffff`, panel (`background.subtle`) `#ecebe8`, text `#1c1d1f` and `#53565a`, accent, links and focus ring `#7b5230` (hover `#643f22`) with white on it, selected `#f1e8de`. Dark: page `#121314`, surface `#1a1b1d`, panel `#232427`, text `#eeeeec` and `#b9bbbe`, accent `#d6ab7f` (hover `#e4c19c`) with `#1c1410` on it, selected `#2e2620`. Every pair Zeno promises still meets WCAG 2.2 AA. `palette.gray` and `palette.blue` are still there, but nothing in the default theme reads them any more. Success, warning, danger and info keep their green, amber, red and cyan.
  - **Type.** `font.family.sans` is Jost, then the system stack. `font.family.serif` now points at the sans, so the default theme has one face and the editorial register's headings are Jost too. The mono face is still IBM Plex Mono. In `@usezeno/fonts`, `@usezeno/fonts/css` now loads Jost (variable, 100 to 900, roman and italic) and Plex Mono. IBM Plex Sans moved to its own stylesheet, `@usezeno/fonts/ibm-plex-sans.css`. Jost's SIL Open Font License ships in `dist/ofl/jost.txt`.
  - **Shape.** Tags (`zeno-tag`), tabs, menu and listbox options, and disclosure triggers now use `radius.md`, 6px, like buttons and fields already did. They were 4px. Cards and dialogs keep their larger radii, and a theme can still override any step.
  - **A new brand theme, `cipherlabs`.** `@usezeno/tokens/themes/cipherlabs.css` with `data-brand="cipherlabs"`: cream grounds, ink `#1c1a17`, royal purple `#45108a` for actions only, old gold for numbers (`color.figure.text`) and for rules and line art (`color.support.gold`), Futura PT then Jost. It is light only, so the operating system's dark setting does not reach it. A brand theme with no `dark.json` now builds as light only.
  - **The Addressed theme does not change.** Its CSS and its resolved colours are the same as in 0.6.0. Its native files differ in one place: `font.family.display` was IBM Plex Sans there and is now Jost, because it falls back to Zeno's sans.

  **To keep the old look:** pin `@usezeno/tokens`, `@usezeno/styles` and `@usezeno/fonts` to `0.6.0`. Or upgrade and override the tokens you care about in your own stylesheet: point `--zeno-color-*` back at `--zeno-palette-gray-*` and `--zeno-palette-blue-*`, set `--zeno-font-family-sans` to `'IBM Plex Sans', system-ui, sans-serif` and import `@usezeno/fonts/ibm-plex-sans.css`. If your app imports `@usezeno/fonts/css` and names IBM Plex Sans itself, add the `ibm-plex-sans.css` import, because `css` no longer loads it.

## 0.6.0

### Minor Changes

- 6ba23ea: **The Addressed theme is now bordeaux and champagne.** Zeno's own theme, its CSS and its native files do not change. Under `data-brand="addressed"` the same token names carry new values: the accent, links, the focus ring and the selection are a wine red (`#6e1f2e`, at night `#e0a2ac`); the page is ivory (`#f7f2ea`, it was white) under white sheets, with a cream panel in `color.background.subtle`; the ink is `#221418`. New roles for the brand: `color.figure.text` (champagne gold, for numbers and details), `color.support.rose.100`, `.300` and `.500` (dusty rose as a supporting tint) and `color.group.<guests|send|site|day>.fill` and `.icon` (a tint for each of the app's four areas). In Swift and Kotlin these are types beside `Colors`: `Zeno.figure`, `Zeno.support` and `Zeno.group`, and `Zeno.FigureLight`, `Zeno.SupportLight` and `Zeno.GroupLight` with their `Dark` pairs. **Breaking for Addressed consumers:** `palette.rose` is removed, so read `palette.bordeaux` (`--zeno-palette-bordeaux-600`) for the brand ramp; and the font family is one face, `futura-pt` then `Jost`, with `font.family.serif` pointing at it in place of Newsreader. Zeno ships neither font: load Futura PT from your own Adobe Fonts kit and self-host Jost. `@usezeno/fonts` is unchanged and still has Newsreader.

## 0.5.0

### Minor Changes

- bc78da7: **Breaking, for anyone who used 0.4.0's Addressed pop colours.** Two things change.

  **The Kotlin file for the Addressed theme in 0.4.0 could not be loaded.** `Zeno.Colors` had 191 colours, more than a JVM constructor can take, so an Android app failed with `ClassFormatError` when it first read a token. The pop colours are now in types of their own, in Kotlin and in Swift, and `Colors` has the same 83 names as Zeno's own theme again. Kotlin: `Zeno.PopLight.peacockSubtle` and `Zeno.PopDark` (was `Zeno.Light.popPeacockSubtle`), `Zeno.CategoryLight.c1Subtle` and `Zeno.CategoryDark` (was `Zeno.Light.category1Subtle`). Swift: `Zeno.pop.peacockSubtle`, `Zeno.popLight`, `Zeno.popDark`, `Zeno.category.c1Subtle`, `Zeno.categoryLight`, `Zeno.categoryDark` (was `Zeno.color.popPeacockSubtle` and `Zeno.color.category1Subtle`). The Swift names change with the Kotlin ones so both apps read the tokens the same way. The generator now stops with a message before it writes a Kotlin class the JVM cannot load: one type holds at most 124 colours, so `Colors` has room for 41 `extraColors`.

  **Three pop colours and five places in the series were removed.** `berry`, `coral` and `airmailRed` are gone: `palette.berry`, `palette.coral`, `palette.airmailRed` and their `color.pop.*` tokens. The series is now four, `color.category.1` to `.4`, in this order: peacock, plum, wisteria, airmail blue. `color.category.5` to `.9` are gone, and `.1` to `.4` point at different colours than in 0.4.0. `marigold` and `fern` keep their ramps and `color.pop.marigold` and `color.pop.fern`, outside the series, for use with care. The hex values of the six that remain are unchanged. Zeno's own theme, its CSS and its native files are unchanged.

## 0.4.0

### Minor Changes

- 91f7d7a: The Addressed theme has nine pop colours for tags, avatars, chart series and highlight cards: `palette.berry`, `plum`, `peacock`, `marigold`, `coral`, `fern`, `wisteria`, `airmailBlue` and `airmailRed`, with `color.pop.<name>` and the ordered series `color.category.1` to `.9` to use them, in CSS, Swift and Kotlin. Nothing on screen changes until a page uses one.

## 0.3.0

### Minor Changes

- c461ef2: Token files for native apps. The build now writes the tokens as a Swift file for SwiftUI and a Kotlin file for Jetpack Compose, one pair for Zeno's own theme and one per brand theme: `dist/native/zeno/ZenoTokens.swift`, `dist/native/zeno/ZenoTokens.kt`, and the same under `dist/native/addressed/` (exported as `@usezeno/tokens/native/*`). Each holds one type, `Zeno`, with the colours in light and dark, the palette steps, spacing, radius, type (with the app register's sizes), sizes, control heights, border widths, the focus ring, opacity and motion.

  An application that wants its own file location, Kotlin package or type name generates its own copy: the new `zeno-tokens-native` command takes `--brand`, `--swift`, `--kotlin`, `--kotlin-package`, `--type-name` and `--extra-colors`, and `--check` fails when the files on disk are stale. `@usezeno/tokens/native` exports the same as functions with types (`generateNativeTokens`, `writeNativeTokens`). `extraColors` adds an application's own light and dark colour pairs to `Colors`.

  Left out on purpose: shadows, z-index, breakpoints, `motion.travel` and `motion.loop`, `size.measure` and the older easing aliases. The Tokens page has the options.

- faece52: **Breaking: Zeno no longer ships components.** It is now design tokens, fonts, icons and a stylesheet. `@usezeno/core` (the 53 Lit custom elements), `@usezeno/react`, `@usezeno/vue`, `@usezeno/svelte` and `@usezeno/composables` are removed and end at 0.2.0; remove them from your `package.json`. Replace each `<zeno-*>` element with native HTML and a class from `@usezeno/styles`, or with a React Aria component and the same class: the documentation has a page per part. `@usezeno/icons` no longer has the `<zeno-icon>` custom element (`/element`, `/zeno-icon`, `/react-element`): use the React components in `@usezeno/icons/react`, the sprite or the SVG files. `@usezeno/styles` no longer exports the `$zeno-*` Sass variables: read the custom properties in `@usezeno/tokens/css`. The helpers that `@usezeno/core` exported (`setTheme`, `toast()`, focus trap, table and motion helpers) are gone with it. Token names, registers, themes, fonts and the icon drawings are unchanged. `docs/zeno-0.3-plan.md` in the repository has the reasons.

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

- 9224a7f: `--zeno-font-family-display` is now the sans by default, not the serif. The editorial register (`data-register="editorial"`) still sets it to the serif on its own element, so headings inside it are unchanged; outside any register, headings that read the display slot are now in the sans. The default no longer leaks the brand serif into a variable resolved at `:root`, such as a Tailwind theme variable, which never follows a register set lower on the page. To keep the serif everywhere, set `--zeno-font-family-display: var(--zeno-font-family-serif)` on `:root`.
- cecaec0: `registers.css` puts every rule that styles an element in the `base` cascade layer: the register's own font, size and paper colour, the heading rules and the editorial 65ch measure on `p`, `li`, `blockquote` and `figcaption`. Imported unlayered, as the README shows, those rules used to beat every utility class, so `max-w-none` or `font-sans` could not undo them. Now any unlayered rule and any utility wins; with Tailwind v4 the rules join its `base` layer, before `components` and `utilities`. The `--zeno-*` variables a register sets stay unlayered, so a register on `<html>` still overrides the token defaults. If you imported the file with `layer(base)` as a workaround, you can drop it.
- 802af26: New `@usezeno/tokens/tailwind.css`: the official Zeno-to-Tailwind CSS v4 mapping. Import it after Tailwind and the tokens, and Tailwind's theme variables point at Zeno's: fonts, the shadcn/ui-style colour names (`background`, `card`, `primary`, `muted`, `destructive`, `border`, `input`, `ring`...), `success`, `warning`, `danger` and `info` with `-foreground`, `-subtle`, `-text` and `-border`, radii, shadows and easing. Colours are in `@theme`, not `@theme inline`, so an app can still set `--color-primary` at runtime; `--font-display` is in `@theme inline` so it follows the register. The site has a Tailwind page with the full table.

### Patch Changes

- 8249ae8: Dark editorial pages are documented and contrast-checked: `data-register="editorial"` with `data-theme="dark"` on the same element gives a dark marketing surface (the warm near-black paper, light ink and greys, the brand accent as the only colour, headlines in the display serif). The contrast test now checks primary, secondary and tertiary text, the accent text and links on `--zeno-color-background-paper` at 4.5:1, and the solid accent at 3:1, in every theme and brand. No token values change.
- 77491e9: `zeno-checkbox`, `zeno-radio` and `zeno-switch` are on the `--zeno-control-height-*` scale. The box, the radio button and the switch thumb are half the control height (sm, md and lg read `-sm`, `-md` and `-xl`, as fields do), and the switch track is one thumb tall and two wide, plus its spacing. In the default register nothing changes size: 16, 20 and 24px boxes, 36x20, 44x24 and 52x28px switches. In `data-register="app"` they are denser: 14, 16 and 20px boxes, 32x18, 36x20 and 44x24px switches. On a coarse pointer all three take presses over at least 44px (`--zeno-size-target-touch`) around the control and its label, without changing the layout. `--checkbox-size-*`, `--radio-size-*` and `--switch-*-{sm,md,lg}` can still be set to fixed sizes.

## 0.1.0

### Minor Changes

- be3ea17: Brand themes, type registers and self-hosted fonts. `@usezeno/tokens/themes/addressed.css` with `data-brand="addressed"` maps the Addressed dusty rose (`#a65a65`), a warm ink, paper surfaces, a brick for danger, sage, ochre and slate status colours, ink-tinted shadows and square-ish radii onto the Zeno tokens, in light and dark; it passes every Zeno contrast pair. A brand may only override names Zeno defines (the build checks). `@usezeno/tokens/registers.css` adds `data-register="app"` (dense: sans only, tabular numerals, 32px controls and 28px compact on the `--zeno-control-height-*` scale, at least 44px on a coarse pointer) and `data-register="editorial"` (display serif headings, 65ch measure, the paper colour; the grain is the `zeno-paper-grain` element). New tokens: `font.family.serif`, `font.family.display`, `font.letterSpacing.display`/`body`/`caps`, `font.numeric`, `size.measure.prose`, `size.target.touch` and `color.background.paper`.

  New package `@usezeno/fonts`: self-hosted IBM Plex Sans (variable) and Plex Mono in `@usezeno/fonts/css`, with `ibm-plex-serif.css`, `newsreader.css` (Latin only, weight and optical size axes) and `newsreader-italic.css` as separate stylesheets. Only the woff2 files those stylesheets name ship, with the OFL licence of each family.

- bdc6a93: First public pre-release of Zeno: 39 Lit elements in `@usezeno/core`, design tokens for light and dark themes in `@usezeno/tokens`, and bindings for React, Vue and Svelte. The API can still change in any 0.x minor release.
- 2a1c0d2: Motion tokens retuned to one scale: durations 0, 100, 160, 240, 320, 480 and 700ms (`instant` to `2xl`), and named curves `out` (the default), `out-strong` (entrances), `in` (exits), `in-out`, `sheet` and `celebrate` (the only overshoot). The older easing names stay as aliases. New: `--zeno-motion-stagger-sm`/`-md`, `--zeno-motion-travel` and `--zeno-motion-loop`. Reduced motion follows the system and can be forced with `data-motion="reduce"` or `data-motion="full"`, like `data-theme`: durations over 120ms drop to 120ms, travel goes to 0 and loops pause. `@usezeno/core` exports `prefersReducedMotion(node)` and `motionDuration(element, step)`, which follow the same rules. `MotionDuration` is now `0 | 100 | 160 | 240 | 320 | 480 | 700`.
- 2a1c0d2: Every element now moves with the motion tokens. Buttons and small controls (chip and tag remove, pagination, close buttons, the hamburger, the theme toggle, calendar days) give a little when pressed, scaling to .98 in 100ms, and nothing lifts on hover any more; the button's ripple is gone. A hover highlight appears at once and fades out over 160ms. Transitions name their properties instead of `all`, and no element transitions a layout property: `zeno-progress-bar` and the `zeno-file-upload` progress fill grow with `transform: scaleX()` from the start edge (the right edge in right-to-left text), with the stripes kept at their size and angle. Focus rings are a 2px outline in `--zeno-color-focus-ring`, set off from the control by `--zeno-focus-ring-offset`, and are never animated: inputs, selects, checkboxes, radios, switches and the slider no longer use a 3px box-shadow halo, and invalid or valid fields colour the outline instead. The select, date picker and toggletip grow from the side of their trigger over 240ms and leave over 160ms; dialogs open from scale .98 over 320ms and close over 240ms; drawers use the sheet curve. The accordion opens with grid rows, and a closed panel's content is hidden from assistive technology and leaves the tab order. Under reduced motion (the system setting, or `data-motion="reduce"`) all of this is a fade of 120ms or less and loops pause; the elements no longer switch motion off with their own media queries.

  Breaking: `zeno-hamburger` no longer has the `elastic` variant (its overshoot is kept for celebrations); `HamburgerVariant` is `'basic' | 'spin' | 'squeeze' | 'vortex'`.

  New tokens `--zeno-control-height-xs` to `-xl` (28, 32, 40, 44 and 48px). Buttons, inputs, selects, date pickers, chips, pagination and the minimum height of textareas read them, so a theme or a density setting changes every control by setting these five values. Rendered sizes are unchanged.
