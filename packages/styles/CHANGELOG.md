# @usezeno/styles

## 0.9.0

### Minor Changes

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

### Minor Changes

- 70a5ff0: `zeno-select` and `zeno-select-trigger` draw the thin line chevron of `@usezeno/icons` in place of the small filled triangle. The contributing guide says when something belongs in Zeno and when it stays in an app.

### Patch Changes

- 0a45bd0: Windows contrast themes (forced colours): buttons keep an edge, and a pressed toggle button, a selected tab, menu item, option or table row is marked. A small checkbox, radio button or switch takes presses over at least 24 by 24 px. Nothing looks different outside a contrast theme.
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

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.0

### Minor Changes

- faece52: **Breaking: Zeno no longer ships components.** It is now design tokens, fonts, icons and a stylesheet. `@usezeno/core` (the 53 Lit custom elements), `@usezeno/react`, `@usezeno/vue`, `@usezeno/svelte` and `@usezeno/composables` are removed and end at 0.2.0; remove them from your `package.json`. Replace each `<zeno-*>` element with native HTML and a class from `@usezeno/styles`, or with a React Aria component and the same class: the documentation has a page per part. `@usezeno/icons` no longer has the `<zeno-icon>` custom element (`/element`, `/zeno-icon`, `/react-element`): use the React components in `@usezeno/icons/react`, the sprite or the SVG files. `@usezeno/styles` no longer exports the `$zeno-*` Sass variables: read the custom properties in `@usezeno/tokens/css`. The helpers that `@usezeno/core` exported (`setTheme`, `toast()`, focus trap, table and motion helpers) are gone with it. Token names, registers, themes, fonts and the icon drawings are unchanged. `docs/zeno-0.3-plan.md` in the repository has the reasons.
- 722721c: The Zeno stylesheet: `@usezeno/styles/css` gives native HTML the Zeno look by class, with no components and no JavaScript. `class="zeno-button"` on a `<button>` or `<a>`, `zeno-input`, `zeno-textarea`, `zeno-select`, `zeno-checkbox`, `zeno-radio`, `zeno-switch`, `zeno-field`, `zeno-badge`, `zeno-tag`, `zeno-card`, `zeno-table`, `zeno-alert`, and the layout helpers `zeno-stack`, `zeno-row` and `zeno-grid`. Data attributes choose the look (`data-variant`, `data-size`, `data-tone`); states are read from the element, as a native pseudo-class, an ARIA attribute or the data attribute React Aria sets, so the same class styles a React Aria component. Surfaces for React Aria's overlays and lists are included: `zeno-overlay`, `zeno-modal`, `zeno-sheet`, `zeno-dialog`, `zeno-popover`, `zeno-tooltip`, `zeno-menu`, `zeno-listbox`, `zeno-tabs`, `zeno-disclosure`, `zeno-toast`, `zeno-spinner` and `zeno-skeleton`. The button gains a neutral outline (`data-variant="outline" data-tone="neutral"`), a `link` variant and icon-only buttons at every size. Every rule is in the cascade layer `zeno`. Each part is also its own file (`@usezeno/styles/css/button.css`), and the Sass mixins the stylesheet is written with are at `@usezeno/styles/scss`.

## 0.2.0

No changes in this release.

## 0.1.0

### Minor Changes

- bdc6a93: First public pre-release of Zeno: 39 Lit elements in `@usezeno/core`, design tokens for light and dark themes in `@usezeno/tokens`, and bindings for React, Vue and Svelte. The API can still change in any 0.x minor release.
