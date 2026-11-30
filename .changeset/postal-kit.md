---
'@usezeno/core': minor
'@usezeno/react': minor
'@usezeno/vue': minor
'@usezeno/svelte': minor
---

A postal kit of five new elements: `zeno-postmark` (a circular postmark with text on its arcs and optional cancel lines, decoration unless given a `label`), `zeno-stamp-frame` (a perforated stamp frame that keeps its aspect ratio, with an optional footer strip), `zeno-cancel-lines` (wavy lines for a divider), `zeno-paper-grain` (a faint grain over its parent) and `zeno-postcard` (a card laid out like a postcard, with a stamp corner, a postmark and ruled address lines). They draw in the neutral theme and read `--postal-ink`, `--postal-paper` and `--postal-accent`, so a theme can recolour them. `@usezeno/core` also exports `perforatedPath`, `wavePath` and `holesFor`, the shapes they are drawn with.
