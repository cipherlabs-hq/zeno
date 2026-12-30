# @usezeno/tokens

The Zeno design tokens. The JSON files in `src/tokens` are the only source.
`build.mjs` runs Style Dictionary over them, and the other `build-*.mjs`
scripts write the rest of `dist` from its output.

Documentation: [usezeno.dev/tokens](https://usezeno.dev/tokens)

Pre-release: token names can change in any 0.x minor release.

## What it builds

| Import                        | File                  | Contents                                                |
| ----------------------------- | --------------------- | ------------------------------------------------------- |
| `@usezeno/tokens/css`         | `dist/css/tokens.css` | Every token as a `--zeno-*` custom property             |
| `@usezeno/tokens`             | `dist/index.js`       | `tokens`, `light`, `dark` and `vars`, with types        |
| `@usezeno/tokens/tokens.json` | `dist/tokens.json`    | Resolved values with their types, for other build tools |
| `@usezeno/tokens/native/*`    | `dist/native/*`       | A Swift and a Kotlin file per theme, for native apps    |
| `@usezeno/tokens/native`      | `native/index.mjs`    | The functions that write those files, with types        |

`tokens.json` has no CSS in it. It is the starting point for outputs on other
platforms. The Swift and Kotlin files are built from it: see
[Native apps](#native-apps-swiftui-and-jetpack-compose).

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
// or '@usezeno/tokens/themes/cipherlabs.css', then data-brand="cipherlabs"
import '@usezeno/tokens/registers.css'; // data-register="app" or "editorial"
import '@usezeno/fonts/css'; // Jost and IBM Plex Mono, self-hosted
import '@usezeno/fonts/newsreader.css'; // a display serif, where a page needs one
```

- A brand theme (`src/tokens/themes/<brand>/base.json`, `light.json`,
  `dark.json`) overrides Zeno tokens and may add palette families, and
  colours of its own in the groups `build-themes.mjs` names (`color.pop`,
  `color.category`, `color.figure`, `color.support`, `color.group`). The
  build (`build-themes.mjs`) stops if it sets any other name Zeno does not
  define, and the contrast test runs every pair against the brand too.
  `dist/themes/<brand>.json` holds its resolved light and dark colours. A
  brand with no `dark.json` is light only: its stylesheet sets every colour
  to the light value, and the operating system's dark setting does not reach
  it.
- The Addressed theme is bordeaux and champagne: see
  [The Addressed theme](#the-addressed-theme). It has six pop colours: see
  [Addressed pop colours](#addressed-pop-colours).
- The Cipher Labs theme (`cipherlabs`) is light only: cream grounds, ink
  `#1c1a17`, royal purple `#45108a` for actions only, old gold for numbers
  (`color.figure.text`) and rules (`color.support.gold`), Futura PT then Jost.
- `data-register="app"` is the dense tool register, at Linear's density in
  the sans: a 13px body on a 19.5px line at -0.01em, 12px details on a
  16px line (`--zeno-font-size-detail`), weights 400, 510 and 590, tabular
  numerals, 28px controls (24px compact) on the `--zeno-control-height-*`
  scale, and row heights for nav (28px), table rows (36px) and headers (32px)
  in `--zeno-size-row-*`. On a coarse pointer controls are at least 44px
  (`--zeno-size-target-touch`) and text fields at least 16px. `data-register="editorial"`
  sets headings in the display slot (`--zeno-font-family-display`), keeps
  prose to 65ch and takes the paper colour (`--zeno-color-background-paper`).
  The register draws no texture of its own. The rules that style elements are in
  the `base` cascade layer, so your own classes and utility classes (Tailwind's
  `max-w-*`, `font-*`) always win; import the file as it is, unlayered.
- The font files are in a separate package, `@usezeno/fonts`, so this one
  stays small. The font family tokens stay here.

## The Addressed theme

Bordeaux and champagne, in light and dark. Zeno's own token names carry the
brand's values, and three groups are the brand's own.

| Role                      | Token                                                 | Light                           | Dark                            |
| ------------------------- | ----------------------------------------------------- | ------------------------------- | ------------------------------- |
| Action, links, focus ring | `color.accent.solid`, `link.default`, `focus.ring`    | `#6e1f2e`                       | `#e0a2ac`                       |
| Action, hovered           | `color.accent.solidHover`                             | `#5b1826`                       | `#ebbcc3`                       |
| Text on the action        | `color.accent.onSolid`                                | `#ffffff`                       | `#1e0d12`                       |
| Selected                  | `color.background.selected`, `accent.subtle`          | `#f4e6e3`                       | `#3a2228`                       |
| Page, sheet, panel        | `color.background.page`, `surface`, `subtle`          | `#f7f2ea`, `#ffffff`, `#fbf7f1` | `#140d10`, `#1c1317`, `#241a1e` |
| Ink                       | `color.text.primary`, `secondary`                     | `#221418`, `#6a5a5e`            | `#f4eae2`, `#d2c3bc`            |
| Rule                      | `color.border.subtle`, `default`                      | `#e8dfd3`                       | `#33262b`                       |
| Gold, for numbers         | `color.figure.text`                                   | `#8c6a2e`                       | `#e1c48a`                       |
| Supporting rose           | `color.support.rose.100`, `300`, `500`                | `#f3e3e5`, `#d7a9b1`, `#b5707e` | `#33202a`, `#a86f7b`, `#c98e99` |
| Area tints                | `color.group.<guests, send, site, day>.fill`, `.icon` | a tile and its icon             | the same                        |
| The ramp                  | `palette.bordeaux.50` to `.950`                       | 600 is `#6e1f2e`                | the same                        |

The rules:

- Wine is for pressing: buttons, links, the focus ring, the selected item.
- Gold is for numbers and small details, never an action. As text it needs a
  white sheet or a panel; on the ivory page it is 4.47:1, so there use it at
  18px and up.
- The area tints are for the app's four areas. They sort and never act.
- Rose is a supporting tint only: never a button, a link or body text.
- Pop colours sort and celebrate inside a view.

The third ink of the scheme, `#978789`, is 3.07:1 on the light page, so in
the light theme it is only `color.text.disabled`, and `text.tertiary` and
`text.placeholder` take the second ink.

The font family is one face: `futura-pt`, then `Jost`, then `system-ui`.
Zeno ships neither font: load Futura PT from your own Adobe Fonts kit and
self-host Jost. `font.family.serif` points at the same face.

`palette.rose` was removed with the dusty rose scheme. Read
`palette.bordeaux` for the brand ramp and `color.support.rose` for a rose
tint.

In Swift and Kotlin the brand's own groups are types beside `Colors`, as the
pop colours are: `Zeno.figure.text`, `Zeno.support.rose100` and
`Zeno.group.guestsFill` in Swift (with `figureLight`, `figureDark` and so
on), and `Zeno.FigureLight.text`, `Zeno.SupportLight.rose100` and
`Zeno.GroupLight.guestsFill` in Kotlin (with `FigureDark`, `SupportDark`,
`GroupDark`).

## Addressed pop colours

The Addressed theme adds six colours for sorting and celebrating: tags,
avatars, chart series, highlight cards and confetti. Four are a series, in
this order: `peacock`, `plum`, `wisteria`, `airmailBlue`. Two are held
outside it, for use with care: `marigold` and `fern`. Only the Addressed
theme has them; Zeno's own theme does not.

| Token                         | CSS                                   | Light             | Dark              |
| ----------------------------- | ------------------------------------- | ----------------- | ----------------- |
| `palette.<name>.50` to `.950` | `--zeno-palette-<name>-600`           | the ramp          | the same          |
| `color.pop.<name>.wash`       | `--zeno-color-pop-<name>-wash`        | step 50           | step 900          |
| `color.pop.<name>.subtle`     | `--zeno-color-pop-<name>-subtle`      | step 100          | step 900          |
| `color.pop.<name>.text`       | `--zeno-color-pop-<name>-text`        | step 700          | step 200          |
| `color.pop.<name>.solid`      | `--zeno-color-pop-<name>-solid`       | step 600          | step 400          |
| `color.pop.<name>.onSolid`    | `--zeno-color-pop-<name>-on-solid`    | white             | the page          |
| `color.pop.<name>.border`     | `--zeno-color-pop-<name>-border`      | step 600          | step 500          |
| `color.category.1` to `.4`    | `--zeno-color-category-1-subtle`, ... | as its pop colour | as its pop colour |

In CSS a two-word name is hyphenated: `--zeno-color-pop-airmail-blue-solid`.
In Swift and Kotlin they are in two types of their own, `Pop` and `Category`,
beside `Colors`:

|              | Swift                                | Kotlin                               |
| ------------ | ------------------------------------ | ------------------------------------ |
| A pop colour | `Zeno.pop.peacockSubtle`             | `Zeno.PopLight.peacockSubtle`        |
| One theme    | `Zeno.popLight`, `Zeno.popDark`      | `Zeno.PopLight`, `Zeno.PopDark`      |
| The series   | `Zeno.category.c1Subtle`             | `Zeno.CategoryLight.c1Subtle`        |
| One theme    | `Zeno.categoryLight`, `categoryDark` | `Zeno.CategoryLight`, `CategoryDark` |
| A ramp step  | `Zeno.Palette.airmailBlue600`        | `Zeno.Palette.airmailBlue600`        |

`Zeno.pop` and `Zeno.category` follow the appearance, as `Zeno.color` does. In
the series a name starts with `c` and the number: `c1Wash` to `c4Text`.

`color.category.1` to `.4` are the series: peacock, plum, wisteria, airmail
blue. Give the first group `1`, the second `2`, and so on, so a group keeps
its colour everywhere. With more than four groups, start again at 1.

`marigold` and `fern` have ramps and `color.pop` tokens and no place in the
series. Marigold never goes beside gold numbers (`color.figure.text`) or the
guests tint (`color.group.guests`). Fern never goes beside the site tint
(`color.group.site`) or `success`.

`wash` is the ground of a highlight card, lighter than `subtle` in the light
theme. A card is `wash` with a `border` edge, `text` for its figure and the
ordinary text colour for its sentence. `border` is the edge that reaches 3:1
on the wash and on the page.

The rules, which the tests hold where they can:

- The brand's action colour is for everything that can be pressed. No pop
  colour is ever a button, a link or a focus ring, so they have no hover or
  pressed tokens.
- Status stays with `success`, `warning`, `danger` and `info`.
- Pop colours sort and celebrate. Use the series in order.
- A little goes far: most of a view is paper, white, ink and the accent.
- Never colour alone: a tag has its label, a chart series has its name.

A brand's own tints for its areas or sections are separate from these.
Addressed has four, in `color.group`.

Version 0.4.0 also had `berry`, `coral` and `airmailRed`, and a series of
nine in another order. Those three colours and `color.category.5` to `.9`
were removed.

They are not in `tailwind.css`. That file maps Zeno's own tokens, which every
page has, and these exist only under `data-brand="addressed"`. With Tailwind,
read the variable: `bg-(--zeno-color-category-1-subtle)`.

## Native apps: SwiftUI and Jetpack Compose

The build writes the tokens as one Swift file and one Kotlin file per theme:
Zeno's own theme, and each brand theme in `src/tokens/themes`.

| File                                     | Theme                  |
| ---------------------------------------- | ---------------------- |
| `dist/native/zeno/ZenoTokens.swift`      | Zeno, for SwiftUI      |
| `dist/native/zeno/ZenoTokens.kt`         | Zeno, for Compose      |
| `dist/native/addressed/ZenoTokens.swift` | Addressed, for SwiftUI |
| `dist/native/addressed/ZenoTokens.kt`    | Addressed, for Compose |

Each file holds one type, `Zeno`, with the same values the stylesheet has:

- `Colors`: every `color.*` token, as `Zeno.light`, `Zeno.dark` and
  `Zeno.color` (follows the appearance) in Swift, and `Zeno.Light` and
  `Zeno.Dark` in Kotlin.
- A colour group only a brand has is a type of its own beside `Colors`, named
  after the group: the Addressed `color.pop` and `color.category` are `Pop`
  and `Category`, as `Zeno.popLight`, `Zeno.popDark` and `Zeno.pop` in Swift
  and `Zeno.PopLight` and `Zeno.PopDark` in Kotlin. `Colors` has the same
  names in every theme.
- `Palette`: the palette steps. A brand file has the brand's families, the
  Zeno file has Zeno's.
- `Spacing`, `Radius`, `FontSize` (with `FontSize.App` for the app register's
  sizes), `FontWeight` (`Weight` in Kotlin), `LineHeight`, `LetterSpacing`,
  `FontFamily`, `Size`, `ControlHeight`, `BorderWidth`, `FocusRing`, `Opacity`
  and `Motion` (durations, stagger and the named curves).

Lengths are points in Swift and `dp` or `sp` in Kotlin, at 16px to the rem.
The Swift file uses UIKit for colours that follow the appearance, so it is for
iOS. The Kotlin file needs Compose UI and Compose Animation.

Left out on purpose: shadows (use the platform's), z-index and breakpoints
(web layout), `motion.travel` and `motion.loop` (read the system's Reduce
Motion setting instead), `size.measure` (a `ch` length) and the older easing
aliases (`ease`, `easeIn`, `easeOut`, `easeInOut`, `standard`, `spring`,
`bounce`). From the app register only the type sizes are included.

### Copy the files, or generate your own

The built files use the Kotlin package `zeno.tokens`. If that suits you, copy
them from `node_modules/@usezeno/tokens/dist/native/<theme>/`.

An application that wants its own location, Kotlin package or type name runs
the command instead, and commits what it writes:

```sh
zeno-tokens-native --brand addressed \
  --swift ios/App/Design/ZenoTokens.swift \
  --kotlin android/app/src/main/kotlin/com/example/ui/theme/ZenoTokens.kt \
  --kotlin-package com.example.ui.theme
```

| Option                      | Meaning                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `--swift <file>`            | Where to write the Swift file                                |
| `--kotlin <file>`           | Where to write the Kotlin file. Give one of the two, or both |
| `--brand <name>`            | `zeno` (the default) or a brand theme, such as `addressed`   |
| `--kotlin-package <name>`   | The Kotlin package. Default `zeno.tokens`                    |
| `--type-name <name>`        | The Swift enum and the Kotlin object. Default `Zeno`         |
| `--swift-type-name <name>`  | The Swift enum only                                          |
| `--kotlin-type-name <name>` | The Kotlin object only                                       |
| `--extra-colors <file>`     | A JSON file of colours to add (below)                        |
| `--check`                   | Write nothing. Exit 1 when a file is stale or missing        |

Run it with `--check` in CI, after an upgrade of `@usezeno/tokens`, so the
committed files cannot fall behind the tokens. A usage error exits 2.

The same thing from JavaScript, with types:

```js
import {
  generateNativeTokens,
  writeNativeTokens,
} from '@usezeno/tokens/native';

const { swift, kotlin } = generateNativeTokens({ brand: 'addressed' });

const { stale } = writeNativeTokens({
  brand: 'addressed',
  swiftPath: 'ios/App/Design/ZenoTokens.swift',
  kotlinPath: 'android/app/src/main/kotlin/com/example/ui/theme/ZenoTokens.kt',
  kotlinPackage: 'com.example.ui.theme',
  typeName: 'Zeno',
  header: ['Generated by scripts/tokens.mjs. Do not edit.'],
  check: process.argv.includes('--check'),
});
```

`header` replaces the comment at the top of both files, or of each with
`{ swift, kotlin }`. `listNativeThemes()` returns the theme names.
`nativeTokenModel`, `renderSwift` and `renderKotlin` are the steps in between,
for a caller that loads the token files itself.

### Colours of your own

`extraColors` (`--extra-colors`) adds colours that are not Zeno tokens to
`Colors`, after Zeno's, so an application's own light and dark pairs travel in
the same type:

```json
{
  "monogram.sage-bg": { "light": "#e3ebdf", "dark": "#2a3528" },
  "monogram.sage-ink": { "light": "#3e5b3a", "dark": "#c9dcc4" }
}
```

Each name is dotted and kebab-case, and becomes one identifier:
`monogramSageBg`. Each value is `#rgb`, `#rrggbb` or `rgba(r, g, b, a)`, and
both `light` and `dark` are required. They are written in the order given. A
name that is already a Zeno colour stops the build.

`Colors` can hold 124 colours, Zeno's and yours together. A JVM method takes
at most 255 argument slots and a Compose `Color` is two, so a Kotlin data
class with more compiles and then cannot be loaded. The generator stops
before writing one. Zeno has 83, which leaves room for 41 of yours.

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
rely on a new combination. `brandPairs` in the same file holds the pairs a
brand promises for tokens of its own, such as the Addressed pop colours.

The check covers the token pairs it lists. It does not look at how a component
uses them, so a component that lowers the opacity of its text can still fail.
