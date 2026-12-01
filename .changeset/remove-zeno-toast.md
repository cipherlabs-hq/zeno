---
'@usezeno/core': minor
'@usezeno/react': minor
'@usezeno/vue': minor
'@usezeno/svelte': minor
---

Breaking: `zeno-toast`, deprecated in 0.1.0, is removed. So are its entry point `@usezeno/core/toast`, the `ZenoToast` class export, the React `ZenoToast` component (`@usezeno/react` and `@usezeno/react/toast`) and its Vue and Svelte template types. Use one `<zeno-toaster>` on the page and call `toast()` from `@usezeno/core/toaster`: `toast('Saved')`, `toast.success(title, { description })`, `toast.error(...)`, with `duration`, an `action` or `undo`. A page that still has `<zeno-toast>` markup shows nothing for it, because the tag is no longer defined. The Vue `ZToast` single-file component is a separate implementation and is not affected.
