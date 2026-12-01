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
- `zeno-sheet`: a bottom sheet on narrow screens that can be dragged closed or between snap points, with a spring that keeps the release speed, and a side panel on wide screens.
- `zeno-animated-number`: digits that roll when the value changes, with `Intl.NumberFormat` formatting (built on number-flow).

`zeno-tooltip` tooltips now share one delay: the default is 400ms, and once one has shown the next shows at once, with no entrance. They grow from the side facing the element. `zeno-skeleton` has a `loaded` attribute that fades in the real content, every line of a paragraph shimmers, and the shimmer stops under reduced motion. `zeno-toast` uses the motion tokens. `@usezeno/core` exports `scoreText`, `scoreItem` and `searchItems`, the fuzzy search the command menu uses. `@usezeno/core` now depends on `motion` (loaded only when a sheet is released) and `number-flow`.
