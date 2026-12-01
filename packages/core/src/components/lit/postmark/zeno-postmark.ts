import { html, css, svg, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';
import { wavePath } from '../../../lib/postal-geometry.js';

const CANCEL_LINES = [52, 64, 76, 88].map(y => wavePath(138, y, 24, 7, 5));

/**
 * A circular postmark: two rings, text along the top and bottom arcs and a
 * short value in the middle, with optional wavy cancel lines trailing to the
 * right. Drawn in one ink colour.
 *
 * It is decoration by default and hidden from assistive technology. Give it
 * a `label` to expose it as an image with that name.
 *
 * @cssprop --postal-ink - The ink colour. Defaults to `--zeno-color-text-secondary`.
 * @csspart base - The SVG drawing.
 */
@customElement('zeno-postmark')
export class ZenoPostmark extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        display: inline-block;
        width: 8.75rem;
        color: var(--postal-ink, var(--zeno-color-text-secondary));
        line-height: 0;
      }

      :host([cancel-lines]) {
        width: 17.5rem;
      }

      svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
      }

      text {
        fill: currentColor;
        stroke: none;
        font-family: var(--zeno-font-family-mono);
      }

      @media (forced-colors: active) {
        :host {
          color: CanvasText;
        }
      }
    `,
  ];

  /** Text along the top arc, such as a place. */
  @property() top = '';

  /** Text along the bottom arc, such as a date. */
  @property() bottom = '';

  /** A short value in the middle of the ring. */
  @property() center = '';

  /** Draws wavy cancel lines to the right of the ring. */
  @property({ type: Boolean, reflect: true, attribute: 'cancel-lines' })
  cancelLines = false;

  /** Exposes the postmark as an image with this name. Without it the postmark is hidden from assistive technology. */
  @property() label = '';

  override render() {
    const labelled = this.label !== '';
    return html`
      <svg
        part="base"
        viewBox=${this.cancelLines ? '0 0 280 140' : '0 0 140 140'}
        role=${labelled ? 'img' : nothing}
        aria-label=${labelled ? this.label : nothing}
        aria-hidden=${labelled ? nothing : 'true'}
        focusable="false"
      >
        ${svg`
          <g fill="none" stroke="currentColor" stroke-width="1.4">
            <circle cx="70" cy="70" r="62"></circle>
            <circle cx="70" cy="70" r="53"></circle>
            <path id="top-arc" d="M26,70 a44,44 0 0 1 88,0" stroke="none"></path>
            <path id="bottom-arc" d="M22,72 a48,48 0 0 0 96,0" stroke="none"></path>
            <text font-size="11" letter-spacing="2">
              <textPath href="#top-arc" startOffset="50%" text-anchor="middle">${this.top}</textPath>
            </text>
            <text font-size="11" letter-spacing="2">
              <textPath href="#bottom-arc" startOffset="50%" text-anchor="middle">${this.bottom}</textPath>
            </text>
            ${
              this.center
                ? svg`<text x="70" y="75" font-size="15" font-weight="500" text-anchor="middle">${this.center}</text>`
                : nothing
            }
            ${
              this.cancelLines
                ? CANCEL_LINES.map(d => svg`<path d=${d}></path>`)
                : nothing
            }
          </g>
        `}
      </svg>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-postmark': ZenoPostmark;
  }
}
