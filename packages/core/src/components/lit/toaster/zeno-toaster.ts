import { html, css, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { ZenoElement } from '../base/zeno-element.js';
import { motionDuration } from '../../../lib/motion.js';
import {
  toast,
  toastStore,
  type ToastKind,
  type ToastRecord,
} from './toast-store.js';
// Elements this one renders, so that importing it alone is enough.
import '../icon/zeno-icon.js';

export { toast, toastStore } from './toast-store.js';
export type {
  ToastAction,
  ToastKind,
  ToastOptions,
  ToastPromiseMessages,
  ToastRecord,
} from './toast-store.js';

export type ToasterPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

/** Gap between toasts when the stack is open, in px. */
const GAP = 8;
/** How far each toast behind the front one peeks out, in px. */
const PEEK = 10;
/** A swipe this long, in px, dismisses. */
const SWIPE_DISTANCE = 45;
/** A swipe this fast, in px per ms, dismisses whatever its length. */
const SWIPE_VELOCITY = 0.11;

const ICONS: Partial<Record<ToastKind, string>> = {
  success: 'check-circle',
  error: 'x-circle',
  warning: 'alert-triangle',
  info: 'info',
};

interface Swipe {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  x: number;
  y: number;
}

interface Timer {
  remaining: number;
  startedAt: number;
  handle?: number;
  version: number;
}

/**
 * Where toasts appear. Put one on the page, near the end of `<body>`, and
 * call `toast()` from anywhere. When `toast()` is called with no toaster on
 * the page, one is added.
 *
 * New toasts stack in front of older ones, which peek out behind. Pointing
 * at the stack or moving focus into it opens it out so every toast can be
 * read and used, and pauses the timers. A toast can be swiped away, closed
 * with its button, or closed with Escape when it has focus. Alt+T moves
 * focus to the toasts.
 *
 * @csspart region - The landmark that holds the list.
 * @csspart list - The ordered list of toasts.
 * @csspart toast - One toast.
 * @csspart icon - A toast's icon.
 * @csspart title - A toast's title.
 * @csspart description - A toast's second line.
 * @csspart action - A toast's action or Undo button.
 * @csspart close - A toast's close button.
 */
@customElement('zeno-toaster')
export class ZenoToaster extends ZenoElement {
  /**
   * The same `toast()` the module exports, for pages without a bundler:
   * `customElements.get('zeno-toaster').toast('Saved')`.
   */
  static readonly toast = toast;

  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        --toaster-width: 22rem;
        --toaster-inset: var(--zeno-spacing-4);

        display: contents;
      }

      section {
        outline: none;
      }

      ol {
        position: fixed;
        z-index: var(--zeno-z-index-toast);
        width: min(
          var(--toaster-width),
          calc(100vw - 2 * var(--toaster-inset))
        );
        height: var(--stack-height, 0);
        margin: 0;
        padding: 0;
        list-style: none;
      }

      ol[data-y='bottom'] {
        bottom: var(--toaster-inset);
        --lift: -1;
      }

      ol[data-y='top'] {
        top: var(--toaster-inset);
        --lift: 1;
      }

      ol[data-x='start'] {
        inset-inline-start: var(--toaster-inset);
      }

      ol[data-x='end'] {
        inset-inline-end: var(--toaster-inset);
      }

      ol[data-x='center'] {
        left: 50%;
        translate: -50% 0;
      }

      .toast {
        --stack-y: calc(var(--lift) * var(--index) * ${PEEK}px);
        --stack-scale: calc(1 - var(--index) * 0.05);

        position: absolute;
        inset-inline: 0;
        /* The newest toast is in front. */
        z-index: calc(100 - var(--index));
        box-sizing: border-box;
        overflow: hidden;
        border-radius: var(--zeno-radius-md);
        background: var(--zeno-color-background-surface);
        box-shadow:
          inset 0 0 0 1px var(--zeno-color-border-subtle),
          var(--zeno-shadow-md);
        color: var(--zeno-color-text-primary);
        font-size: var(--zeno-font-size-sm);
        line-height: var(--zeno-font-line-height-snug);
        opacity: 1;
        transform: translate(var(--swipe-x, 0px), var(--swipe-y, 0px))
          translateY(var(--stack-y)) scale(var(--stack-scale));
        transform-origin: center calc(50% - var(--lift) * 50%);
        touch-action: none;
        user-select: none;
        transition:
          transform var(--zeno-motion-duration-md)
            var(--zeno-motion-easing-out-strong),
          opacity var(--zeno-motion-duration-md)
            var(--zeno-motion-easing-out-strong),
          clip-path var(--zeno-motion-duration-md)
            var(--zeno-motion-easing-out-strong);
      }

      /*
       * Behind the front toast, a taller toast is cut to the front one's
       * height with clip-path, so the stack's edges line up without
       * animating height. The negative insets keep the shadow.
       */
      ol[data-y='bottom'] .toast {
        clip-path: inset(
          var(--clip, -24px) -24px -24px -24px round var(--zeno-radius-md)
        );
      }

      ol[data-y='top'] .toast {
        clip-path: inset(
          -24px -24px var(--clip, -24px) -24px round var(--zeno-radius-md)
        );
      }

      ol[data-y='bottom'] .toast {
        bottom: 0;
      }

      ol[data-y='top'] .toast {
        top: 0;
      }

      /* Toasts behind the front one show only their edge. */
      .toast:not([data-front]) > * {
        opacity: 0;
        transition: opacity var(--zeno-motion-duration-sm)
          var(--zeno-motion-easing-out);
      }

      .toast[data-hidden] {
        opacity: 0;
        pointer-events: none;
      }

      /* Open: each toast at its own height, one under the other. */
      ol[data-expanded] .toast {
        --stack-y: calc(
          var(--lift) * (var(--offset) + var(--index) * ${GAP}px)
        );
        --stack-scale: 1;
      }

      .toast__content {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: start;
        gap: var(--zeno-spacing-1) var(--zeno-spacing-3);
        padding: var(--zeno-spacing-3) var(--zeno-spacing-3)
          var(--zeno-spacing-3) var(--zeno-spacing-4);
      }

      ol[data-expanded] .toast > * {
        opacity: 1;
      }

      @starting-style {
        .toast {
          opacity: 0;
          transform: translateY(calc(var(--lift) * -100%));
        }
      }

      .toast[data-removed] {
        opacity: 0;
        transform: translate(var(--swipe-x, 0px), var(--swipe-y, 0px))
          translateY(calc(var(--stack-y) - var(--lift) * 25%))
          scale(var(--stack-scale));
        pointer-events: none;
        transition-duration: var(--zeno-motion-duration-sm);
        transition-timing-function: var(--zeno-motion-easing-in);
      }

      .toast[data-swiped] {
        --swipe-x: calc(var(--swipe-direction, 1) * 110%);
      }

      .toast[data-swiping] {
        transition: none;
      }

      .toast__icon {
        display: flex;
        align-items: center;
        height: 1.25rem;
        color: var(--zeno-color-text-secondary);
      }

      .toast[data-kind='success'] .toast__icon {
        color: var(--zeno-color-success-text);
      }

      .toast[data-kind='error'] .toast__icon {
        color: var(--zeno-color-danger-text);
      }

      .toast[data-kind='warning'] .toast__icon {
        color: var(--zeno-color-warning-text);
      }

      .toast[data-kind='info'] .toast__icon {
        color: var(--zeno-color-info-text);
      }

      .toast[data-kind='default'] .toast__content {
        grid-template-columns: 1fr auto;
      }

      .toast__text {
        display: flex;
        flex-direction: column;
        gap: var(--zeno-spacing-0-5);
        min-width: 0;
        padding-block: var(--zeno-spacing-0-5);
      }

      .toast__title {
        font-weight: var(--zeno-font-weight-medium);
        overflow-wrap: anywhere;
      }

      .toast__description {
        color: var(--zeno-color-text-secondary);
        overflow-wrap: anywhere;
      }

      .toast__actions {
        display: flex;
        align-items: center;
        gap: var(--zeno-spacing-1);
      }

      button {
        font: inherit;
        cursor: pointer;
      }

      .toast__action {
        height: 1.75rem;
        padding: 0 var(--zeno-spacing-2-5);
        border: 0;
        border-radius: var(--zeno-radius-sm);
        background: var(--zeno-color-neutral-solid);
        color: var(--zeno-color-neutral-on-solid);
        font-size: var(--zeno-font-size-xs);
        font-weight: var(--zeno-font-weight-medium);
        transition:
          background-color var(--zeno-motion-duration-xs)
            var(--zeno-motion-easing-out),
          transform var(--zeno-motion-duration-xs) var(--zeno-motion-easing-out);
      }

      .toast__action:hover {
        background: var(--zeno-color-neutral-solid-hover);
      }

      .toast__action:active {
        transform: scale(calc(1 - 0.02 * var(--zeno-motion-travel)));
      }

      .toast__action--undo {
        background: transparent;
        box-shadow: inset 0 0 0 1px var(--zeno-color-border-default);
        color: var(--zeno-color-text-primary);
      }

      .toast__action--undo:hover {
        background: var(--zeno-color-background-hover);
      }

      .toast__close {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        padding: 0;
        border: 0;
        border-radius: var(--zeno-radius-sm);
        background: transparent;
        color: var(--zeno-color-text-tertiary);
        transition:
          background-color var(--zeno-motion-duration-sm)
            var(--zeno-motion-easing-out),
          color var(--zeno-motion-duration-sm) var(--zeno-motion-easing-out);
      }

      .toast__close:hover {
        background: var(--zeno-color-background-hover);
        color: var(--zeno-color-text-primary);
        transition-duration: var(--zeno-motion-duration-instant);
      }

      button:focus-visible,
      .toast:focus-visible {
        outline: var(--zeno-focus-ring-width) solid var(--zeno-color-focus-ring);
        outline-offset: var(--zeno-focus-ring-offset);
      }

      .toast:focus-visible {
        outline-offset: calc(-1 * var(--zeno-focus-ring-width));
      }

      .spinner {
        width: 1rem;
        height: 1rem;
        animation: spin 700ms linear infinite;
        animation-play-state: var(--zeno-motion-loop);
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (forced-colors: active) {
        .toast {
          border: 1px solid CanvasText;
        }
      }

      @media print {
        ol {
          display: none;
        }
      }
    `,
  ];

  /** Where the stack sits. */
  @property({ reflect: true }) position: ToasterPosition = 'bottom-end';

  /** How long a toast stays when it does not set its own, in ms. */
  @property({ type: Number }) duration = 4000;

  /** How many toasts show at once. Older ones wait out of sight. */
  @property({ type: Number, attribute: 'visible-toasts' }) visibleToasts = 3;

  /** Keeps the stack open, every toast at full height. */
  @property({ type: Boolean }) expand = false;

  /** Moves focus to the toasts. An empty string turns it off. */
  @property() hotkey = 'alt+t';

  /** The name of the landmark. */
  @property() label = 'Notifications';

  /** Name of each toast's close button. */
  @property({ attribute: 'close-label' }) closeLabel = 'Close';

  @state() private toasts: readonly ToastRecord[] = [];
  @state() private hovering = false;
  @state() private focusInside = false;

  private heights = new Map<string, number>();
  private timers = new Map<string, Timer>();
  private leaving = new Set<string>();
  private swipe?: Swipe;
  private unsubscribe?: () => void;
  private resize = new ResizeObserver(entries => {
    let changed = false;
    for (const entry of entries) {
      const id = (entry.target as HTMLElement).dataset.id;
      const height = (entry.target as HTMLElement).offsetHeight;
      if (id && this.heights.get(id) !== height) {
        this.heights.set(id, height);
        changed = true;
      }
    }
    if (changed) this.requestUpdate();
  });

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribe = toastStore.subscribe(toasts => {
      this.toasts = toasts;
    });
    document.addEventListener('keydown', this.handleHotkey);
    document.addEventListener('visibilitychange', this.syncTimers);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    document.removeEventListener('keydown', this.handleHotkey);
    document.removeEventListener('visibilitychange', this.syncTimers);
    this.resize.disconnect();
    for (const timer of this.timers.values()) clearTimeout(timer.handle);
    this.timers.clear();
  }

  private get paused(): boolean {
    return (
      this.hovering ||
      this.focusInside ||
      this.swipe !== undefined ||
      document.visibilityState === 'hidden'
    );
  }

  private get expanded(): boolean {
    return this.expand || this.hovering || this.focusInside;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // Measure each toast's natural height, for the open stack.
    for (const body of this.renderRoot.querySelectorAll<HTMLElement>(
      '.toast__content'
    )) {
      this.resize.observe(body);
    }
    this.syncTimers();
    for (const record of this.toasts) {
      if (record.dismissed && !this.leaving.has(record.id)) {
        this.leaving.add(record.id);
        const wait = motionDuration(this, 'md') + 40;
        window.setTimeout(() => {
          this.leaving.delete(record.id);
          this.heights.delete(record.id);
          this.timers.delete(record.id);
          toastStore.forget(record.id);
        }, wait);
      }
    }
  }

  /** Starts, pauses or restarts each toast's timer to match the state. */
  private syncTimers = (): void => {
    const live = new Set(this.toasts.map(record => record.id));
    for (const [id, timer] of this.timers) {
      if (!live.has(id)) {
        clearTimeout(timer.handle);
        this.timers.delete(id);
      }
    }
    for (const record of this.toasts) {
      if (record.dismissed) continue;
      const duration = record.duration ?? this.duration;
      let timer = this.timers.get(record.id);
      if (!timer || timer.version !== record.version) {
        if (timer) clearTimeout(timer.handle);
        timer = {
          remaining: duration,
          startedAt: 0,
          version: record.version,
        };
        this.timers.set(record.id, timer);
      }
      if (!Number.isFinite(timer.remaining)) continue;
      if (this.paused && timer.handle !== undefined) {
        clearTimeout(timer.handle);
        timer.handle = undefined;
        timer.remaining -= performance.now() - timer.startedAt;
      } else if (!this.paused && timer.handle === undefined) {
        timer.startedAt = performance.now();
        timer.handle = window.setTimeout(
          () => this.dismissToast(record.id),
          Math.max(0, timer.remaining)
        );
      }
    }
  };

  override render() {
    const [y, x] = this.position.split('-') as ['top' | 'bottom', string];
    const shown = this.toasts.filter(record => !record.dismissed);
    let offset = 0;
    const layout = new Map<
      string,
      { index: number; offset: number; hidden: boolean }
    >();
    shown.forEach((record, index) => {
      layout.set(record.id, {
        index,
        offset,
        hidden: index >= this.visibleToasts,
      });
      if (index < this.visibleToasts) {
        offset += this.heights.get(record.id) ?? 0;
      }
    });
    const front = shown[0];
    const frontHeight = front ? (this.heights.get(front.id) ?? 0) : 0;
    const visible = shown.slice(0, this.visibleToasts);
    const stackHeight = this.expanded
      ? offset + GAP * Math.max(0, visible.length - 1)
      : frontHeight + PEEK * Math.max(0, visible.length - 1);

    return html`
      <section
        part="region"
        aria-label="${this.label} ${this.hotkeyLabel}"
        tabindex="-1"
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
      >
        <ol
          part="list"
          data-y=${y}
          data-x=${x}
          ?data-expanded=${this.expanded && shown.length > 0}
          style="--stack-height: ${stackHeight}px"
          @pointerenter=${() => (this.hovering = true)}
          @pointerleave=${this.handlePointerLeave}
          @focusin=${() => (this.focusInside = true)}
          @focusout=${this.handleFocusOut}
        >
          ${repeat(
            this.toasts,
            record => record.id,
            record => {
              const place = layout.get(record.id);
              return this.renderToast(
                record,
                place?.index ?? 0,
                place?.offset ?? 0,
                place?.hidden ?? false,
                frontHeight
              );
            }
          )}
        </ol>
      </section>
    `;
  }

  private get hotkeyLabel(): string {
    if (!this.hotkey) return '';
    return this.hotkey
      .split('+')
      .map(part => (part.length === 1 ? part.toUpperCase() : part))
      .join('+');
  }

  private renderToast(
    record: ToastRecord,
    index: number,
    offset: number,
    hidden: boolean,
    frontHeight: number
  ) {
    const dismissible = record.dismissible !== false;
    const icon = ICONS[record.kind];
    const ownHeight = this.heights.get(record.id) ?? 0;
    // Behind the front toast, a taller toast is cut to the front's height.
    const cut =
      this.expanded || index === 0 || !frontHeight
        ? 0
        : Math.max(0, ownHeight - frontHeight);
    const clipStyle = cut > 0 ? `--clip: ${cut}px;` : '';
    return html`
      <li
        class="toast"
        part="toast"
        data-id=${record.id}
        data-kind=${record.kind}
        ?data-front=${index === 0 && !record.dismissed}
        ?data-hidden=${hidden}
        ?data-removed=${record.dismissed}
        tabindex=${hidden ? '-1' : '0'}
        style="--index: ${index}; --offset: ${offset}px; ${clipStyle}"
        @pointerdown=${(event: PointerEvent) =>
          dismissible && this.startSwipe(event, record.id)}
        @pointermove=${this.moveSwipe}
        @pointerup=${this.endSwipe}
        @pointercancel=${this.cancelSwipe}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Escape' && dismissible) {
            event.stopPropagation();
            this.dismissToast(record.id);
          }
        }}
      >
        <div
          class="toast__content"
          data-id=${record.id}
          role=${record.kind === 'error' ? 'alert' : 'status'}
          aria-atomic="true"
        >
          ${
            record.kind === 'loading'
              ? html`<span class="toast__icon" part="icon" aria-hidden="true"
                  >${this.renderSpinner()}</span
                >`
              : icon
                ? html`<span class="toast__icon" part="icon" aria-hidden="true">
                    <zeno-icon name=${icon} size="16"></zeno-icon>
                  </span>`
                : nothing
          }
          <div class="toast__text">
            <div class="toast__title" part="title">${record.title}</div>
            ${
              record.description
                ? html`<div class="toast__description" part="description">
                    ${record.description}
                  </div>`
                : nothing
            }
          </div>
          <div class="toast__actions">
            ${
              record.undo
                ? html`<button
                    class="toast__action toast__action--undo"
                    part="action"
                    type="button"
                    @click=${() => {
                      record.undo?.();
                      this.dismissToast(record.id);
                    }}
                  >
                    Undo
                  </button>`
                : nothing
            }
            ${
              record.action
                ? html`<button
                    class="toast__action"
                    part="action"
                    type="button"
                    @click=${(event: MouseEvent) => {
                      record.action?.onClick(event);
                      if (!event.defaultPrevented) this.dismissToast(record.id);
                    }}
                  >
                    ${record.action.label}
                  </button>`
                : nothing
            }
            ${
              dismissible
                ? html`<button
                    class="toast__close"
                    part="close"
                    type="button"
                    aria-label=${this.closeLabel}
                    @click=${() => this.dismissToast(record.id)}
                  >
                    <zeno-icon name="x" size="14"></zeno-icon>
                  </button>`
                : nothing
            }
          </div>
        </div>
      </li>
    `;
  }

  private renderSpinner() {
    return html`<svg class="spinner" viewBox="0 0 16 16" fill="none">
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        stroke-opacity="0.25"
        stroke-width="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
      />
    </svg>`;
  }

  private dismissToast(id: string): void {
    const timer = this.timers.get(id);
    if (timer) clearTimeout(timer.handle);
    const record = this.toasts.find(item => item.id === id);
    if (!record || record.dismissed) return;
    // Keep focus in the stack when the focused toast goes.
    const focused = this.renderRoot.querySelector<HTMLElement>(
      `.toast[data-id='${CSS.escape(id)}']:focus-within`
    );
    if (focused) {
      const next = this.renderRoot.querySelector<HTMLElement>(
        `.toast:not([data-id='${CSS.escape(id)}']):not([data-removed]):not([data-hidden])`
      );
      if (next) {
        next.focus();
      } else {
        this.focusInside = false;
      }
    }
    toast.dismiss(id);
  }

  private handlePointerLeave = (): void => {
    if (!this.swipe) this.hovering = false;
  };

  private handleFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.contains(next)) this.focusInside = false;
  };

  private handleHotkey = (event: KeyboardEvent): void => {
    if (!this.hotkey || event.defaultPrevented) return;
    const parts = this.hotkey.toLowerCase().split('+');
    const key = parts.pop();
    const code = event.code.toLowerCase();
    const matches =
      (event.key.toLowerCase() === key || code === `key${key}`) &&
      parts.includes('alt') === event.altKey &&
      parts.includes('shift') === event.shiftKey &&
      parts.includes('ctrl') === event.ctrlKey &&
      parts.includes('meta') === event.metaKey;
    if (!matches) return;
    const first = this.renderRoot.querySelector<HTMLElement>(
      '.toast:not([data-removed]):not([data-hidden])'
    );
    if (first) {
      event.preventDefault();
      first.focus();
    }
  };

  // Swipe to dismiss. Sideways in either direction, or towards the edge the
  // stack sits on. Movement the other way is damped, so the toast resists.

  private startSwipe(event: PointerEvent, id: string): void {
    if (event.button !== 0) return;
    if ((event.target as Element).closest('button')) return;
    const element = event.currentTarget as HTMLElement;
    try {
      element.setPointerCapture(event.pointerId);
    } catch {
      // A synthetic or already-released pointer cannot be captured.
    }
    this.swipe = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      x: 0,
      y: 0,
    };
  }

  private moveSwipe = (event: PointerEvent): void => {
    const swipe = this.swipe;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    const element = event.currentTarget as HTMLElement;
    const towardsEdge = this.position.startsWith('bottom') ? 1 : -1;
    const dx = event.clientX - swipe.startX;
    const dy = (event.clientY - swipe.startY) * towardsEdge;
    swipe.x = dx;
    swipe.y = dy > 0 ? dy : dy * 0.2;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      element.toggleAttribute('data-swiping', true);
    }
    const axisX = Math.abs(swipe.x) >= Math.abs(swipe.y);
    element.style.setProperty('--swipe-x', `${axisX ? swipe.x : 0}px`);
    element.style.setProperty(
      '--swipe-y',
      `${axisX ? 0 : swipe.y * towardsEdge}px`
    );
  };

  private endSwipe = (event: PointerEvent): void => {
    const swipe = this.swipe;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    this.swipe = undefined;
    const element = event.currentTarget as HTMLElement;
    element.removeAttribute('data-swiping');
    const distance = Math.max(Math.abs(swipe.x), swipe.y);
    const velocity =
      distance / Math.max(1, performance.now() - swipe.startTime);
    if (
      distance > SWIPE_DISTANCE ||
      (distance > 8 && velocity > SWIPE_VELOCITY)
    ) {
      if (Math.abs(swipe.x) >= swipe.y) {
        element.style.setProperty(
          '--swipe-direction',
          swipe.x < 0 ? '-1' : '1'
        );
        element.style.removeProperty('--swipe-x');
        element.toggleAttribute('data-swiped', true);
      }
      this.dismissToast(swipe.id);
    } else {
      element.style.removeProperty('--swipe-x');
      element.style.removeProperty('--swipe-y');
    }
    if (!element.matches(':hover')) this.hovering = false;
    this.syncTimers();
  };

  private cancelSwipe = (event: PointerEvent): void => {
    if (!this.swipe) return;
    this.swipe = undefined;
    const element = event.currentTarget as HTMLElement;
    element.removeAttribute('data-swiping');
    element.style.removeProperty('--swipe-x');
    element.style.removeProperty('--swipe-y');
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-toaster': ZenoToaster;
  }
}
