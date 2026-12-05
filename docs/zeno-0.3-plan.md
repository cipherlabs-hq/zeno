# Zeno 0.3: tokens, fonts, icons and a stylesheet

Zeno 0.3.0 stops shipping components. It becomes four things: design tokens,
fonts, icons and a stylesheet that gives native HTML the Zeno look. This page
is the plan: what 0.3.0 contains, the class contract, the order of the pull
requests, and what breaks for anyone on 0.2.0.

## Why

The 0.2.0 elements keep their markup in a shadow root. In an application that
turned out to cost more than it gave:

- classes an application puts on an element do not reach the control inside
  it;
- a link rendered inside an element cannot be a router's link, and a submit
  button inside one is not the form's default button;
- test tools that find a control by its role do not look inside a shadow
  root, and a pre-rendered page shows nothing until the script runs;
- the hard parts (dialogs, menus, selects, date pickers) need a depth of
  keyboard and screen-reader work that a small project cannot keep up with.
  The site lists 295 known gaps across the 53 elements.

A stylesheet on native HTML has none of the first three problems, and for
the fourth there are libraries whose whole job it is. The applications Zeno
is built for are React applications, so the recipes in the documentation use
[React Aria](https://react-aria.adobe.com/) for behaviour and Zeno's classes
for the look. The stylesheet itself is plain CSS and works on any HTML.

## What 0.3.0 contains

| Package           | In 0.3.0                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@usezeno/tokens` | As in 0.2.0: `--zeno-*` custom properties, registers, themes, the JS and JSON exports and the Tailwind v4 mapping. New: generated token files for SwiftUI and Jetpack Compose.                                           |
| `@usezeno/fonts`  | Unchanged.                                                                                                                                                                                                               |
| `@usezeno/icons`  | The SVG files, the sprite, the markup export and the React icon components. The `<zeno-icon>` custom element and its React wrapper are removed.                                                                          |
| `@usezeno/styles` | New contents: the stylesheet. Compiled CSS (`@usezeno/styles/css`, and one file per part), and the Sass helpers it is written with (`@usezeno/styles/scss`). The Sass variables it held for the Vue components are gone. |

Removed, with a deprecation note on npm that points here:

| Package                | Why                                                       |
| ---------------------- | --------------------------------------------------------- |
| `@usezeno/core`        | The 53 Lit elements.                                      |
| `@usezeno/react`       | Wrappers around those elements.                           |
| `@usezeno/vue`         | Helpers for those elements, and the older Vue components. |
| `@usezeno/svelte`      | Registration and types for those elements.                |
| `@usezeno/composables` | Vue composables that only the older Vue components used.  |

Their 0.2.0 versions stay on npm and keep working. They get no further
releases.

Zeno then has no runtime dependency on Lit, and no JavaScript at all outside
the token exports and the React icon components.

## The stylesheet

It is authored in SCSS and published as compiled CSS. Tokens stay live CSS
custom properties, because a theme changes them while the page is open; no
token becomes a Sass variable. Sass is used for what it is good at: one
mixin per repeated pattern (a control's box, a focus ring, a state that has
both a native and a React Aria spelling).

```js
import '@usezeno/tokens/css';
import '@usezeno/styles/css'; // every part
// or one part at a time:
import '@usezeno/styles/css/button.css';
```

### The class contract

1. **One class names the part.** `class="zeno-button"` on a `<button>` or an
   `<a>`, `class="zeno-input"` on an `<input>`. A piece inside a part has its
   own class: `zeno-field`, `zeno-label`, `zeno-card-header`.
2. **Data attributes choose the look.** `data-variant`, `data-size` and
   `data-tone`, and bare attributes for switches such as `data-icon-only`
   and `data-full-width`. Leave one out and the part takes its default.
3. **States are never classes.** A state is read from what the element
   already says about itself, in three spellings that mean the same thing:

   | State          | Native HTML      | ARIA                                            | React Aria                       |
   | -------------- | ---------------- | ----------------------------------------------- | -------------------------------- |
   | Hover          | `:hover`         |                                                 | `[data-hovered]`                 |
   | Pressed        | `:active`        |                                                 | `[data-pressed]`                 |
   | Keyboard focus | `:focus-visible` |                                                 | `[data-focus-visible]`           |
   | Disabled       | `:disabled`      | `aria-disabled="true"`                          | `[data-disabled]`                |
   | Invalid        | `:user-invalid`  | `aria-invalid="true"`                           | `[data-invalid]`                 |
   | Selected, on   | `:checked`       | `aria-selected`, `aria-pressed`, `aria-current` | `[data-selected]`                |
   | Open           | `[open]`         | `aria-expanded="true"`                          | `[data-expanded]`, `[data-open]` |
   | Busy           |                  | `aria-busy="true"`                              | `[data-pending]`                 |

   So a native `<button disabled>` and a React Aria `<Button isDisabled>`
   with the same class look the same, with nothing to keep in step.

4. **Sizes can be overridden with custom properties** on the part or any
   ancestor, for example `--zeno-button-height`.
5. **Everything is in the cascade layer `zeno`.** A rule an application
   writes outside a layer wins over Zeno's without a specificity contest. An
   application that uses layers of its own places `zeno` in its layer order.

```html
<button class="zeno-button" data-variant="outline" data-tone="neutral">
  Cancel
</button>
<a class="zeno-button" data-variant="link" href="/pricing">Pricing</a>
<button class="zeno-button" data-icon-only data-size="sm" aria-label="Close">
  <svg aria-hidden="true">…</svg>
</button>
```

```jsx
import { Button } from 'react-aria-components';

<Button className="zeno-button" data-variant="primary" type="submit">
  Save
</Button>;
```

### Parts

Styled on native HTML:

- **Actions:** button (variants `primary`, `secondary`, `outline`, `ghost`,
  `link`, `destructive`; `data-tone="neutral"` for a grey outline; sizes
  `xs` to `xl`; icon-only at every size) and link.
- **Forms:** input, textarea, native select, native date and time fields,
  checkbox, radio, switch, label, help and error text, and the field
  wrapper that lays them out.
- **Display:** badge, tag, card, table, alert.
- **Layout helpers:** stack, row (a cluster that wraps) and grid.

Styled for the markup React Aria renders, by class and by the state
attributes it sets: tabs, disclosure, dialog and its overlay, popover, menu,
select, combobox, list box, tooltip and toast. Zeno supplies the look. The
behaviour, focus handling and announcements are React Aria's.

Not carried over from 0.2.0: data table, date picker, file upload, slider,
command menu, sheet, drawer, stepper, pagination, nav rail, breadcrumb,
avatar, skeleton, spinner, progress bar, code snippet, animated number,
theme toggle and the postal elements (postcard, postmark, stamp frame,
cancel lines, paper grain). Some will return as styles when an application
needs them.

## Accessibility: what is checked

The stylesheet is tested on native HTML with
[axe-core](https://github.com/dequelabs/axe-core) in the light and the dark
theme, and with screenshot comparisons, in Chromium, Firefox and WebKit. The
token colour pairs are checked for contrast when the tokens are built.

That is all that is checked. Nothing has been tested with a screen reader,
and there has been no manual audit. Zeno makes no claim of conformance to
WCAG or any other standard.

## Order of the pull requests

Additions first, so that nothing breaks until the last step.

1. **This plan.**
2. **The stylesheet** in `@usezeno/styles`, with its tests. The old Sass
   variables stay beside it for now.
3. **Native tokens:** the SwiftUI and Compose generator in `@usezeno/tokens`.
4. **Documentation:** a page per part with the HTML to write and a React
   Aria recipe; the README, the site's home page and the package
   descriptions rewritten to say what Zeno now is.
5. **Removal:** the five packages above, the custom element in
   `@usezeno/icons`, the old Sass variables, the Storybook and the Vue,
   Svelte and custom-element examples. This is the pull request that makes
   the release 0.3.0.

## What breaks for anyone on 0.2.0

Under [the versioning policy](https://zeno.thecipherlabs.com/versioning) a
minor release before 1.0 can remove things, and this one removes a lot.

- **Every `<zeno-*>` element is gone,** with its attributes, events, slots
  and parts. Replace each with native HTML and a Zeno class, or with a React
  Aria component and a Zeno class. The documentation has a page per part.
- **`@usezeno/core`, `react`, `vue`, `svelte` and `composables` end at
  0.2.0.** Remove them from `package.json` when you move to 0.3.0; the other
  packages no longer depend on them.
- **`@usezeno/core/toast-store` and the utilities exported from
  `@usezeno/core`** (theme, focus trap, table and motion helpers) are gone
  with the package.
- **`<zeno-icon>` is gone** from `@usezeno/icons`: the `element`,
  `zeno-icon` and `react-element` entry points. Use the React components
  from `@usezeno/icons/react`, the sprite or the SVG files.
- **`@usezeno/styles` no longer exports Sass variables** (`$zeno-*`). Use
  the custom properties from `@usezeno/tokens/css`.
- **The per-element custom properties are renamed.** `--button-height`
  becomes `--zeno-button-height`, and so on.
- **Vue, Svelte and plain-HTML applications** keep the tokens, fonts, icons
  and the stylesheet, which are plain CSS and SVG. The behaviours the
  elements had are not replaced for them.

Not changed: every `--zeno-*` token name, the registers, the themes, the
fonts and the icon drawings.

## After 0.3.0

Zeno stays at 0.x while the applications built on it move over. 1.0 follows
when two of them run on it in production.
