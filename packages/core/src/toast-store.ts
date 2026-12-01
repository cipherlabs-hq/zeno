/**
 * `@usezeno/core/toast-store`: `toast()` and the toast list, with no element.
 *
 * This entry imports nothing: no Lit, no elements. Call `toast()` from any
 * module and it costs only the store. Register `<zeno-toaster>` once, where
 * it is mounted (`@usezeno/core/toaster`, or `ZenoToaster` from
 * `@usezeno/react`); it reads the same list, since both import the one
 * store module.
 *
 * With no toaster registered, `toast()` keeps the toast in the list and the
 * first toaster to mount shows it.
 */
export {
  toast,
  toastStore,
  type ToastAction,
  type ToastKind,
  type ToastOptions,
  type ToastPromiseMessages,
  type ToastRecord,
} from './components/lit/toaster/toast-store.js';
