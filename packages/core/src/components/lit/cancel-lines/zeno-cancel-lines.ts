import { html, css, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';
import { wavePath } from '../../../lib/postal-geometry.js';

/**
 * Wavy postal cancel lines: a few parallel waves, for a section divider or
 * next to a postmark. Always decoration, so always hidden from assistive
 * technology.
 *
 * @cssprop --postal-ink - The ink colour. Defaults to `--zeno-color-text-secondary`.
 * @csspart base - The SVG drawing.
 */
@customElement('zeno-cancel-lines')
export class ZenoCancelLines extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        display: block;
        color: var(--postal-ink, var(--zeno-color-text-secondary));
        line-height: 0;
      }

      svg {
        display: block;
        width: 100%;
        height: auto;
      }

      @media (forced-colors: active) {
        :host {
          color: CanvasText;
        }
      }
    `,
  ];

  /** How many parallel lines. */
  @property({ type: Number }) lines = 3;

  /** Crests along each line. */
  @property({ type: Number }) waves = 8;

  /** Length of one crest and trough, in drawing units. */
  @property({ type: Number }) wavelength = 40;

  /** Height of a crest, in drawing units. */
  @property({ type: Number }) amplitude = 6;

  /** Distance between the lines, in drawing units. */
  @property({ type: Number }) gap = 8;

  override render() {
    const lines = Math.max(1, Math.round(this.lines) || 1);
    const waves = Math.max(1, Math.round(this.waves) || 1);
    const wavelength = this.wavelength > 0 ? this.wavelength : 40;
    const amplitude = this.amplitude >= 0 ? this.amplitude : 6;
    const gap = this.gap >= 0 ? this.gap : 8;
    const width = waves * wavelength;
    const height = (lines - 1) * gap + amplitude * 2;
    return html`
      <svg
        part="base"
        viewBox="0 -1 ${width} ${height + 2}"
        aria-hidden="true"
        focusable="false"
      >
        ${Array.from(
          { length: lines },
          (_, index) =>
            svg`<path
              d=${wavePath(0, amplitude + index * gap, wavelength, amplitude, waves)}
              fill="none"
              stroke="currentColor"
              stroke-width="1.2"
              vector-effect="non-scaling-stroke"
            ></path>`
        )}
      </svg>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-cancel-lines': ZenoCancelLines;
  }
}
