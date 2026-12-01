import { html, css, svg, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { ZenoElement } from '../base/zeno-element.js';
import { holesFor, perforatedPath } from '../../../lib/postal-geometry.js';

/**
 * A perforated postage-stamp frame around a picture or anything else.
 *
 * The frame keeps the aspect ratio of `width` and `height` and scales to the
 * width it is given, so the perforations stay round at every size. With an
 * `inset` the content sits on stamp paper inside a hairline perforated edge,
 * with room for a `footer` strip below it. With `inset="0"` the content
 * itself is cut to the perforated shape, edge to edge.
 *
 * The frame is decoration. Give a picture inside it its own alt text.
 *
 * @slot - The content: a picture, artwork or anything else.
 * @slot footer - A short line under the content, such as a denomination. Not shown when `inset` is 0.
 * @cssprop --postal-paper - The stamp paper. Defaults to `--zeno-color-background-surface`.
 * @cssprop --postal-ink - The perforated edge. Defaults to `--zeno-color-border-strong`.
 * @csspart base - The box that keeps the aspect ratio.
 * @csspart edge - The SVG path of the paper and its perforated edge.
 * @csspart content - The box the content is placed in.
 * @csspart footer - The strip under the content.
 */
@customElement('zeno-stamp-frame')
export class ZenoStampFrame extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        display: block;
        width: 100%;
      }

      .frame {
        position: relative;
      }

      .frame__art {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }

      .frame__edge {
        fill: var(--postal-paper, var(--zeno-color-background-surface));
        stroke: var(--postal-ink, var(--zeno-color-border-strong));
        stroke-width: 1;
      }

      .frame__content {
        position: absolute;
        overflow: hidden;
      }

      .frame__content ::slotted(img),
      .frame__content ::slotted(svg),
      .frame__content ::slotted(picture),
      .frame__content ::slotted(video) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .frame__footer {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--zeno-spacing-2);
        color: var(--postal-ink, var(--zeno-color-text-secondary));
        font-family: var(--zeno-font-family-mono);
        font-size: var(--zeno-font-size-xs);
        letter-spacing: var(--zeno-font-letter-spacing-wider);
        text-transform: uppercase;
        overflow: hidden;
        white-space: nowrap;
      }

      .frame__footer[hidden] {
        display: none;
      }

      @media (forced-colors: active) {
        .frame__edge {
          fill: Canvas;
          stroke: CanvasText;
        }
      }
    `,
  ];

  /** Width of the frame in drawing units. Only its ratio to `height` sets the shape. */
  @property({ type: Number }) width = 300;

  /** Height of the frame in drawing units. */
  @property({ type: Number }) height = 380;

  /** Radius of each perforation hole, in drawing units. */
  @property({ type: Number }) radius = 6;

  /** Paper margin around the content, in drawing units. 0 cuts the content to the perforated edge. */
  @property({ type: Number }) inset = 18;

  /** Height of the footer strip, in drawing units. Used only when the footer slot has content. */
  @property({ type: Number, attribute: 'footer-height' }) footerHeight = 44;

  @state() private hasFooter = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.hasFooter = this.querySelector(':scope > [slot="footer"]') !== null;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    // Values that would draw nothing sensible fall back to the defaults.
    if (!(this.width > 0)) this.width = 300;
    if (!(this.height > 0)) this.height = 380;
    if (!(this.radius > 0)) this.radius = 6;
    if (!(this.inset >= 0)) this.inset = 18;
    if (!(this.footerHeight >= 0)) this.footerHeight = 44;
  }

  private handleFooterChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    this.hasFooter = slot.assignedNodes({ flatten: true }).length > 0;
  }

  override render() {
    const { width, height, radius, inset } = this;
    const across = holesFor(width, radius);
    const down = holesFor(height, radius);
    const clipped = inset === 0;
    const footer = this.hasFooter && !clipped ? this.footerHeight : 0;
    const pct = (value: number, of: number) => `${(value / of) * 100}%`;

    // The same outline in 0–1 units, stretched over the content box as a
    // mask. The box keeps the aspect ratio, so the holes stay round.
    const mask = clipped
      ? `url("data:image/svg+xml,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" preserveAspectRatio="none"><path d="${perforatedPath(
            {
              width: 1,
              height: 1,
              radius: radius / width,
              radiusY: radius / height,
              across,
              down,
            }
          )}"/></svg>`
        )}")`
      : '';

    const content = clipped
      ? {
          inset: '0',
          maskImage: mask,
          maskSize: '100% 100%',
        }
      : {
          left: pct(inset, width),
          right: pct(inset, width),
          top: pct(inset, height),
          bottom: pct(inset + footer, height),
        };

    return html`
      <div
        part="base"
        class="frame"
        style=${styleMap({ aspectRatio: `${width} / ${height}` })}
      >
        <svg
          class="frame__art"
          viewBox="0 0 ${width} ${height}"
          aria-hidden="true"
          focusable="false"
        >
          ${
            clipped
              ? nothing
              : svg`<path
                part="edge"
                class="frame__edge"
                d=${perforatedPath({ width, height, radius, across, down })}
                vector-effect="non-scaling-stroke"
              ></path>`
          }
        </svg>
        <div part="content" class="frame__content" style=${styleMap(content)}>
          <slot></slot>
        </div>
        <div
          part="footer"
          class="frame__footer"
          ?hidden=${footer === 0}
          style=${styleMap({
            left: pct(inset + 4, width),
            right: pct(inset + 4, width),
            bottom: pct(inset * 0.5, height),
            height: pct(footer, height),
          })}
        >
          <slot name="footer" @slotchange=${this.handleFooterChange}></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-stamp-frame': ZenoStampFrame;
  }
}
