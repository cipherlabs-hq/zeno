---
'@usezeno/tokens': minor
---

New `@usezeno/tokens/tailwind.css`: the official Zeno-to-Tailwind CSS v4 mapping. Import it after Tailwind and the tokens, and Tailwind's theme variables point at Zeno's: fonts, the shadcn/ui-style colour names (`background`, `card`, `primary`, `muted`, `destructive`, `border`, `input`, `ring`...), `success`, `warning`, `danger` and `info` with `-foreground`, `-subtle`, `-text` and `-border`, radii, shadows and easing. Colours are in `@theme`, not `@theme inline`, so an app can still set `--color-primary` at runtime; `--font-display` is in `@theme inline` so it follows the register. The site has a Tailwind page with the full table.
