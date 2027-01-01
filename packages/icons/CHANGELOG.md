# @usezeno/icons

## 0.9.0

No changes in this release.

## 0.8.0

### Minor Changes

- 31beafd: Nine dental icons: tooth, tooth-check, smile, aligner, aligner-case, toothbrush, dental-scan, teeth-crowded and teeth-spaced.

### Patch Changes

- 23da786: Each package's README links to its page on https://usezeno.dev.
- 8b33c4f: The documentation has its own address, https://usezeno.dev. Each package's home page link points there. The old address, zeno.thecipherlabs.com, redirects to it.

## 0.7.0

No changes in this release.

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

### Minor Changes

- 2861243: The postal icon set takes the `zeno-icon` name, and the Feather `zeno-icon` of `@usezeno/core` is deprecated. Nothing that worked in 0.1 stops working before 1.0.

  - `@usezeno/icons/element` now defines `<zeno-icon>` (class `ZenoIcon`, also at `@usezeno/icons/zeno-icon` without registering it, and as a React component in `@usezeno/icons/react-element`). It still defines `<zeno-postal-icon>` and exports `ZenoPostalIcon`, which are deprecated, warn once outside production builds, and go at 1.0. `size` also takes a plain number of pixels (`size="18"`).
  - Nine new icons drawn in the postal style for Zeno's own elements: `chevron-up`, `menu`, `sun`, `moon`, `file`, `file-text`, `image`, `video` and `music`. The set has 77 icons.
  - `@usezeno/core` depends on `@usezeno/icons`. Its `zeno-icon` keeps the whole 0.1 API and draws the postal icon for any name in the set, so every icon the Zeno elements draw (alert, input, select, date picker, toaster, pagination, theme toggle, file upload...) is now postal, at a 1.5px stroke. Feather names with a postal equivalent (`x`, `alert-triangle`, `alert-circle`, `external-link`, `more-horizontal`, `user`, `upload-cloud`, `help-circle`, `map-pin`, `mail`, `refresh-cw`, `film`) draw that icon. Other Feather names still draw the Feather shape. Names an app registers keep their own drawing. `size` also takes any CSS length.
  - Deprecated, with one console warning each outside production: the core `ZenoIcon` class and `@usezeno/core/icon`, Feather names, `src`, a slotted SVG, `variant`, `rotate`, `pulse`, and `ZenoIcon.registerIcon()`/`registerIcons()`/`getIcon()`/`clearIcons()`. The custom-elements manifest marks the element deprecated, and the React, Vue and Svelte bindings carry the `@deprecated` note.
  - Both packages define `zeno-icon` only if the tag is free, so loading both never throws. If `@usezeno/icons/element` loads first, the postal-only element keeps the tag and the deprecated 0.1 features do not work; load `@usezeno/core` first while you still use them.

  At 1.0 the core element, its Feather set and `zeno-postal-icon` are removed, and `zeno-icon` is the postal element from `@usezeno/icons`. The Icons page on the site has the name table for moving off Feather.

## 0.1.0

### Minor Changes

- a4b2fd6: New package: `@usezeno/icons`, the postal icon set. 68 icons drawn by hand on a 24px grid with a 1.5px round stroke, legible at 16px: mail and messages, guests, dates, status, actions and event details, plus `assist` and `first-class` in place of lucide's Sparkles. Ships as the `<zeno-postal-icon>` element, tree-shakeable React components (`EnvelopeIcon`, `<Icon name>`), a sprite, raw SVG files and a lucide-to-postal map for migrations.
