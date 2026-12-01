/**
 * Shows an element in the top layer, placed against an anchor.
 *
 * The element carries `popover="manual"`, so the browser lifts it above the
 * page and no ancestor can clip it. Where the popover API is missing the
 * element is still fixed to the anchor; it is only not in the top layer.
 * Placement is done here because CSS anchor positioning is not yet available
 * in every current browser.
 */

import { css, unsafeCSS, type CSSResult } from 'lit';

export interface AnchoredPopoverOptions {
  anchor: () => HTMLElement | null | undefined;
  popover: () => HTMLElement | null | undefined;
  /** Runs on a press outside the host element. */
  onOutsidePress: () => void;
  /** Make the popover as wide as the anchor. */
  matchWidth?: boolean;
  /** Custom property that receives the height left for the popover. */
  heightProperty?: string;
}

const GAP = 4;

/**
 * Open and close motion for an anchored popover, shared by the elements that
 * use AnchoredPopover. `panel` is the popover's selector and `open` the
 * selector it matches while it shows. It grows from the side that touches
 * the anchor (position() sets data-side) over duration.md on the entrance
 * curve, and leaves over duration.sm on the exit curve. Under reduced motion
 * --zeno-motion-travel is 0, so it only fades.
 */
export function popoverMotionStyles(panel: string, open: string): CSSResult {
  const p = unsafeCSS(panel);
  const o = unsafeCSS(open);
  return css`
    ${p} {
      --_popover-from: translateY(calc(-4px * var(--zeno-motion-travel)))
        scale(calc(1 - 0.04 * var(--zeno-motion-travel)));
      transform-origin: top center;
      opacity: 0;
      transform: var(--_popover-from);
      transition:
        opacity var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
        transform var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
        overlay var(--zeno-motion-duration-sm) allow-discrete,
        display var(--zeno-motion-duration-sm) allow-discrete;
    }

    ${p}[data-side='top'] {
      --_popover-from: translateY(calc(4px * var(--zeno-motion-travel)))
        scale(calc(1 - 0.04 * var(--zeno-motion-travel)));
      transform-origin: bottom center;
    }

    ${o} {
      opacity: 1;
      transform: none;
      transition:
        opacity var(--zeno-motion-duration-md)
          var(--zeno-motion-easing-out-strong),
        transform var(--zeno-motion-duration-md)
          var(--zeno-motion-easing-out-strong),
        overlay var(--zeno-motion-duration-md) allow-discrete,
        display var(--zeno-motion-duration-md) allow-discrete;
    }

    @starting-style {
      ${o} {
        opacity: 0;
        transform: var(--_popover-from);
      }
    }
  `;
}

/**
 * True when the element is an open popover. A browser without the popover
 * API (or a test DOM such as jsdom) does not know the `:popover-open`
 * selector and throws on it, so that counts as not open.
 */
export function isPopoverOpen(element: Element | null | undefined): boolean {
  if (!element) return false;
  try {
    return element.matches(':popover-open');
  } catch {
    return false;
  }
}

export class AnchoredPopover {
  private shown = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly options: AnchoredPopoverOptions
  ) {}

  get isShown(): boolean {
    return this.shown;
  }

  show(): void {
    const popover = this.options.popover();
    if (this.shown || !popover) return;
    this.shown = true;
    popover.showPopover?.();
    this.position();
    window.addEventListener('scroll', this.position, true);
    window.addEventListener('resize', this.position);
    document.addEventListener('pointerdown', this.handlePress, true);
  }

  hide(): void {
    if (!this.shown) return;
    this.shown = false;
    const popover = this.options.popover();
    if (isPopoverOpen(popover)) popover?.hidePopover();
    window.removeEventListener('scroll', this.position, true);
    window.removeEventListener('resize', this.position);
    document.removeEventListener('pointerdown', this.handlePress, true);
  }

  /** Below the anchor, or above it when there is more room there. */
  readonly position = (): void => {
    const anchor = this.options.anchor();
    const popover = this.options.popover();
    if (!anchor || !popover) return;

    const rect = anchor.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - GAP;
    const above = rect.top - GAP;
    const wanted = popover.scrollHeight;
    const openUp = below < Math.min(wanted, 160) && above > below;
    const style = popover.style;

    style.position = 'fixed';
    style.margin = '0';
    style.right = 'auto';
    style.left = `${Math.max(0, Math.min(rect.left, window.innerWidth - popover.offsetWidth))}px`;
    style.top = openUp ? 'auto' : `${rect.bottom + GAP}px`;
    style.bottom = openUp ? `${window.innerHeight - rect.top + GAP}px` : 'auto';
    // The side of the anchor it opens on, so it can grow from that edge.
    popover.dataset.side = openUp ? 'top' : 'bottom';
    if (this.options.matchWidth) {
      style.width = `${rect.width}px`;
      style.left = `${rect.left}px`;
    }
    if (this.options.heightProperty) {
      style.setProperty(
        this.options.heightProperty,
        `${Math.max(80, (openUp ? above : below) - 8)}px`
      );
    }
  };

  private readonly handlePress = (event: Event): void => {
    if (!event.composedPath().includes(this.host)) {
      this.options.onOutsidePress();
    }
  };
}
