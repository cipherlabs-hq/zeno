# @usezeno/fonts

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- be3ea17: Brand themes, type registers and self-hosted fonts. `@usezeno/tokens/themes/addressed.css` with `data-brand="addressed"` maps the Addressed dusty rose (`#a65a65`), a warm ink, paper surfaces, a brick for danger, sage, ochre and slate status colours, ink-tinted shadows and square-ish radii onto the Zeno tokens, in light and dark; it passes every Zeno contrast pair. A brand may only override names Zeno defines (the build checks). `@usezeno/tokens/registers.css` adds `data-register="app"` (dense: sans only, tabular numerals, 32px controls and 28px compact on the `--zeno-control-height-*` scale, at least 44px on a coarse pointer) and `data-register="editorial"` (display serif headings, 65ch measure, the paper colour; the grain is the `zeno-paper-grain` element). New tokens: `font.family.serif`, `font.family.display`, `font.letterSpacing.display`/`body`/`caps`, `font.numeric`, `size.measure.prose`, `size.target.touch` and `color.background.paper`.

  New package `@usezeno/fonts`: self-hosted IBM Plex Sans (variable) and Plex Mono in `@usezeno/fonts/css`, with `ibm-plex-serif.css`, `newsreader.css` (Latin only, weight and optical size axes) and `newsreader-italic.css` as separate stylesheets. Only the woff2 files those stylesheets name ship, with the OFL licence of each family.
