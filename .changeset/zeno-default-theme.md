---
'@usezeno/tokens': minor
'@usezeno/fonts': minor
'@usezeno/styles': minor
---

**Breaking: Zeno's default theme changed.** It was blue on cool greys in IBM Plex Sans. It is now Zeno's own: charcoal and silver neutrals with a deep tan accent, set in Jost, with 6px controls. Every token keeps its name; the default values change.

- **Colour.** Two new palette families, `palette.charcoal` and `palette.tan`, and the light and dark themes now read them. Light: page `#f6f6f4`, surface `#ffffff`, panel (`background.subtle`) `#ecebe8`, text `#1c1d1f` and `#53565a`, accent, links and focus ring `#7b5230` (hover `#643f22`) with white on it, selected `#f1e8de`. Dark: page `#121314`, surface `#1a1b1d`, panel `#232427`, text `#eeeeec` and `#b9bbbe`, accent `#d6ab7f` (hover `#e4c19c`) with `#1c1410` on it, selected `#2e2620`. Every pair Zeno promises still meets WCAG 2.2 AA. `palette.gray` and `palette.blue` are still there, but nothing in the default theme reads them any more. Success, warning, danger and info keep their green, amber, red and cyan.
- **Type.** `font.family.sans` is Jost, then the system stack. `font.family.serif` now points at the sans, so the default theme has one face and the editorial register's headings are Jost too. The mono face is still IBM Plex Mono. In `@usezeno/fonts`, `@usezeno/fonts/css` now loads Jost (variable, 100 to 900, roman and italic) and Plex Mono. IBM Plex Sans moved to its own stylesheet, `@usezeno/fonts/ibm-plex-sans.css`. Jost's SIL Open Font License ships in `dist/ofl/jost.txt`.
- **Shape.** Tags (`zeno-tag`), tabs, menu and listbox options, and disclosure triggers now use `radius.md`, 6px, like buttons and fields already did. They were 4px. Cards and dialogs keep their larger radii, and a theme can still override any step.
- **A new brand theme, `cipherlabs`.** `@usezeno/tokens/themes/cipherlabs.css` with `data-brand="cipherlabs"`: cream grounds, ink `#1c1a17`, royal purple `#45108a` for actions only, old gold for numbers (`color.figure.text`) and for rules and line art (`color.support.gold`), Futura PT then Jost. It is light only, so the operating system's dark setting does not reach it. A brand theme with no `dark.json` now builds as light only.
- **The Addressed theme does not change.** Its CSS and its resolved colours are the same as in 0.6.0. Its native files differ in one place: `font.family.display` was IBM Plex Sans there and is now Jost, because it falls back to Zeno's sans.

**To keep the old look:** pin `@usezeno/tokens`, `@usezeno/styles` and `@usezeno/fonts` to `0.6.0`. Or upgrade and override the tokens you care about in your own stylesheet: point `--zeno-color-*` back at `--zeno-palette-gray-*` and `--zeno-palette-blue-*`, set `--zeno-font-family-sans` to `'IBM Plex Sans', system-ui, sans-serif` and import `@usezeno/fonts/ibm-plex-sans.css`. If your app imports `@usezeno/fonts/css` and names IBM Plex Sans itself, add the `ibm-plex-sans.css` import, because `css` no longer loads it.
