---
'@usezeno/core': minor
'@usezeno/react': minor
'@usezeno/vue': minor
'@usezeno/svelte': minor
---

Five new elements, each with a React component in `@usezeno/react` and Vue and Svelte types:

- `zeno-toaster` with `toast()`: toasts that stack, open out on hover or focus, pause their timers, swipe away, and carry an action, an Undo button or a promise's loading, success and error states. Alt+T moves focus to them. With no toaster on the page, `toast()` adds one.
- `zeno-command-menu`: a ⌘K command menu with fuzzy search over labels and keywords, groups, descriptions, icons, shortcut hints and full keyboard control.
- `zeno-combobox`: a form field that filters its options as you type, on the command menu's search.
- `zeno-sheet`: a bottom sheet on narrow screens that can be dragged closed or between snap points, with a spring that keeps the release speed, and a side panel on wide screens. With `peek`, the wide-screen panel is not modal: no scrim, no focus trap, the page stays usable so a list can drive it, and Escape closes it.
- `zeno-animated-number`: digits that roll when the value changes, with `Intl.NumberFormat` formatting (built on number-flow).

`zeno-tooltip` tooltips now share one delay: the default is 400ms, and once one has shown the next shows at once, with no entrance. They grow from the side facing the element. `zeno-skeleton` has a `loaded` attribute that fades in the real content, every line of a paragraph shimmers, and the shimmer stops under reduced motion. `zeno-toast` is deprecated in favour of `zeno-toaster` and `toast()`, warns once in the console outside production builds, and will be removed in 1.0. `zeno-select`'s `searchable` mode now ranks with the same fuzzy search as the command menu and combobox, so matches at a word start come first. `@usezeno/core` exports `scoreText`, `scoreItem` and `searchItems`, the fuzzy search the command menu uses. `@usezeno/core` now depends on `motion` (loaded only when a sheet is released) and `number-flow`.
