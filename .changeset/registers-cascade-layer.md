---
'@usezeno/tokens': minor
---

`registers.css` puts every rule that styles an element in the `base` cascade layer: the register's own font, size and paper colour, the heading rules and the editorial 65ch measure on `p`, `li`, `blockquote` and `figcaption`. Imported unlayered, as the README shows, those rules used to beat every utility class, so `max-w-none` or `font-sans` could not undo them. Now any unlayered rule and any utility wins; with Tailwind v4 the rules join its `base` layer, before `components` and `utilities`. The `--zeno-*` variables a register sets stay unlayered, so a register on `<html>` still overrides the token defaults. If you imported the file with `layer(base)` as a workaround, you can drop it.
