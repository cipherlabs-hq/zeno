# @usezeno/styles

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
