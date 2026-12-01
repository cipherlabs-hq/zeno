/**
 * The list of toasts on the page, and `toast()`, the function that adds to it.
 *
 * Any code can call `toast()`, from any framework or none. Every
 * `<zeno-toaster>` on the page shows the list. When `toast()` is called and
 * no toaster is on the page, one is added to the end of `<body>`.
 */

export type ToastKind =
  'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

export interface ToastAction {
  label: string;
  /** Runs on press. The toast then closes, unless this calls preventDefault(). */
  onClick: (event: MouseEvent) => void;
}

export interface ToastOptions {
  /** Reuse an id to replace a toast in place instead of adding one. */
  id?: string;
  /** A second line under the title. */
  description?: string;
  kind?: ToastKind;
  /**
   * How long the toast stays, in milliseconds. `Infinity` keeps it until it
   * is dismissed. The time pauses while the pointer or focus is on the
   * toasts and while the page is hidden. The toaster's `duration` is used
   * when this is not set.
   */
  duration?: number;
  /** One button, such as "View". */
  action?: ToastAction;
  /** Shows an Undo button that runs this and closes the toast. */
  undo?: () => void;
  /** Hide the close button and stop swiping. Default true. */
  dismissible?: boolean;
  /** Runs when the toast closes for any reason. */
  onDismiss?: (id: string) => void;
}

export interface ToastRecord extends ToastOptions {
  id: string;
  title: string;
  kind: ToastKind;
  /** Set when the toast is on its way out. */
  dismissed: boolean;
  /** Bumped on every change, so a toaster can tell an update. */
  version: number;
}

type Listener = (toasts: readonly ToastRecord[]) => void;

let toasts: ToastRecord[] = [];
const listeners = new Set<Listener>();
let counter = 0;

function emit(): void {
  for (const listener of listeners) listener(toasts);
}

function ensureToaster(): void {
  if (listeners.size > 0 || typeof document === 'undefined') return;
  if (!customElements.get('zeno-toaster')) return;
  document.body.append(document.createElement('zeno-toaster'));
}

function add(title: string, options: ToastOptions = {}): string {
  const id = options.id ?? `toast-${++counter}`;
  const existing = toasts.find(record => record.id === id);
  if (existing) {
    update(id, { ...options, title });
    return id;
  }
  ensureToaster();
  toasts = [
    {
      ...options,
      id,
      title,
      kind: options.kind ?? 'default',
      dismissed: false,
      version: 0,
    },
    ...toasts,
  ];
  emit();
  return id;
}

function update(
  id: string,
  patch: Partial<ToastOptions> & { title?: string }
): void {
  let changed = false;
  toasts = toasts.map(record => {
    if (record.id !== id) return record;
    changed = true;
    return { ...record, ...patch, version: record.version + 1 };
  });
  if (changed) emit();
}

function dismiss(id?: string): void {
  toasts = toasts.map(record => {
    if (record.dismissed || (id !== undefined && record.id !== id)) {
      return record;
    }
    record.onDismiss?.(record.id);
    return { ...record, dismissed: true };
  });
  emit();
}

type Message<T> = string | ((value: T) => string);

export interface ToastPromiseMessages<T> {
  loading: string;
  success: Message<T>;
  error: Message<unknown>;
  description?: string;
}

function textOf<T>(message: Message<T>, value: T): string {
  return typeof message === 'function' ? message(value) : message;
}

/**
 * Shows a toast and returns its id.
 *
 * ```js
 * toast('Guest added');
 * toast.success('Saved', { description: 'Your changes are live.' });
 * toast('Guest removed', { undo: () => restore(guest) });
 * toast.promise(save(), {
 *   loading: 'Saving…',
 *   success: 'Saved',
 *   error: 'Could not save',
 * });
 * toast.dismiss(id);
 * ```
 */
export const toast = Object.assign(add, {
  success: (title: string, options?: ToastOptions) =>
    add(title, { ...options, kind: 'success' }),
  error: (title: string, options?: ToastOptions) =>
    add(title, { ...options, kind: 'error' }),
  info: (title: string, options?: ToastOptions) =>
    add(title, { ...options, kind: 'info' }),
  warning: (title: string, options?: ToastOptions) =>
    add(title, { ...options, kind: 'warning' }),
  loading: (title: string, options?: ToastOptions) =>
    add(title, { ...options, kind: 'loading', duration: Infinity }),
  /**
   * Shows a loading toast that turns into success or error when the
   * promise settles. Returns the same promise.
   */
  promise<T>(
    promise: Promise<T>,
    messages: ToastPromiseMessages<T>,
    options: ToastOptions = {}
  ): Promise<T> {
    const id = add(messages.loading, {
      ...options,
      description: messages.description,
      kind: 'loading',
      duration: Infinity,
    });
    promise.then(
      value =>
        update(id, {
          title: textOf(messages.success, value),
          kind: 'success',
          duration: options.duration,
        }),
      (error: unknown) =>
        update(id, {
          title: textOf(messages.error, error),
          kind: 'error',
          duration: options.duration,
        })
    );
    return promise;
  },
  update,
  dismiss,
});

/** The toasts, newest first. For toasters; apps call toast(). */
export const toastStore = {
  get toasts(): readonly ToastRecord[] {
    return toasts;
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    listener(toasts);
    return () => listeners.delete(listener);
  },
  /** Drops a dismissed toast once it has finished leaving. */
  forget(id: string): void {
    const before = toasts.length;
    toasts = toasts.filter(record => record.id !== id || !record.dismissed);
    if (toasts.length !== before) emit();
  },
  /** Removes every toast at once. For tests. */
  reset(): void {
    toasts = [];
    emit();
  },
};
