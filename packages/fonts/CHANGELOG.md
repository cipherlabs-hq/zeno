# @usezeno/fonts

## 0.6.0

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- faece52: **Breaking: Zeno no longer ships components.** It is now design tokens, fonts, icons and a stylesheet. `@usezeno/core` (the 53 Lit custom elements), `@usezeno/react`, `@usezeno/vue`, `@usezeno/svelte` and `@usezeno/composables` are removed and end at 0.2.0; remove them from your `package.json`. Replace each `<zeno-*>` element with native HTML and a class from `@usezeno/styles`, or with a React Aria component and the same class: the documentation has a page per part. `@usezeno/icons` no longer has the `<zeno-icon>` custom element (`/element`, `/zeno-icon`, `/react-element`): use the React components in `@usezeno/icons/react`, the sprite or the SVG files. `@usezeno/styles` no longer exports the `$zeno-*` Sass variables: read the custom properties in `@usezeno/tokens/css`. The helpers that `@usezeno/core` exported (`setTheme`, `toast()`, focus trap, table and motion helpers) are gone with it. Token names, registers, themes, fonts and the icon drawings are unchanged. `docs/zeno-0.3-plan.md` in the repository has the reasons.

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- be3ea17: Brand themes, type registers and self-hosted fonts. `@usezeno/tokens/themes/addressed.css` with `data-brand="addressed"` maps the Addressed dusty rose (`#a65a65`), a warm ink, paper surfaces, a brick for danger, sage, ochre and slate status colours, ink-tinted shadows and square-ish radii onto the Zeno tokens, in light and dark; it passes every Zeno contrast pair. A brand may only override names Zeno defines (the build checks). `@usezeno/tokens/registers.css` adds `data-register="app"` (dense: sans only, tabular numerals, 32px controls and 28px compact on the `--zeno-control-height-*` scale, at least 44px on a coarse pointer) and `data-register="editorial"` (display serif headings, 65ch measure, the paper colour; the grain is the `zeno-paper-grain` element). New tokens: `font.family.serif`, `font.family.display`, `font.letterSpacing.display`/`body`/`caps`, `font.numeric`, `size.measure.prose`, `size.target.touch` and `color.background.paper`.

  New package `@usezeno/fonts`: self-hosted IBM Plex Sans (variable) and Plex Mono in `@usezeno/fonts/css`, with `ibm-plex-serif.css`, `newsreader.css` (Latin only, weight and optical size axes) and `newsreader-italic.css` as separate stylesheets. Only the woff2 files those stylesheets name ship, with the OFL licence of each family.
