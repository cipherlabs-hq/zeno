<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./apps/zeno-docs/static/img/zeno-mascot-sticker.svg">
    <img src="./apps/zeno-docs/static/img/zeno-lockup.svg" alt="" height="64">
  </picture>
</p>

# Zeno

Zeno is an open-source design system made of four things: design tokens,
fonts, icons and a stylesheet that gives native HTML the Zeno look. It has
no components and no behaviour code. A button is a `<button>` with a class;
what needs script, such as a dialog or a menu, comes from a library, and the
documentation shows each part with
[React Aria](https://react-aria.adobe.com/).

```js
import '@usezeno/tokens/css';
import '@usezeno/styles/css';
```

```html
<div class="zeno-field">
  <label class="zeno-label" for="email">Email</label>
  <input class="zeno-input" id="email" type="email" required />
</div>
<button class="zeno-button">Sign up</button>
```

The documentation is at
[zeno.thecipherlabs.com](https://zeno.thecipherlabs.com): every part of the
stylesheet with the HTML to write and a React Aria recipe, the tokens, the
icons and theming. Its source is in `apps/zeno-docs`, and `pnpm docs:dev`
serves it on your machine.

## Status

**Pre-release.** Zeno is at 0.x: until 1.0, a minor release can change class
names, attributes and token names. Do not depend on Zeno in production yet.
[Releases](https://zeno.thecipherlabs.com/releases) lists every version and
what changed.

**0.3 changes what Zeno is.** Versions 0.1 and 0.2 shipped custom elements
written with Lit, and packages for React, Vue and Svelte around them. 0.3
removes them in favour of the stylesheet.
[docs/zeno-0.3-plan.md](./docs/zeno-0.3-plan.md) says why, and what breaks.

**Accessibility.** The stylesheet is checked with automated tests only:
axe-core in the light and dark themes and screenshot comparisons, in
Chromium, Firefox and WebKit, and contrast checks on the token colours.
Nothing has been tested with a screen reader, and Zeno makes no claim of
conformance to WCAG or any other standard.
[The accessibility page](https://zeno.thecipherlabs.com/accessibility) has
the detail.

## Packages

| Package           | Contents                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `@usezeno/tokens` | Design tokens: CSS custom properties with light and dark themes, registers, a JS and JSON export        |
| `@usezeno/styles` | The stylesheet: compiled CSS for every part, one file per part, and the Sass helpers it is written with |
| `@usezeno/fonts`  | Self-hosted IBM Plex and Newsreader: `@font-face` stylesheets and the woff2 files they name             |
| `@usezeno/icons`  | The icon set: React components, a sprite and SVG files                                                  |
| `@usezeno/docs`   | Documentation site, built with Docusaurus (not published)                                               |

Leaving in 0.3, and still in this repository until the pull request that
removes them:

| Package                | Contents                                               |
| ---------------------- | ------------------------------------------------------ |
| `@usezeno/core`        | The 53 Lit elements (`zeno-button`, `zeno-input`, …)   |
| `@usezeno/react`       | React components that wrap the elements                |
| `@usezeno/vue`         | Vue helpers for the elements, and older Vue components |
| `@usezeno/svelte`      | Svelte registration and types for the elements         |
| `@usezeno/composables` | Vue composables for the older Vue components           |
| `@usezeno/storybook`   | Storybook for the elements (not published)             |

## Building

You need Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm --filter @usezeno/styles exec playwright install chromium firefox webkit   # once: the browsers the tests run in
pnpm build            # every package and example, in dependency order
pnpm test             # every package's and example's tests
pnpm typecheck
pnpm lint
pnpm generate         # after changing an element's properties or events
pnpm build-storybook
pnpm docs:build
```

## Contributing and releases

- [CONTRIBUTING.md](./CONTRIBUTING.md): how to set up, make a change and add
  a changeset.
- [SECURITY.md](./SECURITY.md): how to report a security issue in private.
- [docs/releasing.md](./docs/releasing.md): how a release is made, and the
  steps for the first one.
- [CHANGELOG.md](./CHANGELOG.md): what changed in each release.

Zeno is named after a dog, a small black Yorkie poodle mix.

## License

[MIT](./LICENSE). Copyright Cipher Labs.
