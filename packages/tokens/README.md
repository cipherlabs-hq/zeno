# @usezeno/tokens

The Zeno design tokens. The JSON files in `src/tokens` are the only source.
`build.mjs` runs Style Dictionary over them and writes everything in `dist`.

Pre-release: token names can change in any 0.x minor release.

## What it builds

| Import                        | File                  | Contents                                                |
| ----------------------------- | --------------------- | ------------------------------------------------------- |
| `@usezeno/tokens/css`         | `dist/css/tokens.css` | Every token as a `--zeno-*` custom property             |
| `@usezeno/tokens`             | `dist/index.js`       | `tokens`, `light`, `dark` and `vars`, with types        |
| `@usezeno/tokens/tokens.json` | `dist/tokens.json`    | Resolved values with their types, for other build tools |

`tokens.json` has no CSS in it. It is the starting point for outputs on other
platforms, such as Swift or Kotlin. Zeno does not build those yet.

## Using the stylesheet

Load the stylesheet once per page. The Zeno elements read these custom
properties and carry no fallback values, so they need it.

```js
import '@usezeno/tokens/css';
```

Light is the default theme. The stylesheet switches to dark when the operating
system asks for dark. The `data-theme` attribute overrides that:

| Markup                      | Result                                          |
| --------------------------- | ----------------------------------------------- |
| no attribute                | Follows the operating system                    |
| `<html data-theme="light">` | Light, whatever the operating system says       |
| `<html data-theme="dark">`  | Dark, whatever the operating system says        |
| `data-theme` on any element | That theme for the element and everything in it |

## Brand themes, registers and fonts

```js
import '@usezeno/tokens/css';
import '@usezeno/tokens/themes/addressed.css'; // then data-brand="addressed"
import '@usezeno/tokens/registers.css'; // data-register="app" or "editorial"
import '@usezeno/fonts/css'; // IBM Plex Sans and Mono, self-hosted
import '@usezeno/fonts/newsreader.css'; // the Addressed display serif
```

- A brand theme (`src/tokens/themes/<brand>/base.json`, `light.json`,
  `dark.json`) overrides Zeno tokens and may add palette families. The build
  (`build-themes.mjs`) stops if it sets any other name Zeno does not define,
  and the contrast test runs every pair against the brand too.
  `dist/themes/<brand>.json` holds its resolved light and dark colours.
- `data-register="app"` is the dense tool register, at Linear's density in
  IBM Plex Sans: a 13px body on a 19.5px line at -0.01em, 12px details on a
  16px line (`--zeno-font-size-detail`), weights 400, 510 and 590, tabular
  numerals, 28px controls (24px compact) on the `--zeno-control-height-*`
  scale, and row heights for nav (28px), table rows (36px) and headers (32px)
  in `--zeno-size-row-*`. On a coarse pointer controls are at least 44px
  (`--zeno-size-target-touch`) and text fields at least 16px. `data-register="editorial"`
  sets headings in the display slot (`--zeno-font-family-display`), keeps
  prose to 65ch and takes the paper colour (`--zeno-color-background-paper`).
  The grain is the `zeno-paper-grain` element, placed at the page root; the
  register draws no texture of its own. The rules that style elements are in
  the `base` cascade layer, so your own classes and utility classes (Tailwind's
  `max-w-*`, `font-*`) always win; import the file as it is, unlayered.
- The font files are in a separate package, `@usezeno/fonts`, so this one
  stays small. The font family tokens stay here.

## Motion

One duration scale (`--zeno-motion-duration-instant` 0ms, `xs` 100, `sm` 160,
`md` 240, `lg` 320, `xl` 480, `2xl` 700) and named curves:
`--zeno-motion-easing-out` for hover, press and colour, `out-strong` for
entrances, `in` for exits, `in-out` for things moving on screen, `sheet` for
sheets and drawers, and `celebrate`, the only one that overshoots. The more
often something moves, the shorter its step.

Reduced motion follows the operating system, and `data-motion` overrides it the
same way `data-theme` does:

| Markup                        | Result                                      |
| ----------------------------- | ------------------------------------------- |
| no attribute                  | Follows `prefers-reduced-motion`            |
| `<html data-motion="reduce">` | Reduced, whatever the operating system says |
| `<html data-motion="full">`   | Full motion, whatever it says               |

Under reduced motion every duration longer than 120ms becomes 120ms, stagger
becomes 0, `--zeno-motion-travel` becomes 0 and `--zeno-motion-loop` becomes
`paused`. An element that writes its movement as
`translateY(calc(8px * var(--zeno-motion-travel)))` and its loops with
`animation-play-state: var(--zeno-motion-loop)` turns into a short crossfade
with nothing else to do. State changes (colour, focus, checkmarks) still show.

## Source layout

- `src/tokens/base` holds tokens that are the same in every theme: the colour
  palette, spacing, radius, type, motion, sizes, breakpoints, z-index, opacity
  and border widths.
- `src/tokens/themes/<brand>` holds brand themes, built by `build-themes.mjs`.
- `src/tokens/theme/light.json` and `dark.json` hold the tokens that change
  with the theme: `color.*` and `shadow.*`. Both files must define the same
  names. The build stops if they differ.

Components use the theme tokens, such as `color.text.primary` or
`color.accent.solid`. The palette steps, such as `palette.gray.700`, exist so
that the theme tokens have something to point at.

Each of the six colour families (`accent`, `neutral`, `success`, `warning`,
`danger`, `info`) has the same eight tokens: `solid`, `solidHover`,
`solidActive`, `onSolid`, `subtle`, `subtleHover`, `border` and `text`.

## Contrast check

`pnpm test` checks the colour pairs in `test/contrast-pairs.mjs` against
WCAG 2.2 AA in both themes: 4.5:1 for text, and 3:1 for control boundaries,
focus rings and filled shapes. A change that takes a listed pair below its
minimum fails the test. Add a pair to that file when a component starts to
rely on a new combination.

The check covers the token pairs it lists. It does not look at how a component
uses them, so a component that lowers the opacity of its text can still fail.
