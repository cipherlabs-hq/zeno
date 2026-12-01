---
'@usezeno/tokens': minor
---

`--zeno-font-family-display` is now the sans by default, not the serif. The editorial register (`data-register="editorial"`) still sets it to the serif on its own element, so headings inside it are unchanged; outside any register, headings that read the display slot are now in the sans. The default no longer leaks the brand serif into a variable resolved at `:root`, such as a Tailwind theme variable, which never follows a register set lower on the page. To keep the serif everywhere, set `--zeno-font-family-display: var(--zeno-font-family-serif)` on `:root`.
