import { html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';

/**
 * A faint paper grain laid over its parent: fractal noise in the ink colour.
 * Put it inside an element that is positioned (`position: relative`), as
 * the last child. It is static, hidden from assistive technology and lets
 * pointer events through to what is under it.
 *
 * @cssprop --postal-ink - The colour of the grain. Defaults to `--zeno-color-text-primary`, so the grain is dark on a light theme and light on a dark one.
 * @csspart base - The SVG drawing.
 */
@customElement('zeno-paper-grain')
export class ZenoPaperGrain extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        position: absolute;
        inset: 0;
        display: block;
        overflow: hidden;
        border-radius: inherit;
        color: var(--postal-ink, var(--zeno-color-text-primary));
        pointer-events: none;
      }

      svg {
        display: block;
        width: 100%;
        height: 100%;
      }

      @media (forced-colors: active) {
        :host {
          display: none;
        }
      }

      @media print {
        :host {
          display: none;
        }
      }
    `,
  ];

  /** Strength of the grain, from 0 (none) to 1. */
  @property({ type: Number }) strength = 0.06;

  override render() {
    const strength = Number.isFinite(this.strength)
      ? Math.min(1, Math.max(0, this.strength))
      : 0.06;
    return html`
      <svg part="base" aria-hidden="true" focusable="false">
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
            result="noise"
          ></feTurbulence>
          <feColorMatrix
            in="noise"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${strength} 0"
            result="alpha"
          ></feColorMatrix>
          <feFlood flood-color="currentColor"></feFlood>
          <feComposite in2="alpha" operator="in"></feComposite>
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)"></rect>
      </svg>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-paper-grain': ZenoPaperGrain;
  }
}
