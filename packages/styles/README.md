# @usezeno/styles

The Zeno stylesheet: the look of buttons, form controls, cards, tables,
menus and the rest, for native HTML. It is plain CSS that reads the
`--zeno-*` custom properties from `@usezeno/tokens`, so it follows the theme,
the register and any brand a page sets.

There are no components here and no JavaScript. Behaviour is the browser's,
or a library's: the documentation shows each part with
[React Aria](https://react-aria.adobe.com/).

```js
import '@usezeno/tokens/css';
import '@usezeno/styles/css'; // every part, about 9 kB after gzip
```

```html
<button class="zeno-button">Save</button>
<button class="zeno-button" data-variant="outline" data-tone="neutral">
  Cancel
</button>

<div class="zeno-field">
  <label class="zeno-label" for="email">Email</label>
  <input class="zeno-input" id="email" type="email" />
</div>
```

One part at a time:

```js
import '@usezeno/styles/css/button.css';
import '@usezeno/styles/css/input.css';
```

## The contract

1. **One class names the part:** `zeno-button`, `zeno-input`, `zeno-card`.
2. **Data attributes choose the look:** `data-variant`, `data-size`,
   `data-tone`, and bare switches such as `data-icon-only`.
3. **States are never classes.** Each is read from the element, in three
   spellings: the native pseudo-class (`:hover`, `:disabled`, `:checked`),
   the ARIA attribute (`aria-disabled`, `aria-invalid`, `aria-pressed`,
   `aria-busy`), and the data attribute React Aria sets (`data-hovered`,
   `data-pressed`, `data-focus-visible`, `data-disabled`, `data-invalid`,
   `data-selected`, `data-pending`, `data-entering`, `data-exiting`).
4. **Custom properties resize a part,** from the part or any ancestor:
   `--zeno-button-height`, `--zeno-input-height`, `--zeno-card-padding`.
5. **Every rule is in the cascade layer `zeno`.** A rule you write outside a
   layer wins over Zeno's, whatever the selectors are. If your page has
   layers of its own, name `zeno` in your layer order, after any reset:
   `@layer reset, zeno, app;`

## Parts

| File             | Classes                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `button.css`     | `zeno-button`                                                                                                                                                                  |
| `link.css`       | `zeno-link`                                                                                                                                                                    |
| `input.css`      | `zeno-input` (text, number, search, date, time, file), `zeno-input-group`                                                                                                      |
| `textarea.css`   | `zeno-textarea`                                                                                                                                                                |
| `select.css`     | `zeno-select` (native), `zeno-select-trigger`, `zeno-select-value`                                                                                                             |
| `choice.css`     | `zeno-checkbox`, `zeno-radio`, `zeno-switch`, `zeno-choice`                                                                                                                    |
| `field.css`      | `zeno-field`, `zeno-label`, `zeno-field-hint`, `zeno-field-error`, `zeno-fieldset`, `zeno-legend`                                                                              |
| `badge.css`      | `zeno-badge`, `zeno-tag`                                                                                                                                                       |
| `card.css`       | `zeno-card`, `zeno-card-header`, `zeno-card-title`, `zeno-card-description`, `zeno-card-body`, `zeno-card-footer`                                                              |
| `table.css`      | `zeno-table`, `zeno-table-scroll`                                                                                                                                              |
| `alert.css`      | `zeno-alert`, `zeno-alert-title`, `zeno-alert-actions`                                                                                                                         |
| `tabs.css`       | `zeno-tabs`, `zeno-tab-list`, `zeno-tab`, `zeno-tab-panel`                                                                                                                     |
| `disclosure.css` | `zeno-disclosure`, `zeno-disclosure-trigger`, `zeno-disclosure-panel`, `zeno-disclosure-group`                                                                                 |
| `overlay.css`    | `zeno-overlay`, `zeno-modal`, `zeno-sheet`, `zeno-dialog`, `zeno-dialog-header`, `zeno-dialog-title`, `zeno-dialog-body`, `zeno-dialog-footer`, `zeno-popover`, `zeno-tooltip` |
| `listbox.css`    | `zeno-menu`, `zeno-menu-item`, `zeno-listbox`, `zeno-option`, `zeno-list-section`, `zeno-list-header`, `zeno-separator`                                                        |
| `toast.css`      | `zeno-toast-region`, `zeno-toast`, `zeno-toast-content`, `zeno-toast-title`, `zeno-toast-description`                                                                          |
| `loading.css`    | `zeno-spinner`, `zeno-skeleton`                                                                                                                                                |
| `layout.css`     | `zeno-stack`, `zeno-row`, `zeno-grid`, `zeno-divider`, `zeno-visually-hidden`                                                                                                  |

Each source file in `src/parts/` starts with a comment that lists the part's
attributes and the React Aria component it is meant for.

## With React Aria

A React Aria component takes the class, and the stylesheet reads the state
attributes the component sets:

```jsx
import { Button, Checkbox } from 'react-aria-components';

<Button className="zeno-button" data-variant="primary" isPending={saving}>
  Save
</Button>

<Checkbox className="zeno-choice">
  <span className="zeno-checkbox" />
  Send me a reminder
</Checkbox>
```

For the overlays, Zeno styles the surface and React Aria does the rest:
`zeno-overlay` on `ModalOverlay`, `zeno-modal` or `zeno-sheet` on `Modal`,
`zeno-dialog` on `Dialog`, `zeno-popover` on `Popover`, `zeno-menu` and
`zeno-menu-item` on `Menu` and `MenuItem`, `zeno-listbox` and `zeno-option`
on `ListBox` and `ListBoxItem`, `zeno-tooltip` on `Tooltip`.

## The Sass helpers

The stylesheet is written in SCSS, and the mixins it uses are published for
writing your own parts the same way. No token becomes a Sass variable: the
helpers only write selectors and `var(--zeno-*)` values.

```scss
@use 'pkg:@usezeno/styles/scss' as zeno;

.guest-row {
  @include zeno.hover {
    background-color: var(--zeno-color-background-hover);
  }
  @include zeno.focus-visible {
    @include zeno.focus-ring;
  }
}
```

`pkg:` URLs need Sass 1.71 or newer with the Node package importer (Vite
turns it on). Without it, use the path:
`@use '@usezeno/styles/src/helpers' as zeno;`

The helpers: `layer`; the states `hover`, `pressed`, `focus-visible`,
`focus`, `disabled`, `invalid`, `selected`, `open`, `busy`, `entering` and
`exiting`; and `transition`, `hover-in`, `focus-ring`, `field-box`,
`touch-target`, `visually-hidden` and `spinner`.

## What is tested

`pnpm test` draws every part on native HTML in headless Chromium, Firefox
and WebKit, and for each:

- runs [axe-core](https://github.com/dequelabs/axe-core) in the light and
  the dark theme;
- compares a screenshot in each theme with a reference (on Linux, where CI
  runs);
- checks that the native, ARIA and React Aria spellings of a state look the
  same, and that React Aria's own components take the look by class.

That is all that is checked. Nothing has been tested with a screen reader,
and Zeno makes no claim of conformance to WCAG or any other standard.

## Older Sass variables

`scss/_tokens.scss` still holds the Sass variables the Vue components in
`@usezeno/vue` were written against. It goes away with them in 0.3.0. New
code reads the custom properties in `@usezeno/tokens/css`.

Pre-release: class names and attributes can change in any 0.x minor release.
