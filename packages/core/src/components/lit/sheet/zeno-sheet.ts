import { css, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';
import { ZenoDialogElement } from '../base/dialog-element.js';
import { prefersReducedMotion } from '../../../lib/motion.js';
import type * as MotionPackage from 'motion';

export type SheetPlacement = 'auto' | 'bottom' | 'end';

/** Below this width, `placement="auto"` is a bottom sheet. */
const NARROW = '(max-width: 40rem)';
/** Movement before a press becomes a drag, in px. */
const DRAG_THRESHOLD = 4;
/** A release faster than this, in px per ms, moves one snap point. */
const FLICK_VELOCITY = 0.5;
/** How far a release's speed carries the sheet, in ms of travel. */
const PROJECTION = 180;
/** How much a drag past the top snap point moves the sheet. */
const OVERDRAG = 0.15;

const NO_DRAG =
  'input, textarea, select, button, a[href], [contenteditable], [data-no-drag], zeno-input, zeno-textarea, zeno-select, zeno-slider';

interface Drag {
  pointerId: number;
  startY: number;
  startX: number;
  startOffset: number;
  fromBody: boolean;
  dragging: boolean;
  samples: { y: number; time: number }[];
}

type MotionModule = typeof MotionPackage;
let motionModule: Promise<MotionModule> | undefined;
/** The motion package, loaded the first time a sheet is released. */
function loadMotion(): Promise<MotionModule> {
  motionModule ??= import('motion');
  return motionModule;
}

/**
 * A panel for detail or a short task that keeps the page behind it in view.
 * On a narrow screen it is a bottom sheet that can be dragged: down to close,
 * or between `snap-points`. On a wide screen it is a panel on the end side.
 * Built on a native modal `<dialog>`, like `zeno-drawer`.
 *
 * With `peek`, the wide-screen panel is not modal: there is no scrim, the
 * page stays usable and focus is not trapped, so a list beside it can drive
 * what it shows (Linear's issue peek). Focus moves into the panel only when
 * it opens, and Escape closes it from anywhere. Below 40rem a peek sheet is
 * still a modal bottom sheet. An open sheet follows the window: crossing
 * 40rem turns the panel into a bottom sheet, or back, without closing it.
 * Focus inside it stays on the same element; a peek panel that becomes a
 * modal bottom sheet takes focus in if the page had it.
 *
 * A release carries its speed: a flick moves one snap point or closes, and
 * the sheet settles with a spring. Under reduced motion it moves at once.
 *
 * @slot - The content.
 * @slot header - Heading content, in place of the `heading` text.
 * @slot footer - Actions. The footer is hidden while this slot is empty.
 * @fires {CustomEvent} open - The sheet opened.
 * @fires {CustomEvent<{ returnValue: string }>} close - The sheet closed.
 * @fires {CustomEvent<{ source: DialogCloseSource | 'drag' }>} request-close - The close button, the backdrop, Escape or a drag asked to close. Cancel it to keep the sheet open.
 * @fires {CustomEvent<{ index: number }>} snap-change - A drag settled on another snap point.
 * @csspart base - The dialog element.
 * @csspart panel - The column that holds header, body and footer.
 * @csspart header - The header.
 * @csspart heading - The heading.
 * @csspart close - The close button.
 * @csspart body - The scrolling content area.
 * @csspart footer - The footer.
 */
@customElement('zeno-sheet')
export class ZenoSheet extends ZenoDialogElement {
  static override styles = [
    ZenoElement.baseStyles,
    ZenoDialogElement.dialogStyles,
    css`
      :host {
        --sheet-width: 28rem;
        --sheet-max-height: calc(100dvh - var(--zeno-spacing-8));
      }

      dialog {
        margin: 0;
        opacity: 1;
        transform: var(--sheet-away);
        /* Out: shorter than in. */
        transition:
          transform var(--zeno-motion-duration-md) var(--zeno-motion-easing-in),
          opacity var(--zeno-motion-duration-md) var(--zeno-motion-easing-in),
          overlay var(--zeno-motion-duration-md) allow-discrete,
          display var(--zeno-motion-duration-md) allow-discrete;
      }

      dialog[open] {
        transform: var(--sheet-here);
        transition-duration: var(--zeno-motion-duration-lg);
        transition-timing-function: var(--zeno-motion-easing-sheet);
      }

      @starting-style {
        dialog[open] {
          transform: var(--sheet-away);
        }
      }

      /* Under reduced motion the sheet does not travel, so it fades. */
      dialog:not([open]) {
        opacity: var(--zeno-motion-travel);
      }

      @starting-style {
        dialog[open] {
          opacity: var(--zeno-motion-travel);
        }
      }

      dialog[data-dragging],
      dialog[data-switching],
      dialog[data-switching]::backdrop {
        transition: none;
      }

      dialog[data-dragging],
      dialog[data-dragging] * {
        user-select: none;
      }

      /* Side panel. */
      .sheet--end {
        --sheet-away: translateX(calc(100% * var(--zeno-motion-travel)));
        --sheet-here: none;

        inset-block: 0;
        inset-inline: auto 0;
        width: min(var(--sheet-width), 100vw);
        height: 100dvh;
      }

      /* Peek: beside the page, not over it. No scrim, a hairline edge. */
      .sheet--peek {
        position: fixed;
        z-index: var(--zeno-z-index-drawer);
        box-shadow:
          inset 1px 0 0 var(--zeno-color-border-subtle),
          var(--zeno-shadow-lg);
      }

      .sheet--end:dir(rtl) {
        --sheet-away: translateX(calc(-100% * var(--zeno-motion-travel)));
      }

      /* Bottom sheet. */
      .sheet--bottom {
        --sheet-away: translateY(calc(100% * var(--zeno-motion-travel)));
        --sheet-here: translateY(var(--sheet-offset, 0px));

        inset-inline: 0;
        inset-block: auto 0;
        width: 100vw;
        max-height: var(--sheet-max-height);
        height: var(--sheet-height, auto);
        border-start-start-radius: var(--zeno-radius-xl);
        border-start-end-radius: var(--zeno-radius-xl);
        touch-action: none;
      }

      .sheet--bottom .dialog__panel {
        padding-top: var(--zeno-spacing-3);
      }

      /* The handle. Decorative: Escape and the close button also close. */
      .sheet--bottom .dialog__panel::before {
        content: '';
        position: absolute;
        top: var(--zeno-spacing-2);
        left: 50%;
        width: 2.25rem;
        height: 0.25rem;
        border-radius: var(--zeno-radius-full);
        background: var(--zeno-color-border-strong);
        translate: -50% 0;
      }

      .sheet--bottom .dialog__body {
        touch-action: pan-y;
        overscroll-behavior: contain;
      }

      .sheet--bottom .dialog__header {
        cursor: grab;
      }

      dialog[data-dragging] .dialog__header {
        cursor: grabbing;
      }
    `,
  ];

  /**
   * `bottom` is a bottom sheet, `end` a side panel. `auto` picks the bottom
   * sheet below 40rem wide and the side panel above.
   */
  @property({ reflect: true }) placement: SheetPlacement = 'auto';

  /**
   * Heights the bottom sheet can rest at, smallest first, separated by
   * commas: a fraction of the window height (`0.5`) or pixels (`320px`).
   * The sheet opens at the first. With none, it fits its content.
   */
  @property({ attribute: 'snap-points' }) snapPoints = '';

  /** The snap point the sheet rests at, by index. */
  @property({ type: Number, reflect: true, attribute: 'active-snap' })
  activeSnap = 0;

  /**
   * On a wide screen, open as a panel beside the page instead of over it: no
   * scrim, no focus trap, and the page stays usable. Below 40rem the sheet
   * is a modal bottom sheet either way.
   */
  @property({ type: Boolean, reflect: true }) peek = false;

  @state() private narrow = false;

  /** Where focus was before a peek panel opened, to return it on close. */
  private returnFocus?: HTMLElement;

  private media?: MediaQueryList;
  private drag?: Drag;
  private offset = 0;
  private settling?: { stop: () => void };

  /** True when this opening is the non-modal panel. */
  private get isPeek(): boolean {
    return this.peek && this.mode === 'end';
  }

  private get mode(): 'bottom' | 'end' {
    if (this.placement === 'auto') return this.narrow ? 'bottom' : 'end';
    return this.placement;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.media = window.matchMedia(NARROW);
    this.narrow = this.media.matches;
    this.media.addEventListener('change', this.handleMedia);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.media?.removeEventListener('change', this.handleMedia);
    document.removeEventListener('keydown', this.handlePeekKeyDown);
    this.settling?.stop();
  }

  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    this.dialog.addEventListener('pointerdown', this.handleSheetPointerDown);
    this.dialog.addEventListener('pointermove', this.handleSheetPointerMove);
    this.dialog.addEventListener('pointerup', this.handleSheetPointerUp);
    this.dialog.addEventListener('pointercancel', this.handleSheetPointerUp);
    this.dialog.addEventListener('close', () => {
      // Open again: setModal() reopened it, nothing closed.
      if (this.dialog.open) return;
      this.resetOffset();
      this.afterPeekClose();
    });
  }

  protected override updated(changed: PropertyValues): void {
    // A peek panel opens with show(), not showModal(): the page behind stays
    // usable. The base class then finds the dialog open and leaves it be.
    if (
      changed.has('open') &&
      this.open &&
      this.isPeek &&
      this.dialog &&
      !this.dialog.open
    ) {
      this.openPeek();
    }
    super.updated(changed);
    if (
      this.open &&
      (changed.has('open') ||
        changed.has('snapPoints') ||
        changed.has('narrow') ||
        changed.has('placement'))
    ) {
      this.layoutSnaps();
    }
    if (
      !changed.has('open') &&
      (changed.has('narrow') || changed.has('placement') || changed.has('peek'))
    ) {
      this.followMode();
    }
    if (changed.has('activeSnap') && this.open && !this.drag?.dragging) {
      const target = this.snapOffsets()[this.activeSnap];
      if (target !== undefined) void this.settle(target, 0);
    }
  }

  override render() {
    return this.renderDialog(
      `sheet sheet--${this.mode}${this.isPeek ? ' sheet--peek' : ''}`
    );
  }

  private openPeek(): void {
    let active = document.activeElement as HTMLElement | null;
    while (active?.shadowRoot?.activeElement) {
      active = active.shadowRoot.activeElement as HTMLElement;
    }
    this.returnFocus = active ?? undefined;
    this.dialog.show();
    // Focus goes in once, on opening. Later changes to the content (the
    // panel following a selection) leave focus where it is.
    const first = this.dialog.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    (first ?? this.dialog).focus();
    document.addEventListener('keydown', this.handlePeekKeyDown);
    this.emitEvent('open');
  }

  /**
   * An open sheet whose mode changed (the window crossed 40rem, or
   * `placement` or `peek` changed): a peek panel is not modal, everything
   * else is. Swaps in place, with no entrance.
   */
  private followMode(): void {
    if (!this.open || !this.dialog?.open) return;
    const modal = !this.isPeek;
    if (this.dialog.matches(':modal') === modal) return;
    this.settling?.stop();
    this.drag = undefined;
    this.dialog.removeAttribute('data-dragging');
    this.dialog.toggleAttribute('data-switching', true);
    if (modal) {
      document.removeEventListener('keydown', this.handlePeekKeyDown);
    } else {
      document.addEventListener('keydown', this.handlePeekKeyDown);
    }
    this.setModal(modal);
    // Two frames: the first style pass after the swap must see no
    // transition, or the entrance would play again.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => this.dialog.removeAttribute('data-switching'))
    );
  }

  private afterPeekClose(): void {
    document.removeEventListener('keydown', this.handlePeekKeyDown);
    const target = this.returnFocus;
    this.returnFocus = undefined;
    // Only take focus back when it was in the panel; a click on the list
    // that closed it keeps focus where it landed.
    const focusInside =
      this.shadowRoot?.activeElement !== null &&
      this.shadowRoot?.activeElement !== undefined;
    if (
      target?.isConnected &&
      (focusInside || document.activeElement === document.body)
    ) {
      target.focus();
    }
  }

  private handlePeekKeyDown = (event: KeyboardEvent): void => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      !this.open ||
      this.noEscapeClose ||
      this.dialog?.matches(':modal')
    ) {
      return;
    }
    const allowed = this.emitEvent(
      'request-close',
      { source: 'escape' },
      { cancelable: true }
    );
    if (allowed) this.close();
  };

  private handleMedia = (event: MediaQueryListEvent): void => {
    this.narrow = event.matches;
  };

  /** The snap heights in px, smallest first. */
  private snapHeights(): number[] {
    const viewport = window.innerHeight;
    return this.snapPoints
      .split(',')
      .map(part => part.trim())
      .filter(Boolean)
      .map(part =>
        part.endsWith('px')
          ? parseFloat(part)
          : Math.min(1, parseFloat(part)) * viewport
      )
      .filter(height => Number.isFinite(height) && height > 0)
      .sort((a, b) => a - b);
  }

  /** The sheet's full height, which is its tallest snap point. */
  private get sheetHeight(): number {
    return this.dialog?.offsetHeight ?? 0;
  }

  /** Offsets from the fully open position, one per snap point. */
  private snapOffsets(): number[] {
    const heights = this.snapHeights();
    if (heights.length === 0) return [0];
    const full = heights[heights.length - 1];
    return heights.map(height => full - height);
  }

  private layoutSnaps(): void {
    if (this.mode !== 'bottom') {
      this.resetOffset();
      return;
    }
    const heights = this.snapHeights();
    if (heights.length > 0) {
      this.dialog.style.setProperty(
        '--sheet-height',
        `${heights[heights.length - 1]}px`
      );
    } else {
      this.dialog.style.removeProperty('--sheet-height');
    }
    const offsets = this.snapOffsets();
    const index = Math.min(this.activeSnap, offsets.length - 1);
    this.setOffset(offsets[Math.max(0, index)]);
  }

  private setOffset(offset: number): void {
    this.offset = offset;
    this.dialog.style.setProperty('--sheet-offset', `${offset}px`);
  }

  private resetOffset(): void {
    this.settling?.stop();
    this.offset = 0;
    this.dialog?.style.removeProperty('--sheet-offset');
  }

  private handleSheetPointerDown = (event: PointerEvent): void => {
    if (this.mode !== 'bottom' || event.button !== 0) return;
    const target = event.target as Element;
    if (target === this.dialog || target.closest(NO_DRAG)) return;
    // A press inside the content counts as a drag only when the content is
    // scrolled to the top, so scrolling still works.
    const body = this.dialog.querySelector<HTMLElement>('.dialog__body');
    const fromBody = Boolean(body && event.composedPath().includes(body));
    if (fromBody && body!.scrollTop > 0) return;
    this.settling?.stop();
    this.drag = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startX: event.clientX,
      startOffset: this.offset,
      fromBody,
      dragging: false,
      samples: [{ y: event.clientY, time: event.timeStamp }],
    };
  };

  private handleSheetPointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dy = event.clientY - drag.startY;
    const dx = event.clientX - drag.startX;
    if (!drag.dragging) {
      if (Math.abs(dy) < DRAG_THRESHOLD || Math.abs(dy) < Math.abs(dx)) return;
      // Upward from the content is a scroll, not a drag.
      if (drag.fromBody && dy < 0 && drag.startOffset === 0) {
        this.drag = undefined;
        return;
      }
      drag.dragging = true;
      try {
        this.dialog.setPointerCapture(event.pointerId);
      } catch {
        // A synthetic or already-released pointer cannot be captured.
      }
      this.dialog.toggleAttribute('data-dragging', true);
    }
    drag.samples.push({ y: event.clientY, time: event.timeStamp });
    if (drag.samples.length > 6) drag.samples.shift();
    let next = drag.startOffset + dy;
    if (next < 0) next *= OVERDRAG;
    this.setOffset(next);
  };

  private handleSheetPointerUp = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    this.drag = undefined;
    if (!drag.dragging) return;
    this.dialog.removeAttribute('data-dragging');
    if (this.dialog.hasPointerCapture(event.pointerId)) {
      this.dialog.releasePointerCapture(event.pointerId);
    }
    const first = drag.samples[0];
    const last = drag.samples[drag.samples.length - 1];
    const velocity = (last.y - first.y) / Math.max(1, last.time - first.time);
    this.release(velocity);
  };

  /** Picks where the sheet goes after a drag, from where it is and its speed. */
  private release(velocity: number): void {
    const offsets = this.snapOffsets();
    const closed = this.sheetHeight;
    const stops = [...offsets, closed];
    let target: number;
    if (Math.abs(velocity) > FLICK_VELOCITY) {
      // A flick moves one stop in its direction from where the drag began.
      const down = velocity > 0;
      const from = stops.reduce((best, stop) =>
        Math.abs(stop - this.offset) < Math.abs(best - this.offset)
          ? stop
          : best
      );
      const ordered = [...stops].sort((a, b) => a - b);
      const at = ordered.indexOf(from);
      const beyond = down
        ? ordered.find(stop => stop > this.offset)
        : [...ordered].reverse().find(stop => stop < this.offset);
      target = beyond ?? ordered[Math.max(0, Math.min(ordered.length - 1, at))];
    } else {
      const projected = this.offset + velocity * PROJECTION;
      target = stops.reduce((best, stop) =>
        Math.abs(stop - projected) < Math.abs(best - projected) ? stop : best
      );
    }

    if (target === closed) {
      const allowed = this.emitEvent(
        'request-close',
        { source: 'drag' },
        { cancelable: true }
      );
      if (allowed) {
        // Already past the edge: nothing left to travel.
        if (this.offset >= closed) {
          this.close();
        } else {
          void this.settle(closed, velocity).then(() => this.close());
        }
        return;
      }
      target = offsets[offsets.length - 1] === undefined ? 0 : offsets[0];
    }

    const index = offsets.indexOf(target);
    void this.settle(target, velocity);
    if (index !== -1 && index !== this.activeSnap) {
      this.activeSnap = index;
      this.emitEvent('snap-change', { index });
    }
  }

  /**
   * Moves the sheet to `target` with a spring that starts at the release
   * speed. Under reduced motion it moves at once.
   */
  private async settle(target: number, velocity: number): Promise<void> {
    this.settling?.stop();
    if (prefersReducedMotion(this) || this.offset === target) {
      this.setOffset(target);
      return;
    }
    const { animate } = await loadMotion();
    await new Promise<void>(resolve => {
      const controls = animate(this.offset, target, {
        type: 'spring',
        velocity: velocity * 1000,
        stiffness: 420,
        damping: 42,
        mass: 1,
        restDelta: 0.5,
        onUpdate: value => this.setOffset(value),
        onComplete: () => resolve(),
      });
      this.settling = {
        stop: () => {
          controls.stop();
          resolve();
        },
      };
    });
    this.settling = undefined;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-sheet': ZenoSheet;
  }
}
