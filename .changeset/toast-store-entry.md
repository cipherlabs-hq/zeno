---
'@usezeno/core': minor
---

New entry point `@usezeno/core/toast-store`: `toast()`, `toastStore` and the toast types, with no Lit and no element. A module that only calls `toast()` no longer loads the toaster, Lit and the icon element through `@usezeno/core/toaster`. Register `<zeno-toaster>` once, where it is mounted; it reads the same list. `@usezeno/core/toaster` still exports `toast` as before.
