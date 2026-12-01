import { html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';

/**
 * A card laid out like the back of a postcard: a small label across the
 * top, the message on the left, and on the right a stamp corner with a
 * postmark over it, above ruled address lines. On a narrow card the two
 * sides stack.
 *
 * Put a `zeno-stamp-frame` (or any artwork) in the `stamp` slot and a
 * `zeno-postmark` in the `postmark` slot. Each element in the `address`
 * slot sits on a ruled line. With nothing in it, the card draws
 * `address-lines` empty lines.
 *
 * @slot - The message.
 * @slot header - Replaces the text of `header-text`.
 * @slot stamp - The stamp in the top corner. Without it the corner shows an empty stamp box.
 * @slot postmark - A postmark drawn over the lower left of the stamp.
 * @slot address - The address, one element per ruled line.
 * @cssprop --postal-paper - The card. Defaults to `--zeno-color-background-surface`.
 * @cssprop --postal-ink - The ruled lines, the divider and the empty stamp box. Defaults to `--zeno-color-border-strong`.
 * @cssprop --postal-accent - The header label. Defaults to `--zeno-color-text-secondary`.
 * @csspart base - The card.
 * @csspart header - The label across the top.
 * @csspart message - The message side.
 * @csspart divider - The line between the two sides.
 * @csspart side - The stamp and address side.
 * @csspart stamp - The stamp corner.
 * @csspart postmark - The box the postmark is placed in.
 * @csspart address - The address lines.
 * @csspart rule - One empty ruled line.
 */
@customElement('zeno-postcard')
export class ZenoPostcard extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        color: var(--zeno-color-text-primary);
      }

      .postcard {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        grid-template-rows: auto 1fr;
        gap: var(--zeno-spacing-3) var(--zeno-spacing-5);
        min-height: 16rem;
        padding: var(--zeno-spacing-5);
        background: var(--postal-paper, var(--zeno-color-background-surface));
        border: 1px solid var(--zeno-color-border-default);
        border-radius: var(--zeno-radius-sm);
        box-shadow: var(--zeno-shadow-sm);
      }

      .postcard__header {
        grid-column: 1 / -1;
        margin: 0;
        color: var(--postal-accent, var(--zeno-color-text-secondary));
        font-family: var(--zeno-font-family-mono);
        font-size: var(--zeno-font-size-sm);
        font-weight: var(--zeno-font-weight-medium);
        letter-spacing: 0.3em;
        text-align: center;
        text-transform: uppercase;
      }

      .postcard__message {
        min-width: 0;
        overflow-wrap: anywhere;
      }

      .postcard__divider {
        width: 1px;
        background: var(--postal-ink, var(--zeno-color-border-strong));
      }

      .postcard__side {
        display: flex;
        flex-direction: column;
        gap: var(--zeno-spacing-6);
        min-width: 0;
      }

      .postcard__stamp {
        position: relative;
        align-self: flex-end;
        width: 5.5rem;
      }

      slot[name='stamp']::slotted(*) {
        display: block;
        width: 100%;
      }

      slot[name='postmark']::slotted(*) {
        display: block;
        width: 6rem;
      }

      slot[name='postmark']::slotted([cancel-lines]) {
        width: 12rem;
      }

      .postcard__placeholder {
        aspect-ratio: 300 / 380;
        border: 1px dashed var(--postal-ink, var(--zeno-color-border-strong));
      }

      .postcard__postmark {
        position: absolute;
        right: 40%;
        bottom: -1.75rem;
        width: max-content;
        transform: rotate(-12deg);
        transform-origin: center;
        pointer-events: none;
      }

      .postcard__address {
        display: flex;
        flex-direction: column;
        margin-top: auto;
      }

      .postcard__address ::slotted(*),
      .postcard__rule {
        display: block;
        min-height: 2rem;
        margin: 0;
        padding-top: var(--zeno-spacing-2);
        border-bottom: 1px solid
          var(--postal-ink, var(--zeno-color-border-strong));
        overflow-wrap: anywhere;
      }

      @container (max-width: 30rem) {
        .postcard {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto;
        }

        .postcard__divider {
          width: auto;
          height: 1px;
        }
      }

      @media (forced-colors: active) {
        .postcard {
          border-color: CanvasText;
        }

        .postcard__divider {
          background: CanvasText;
        }
      }
    `,
  ];

  /** The label across the top of the card. */
  @property({ attribute: 'header-text' }) headerText = 'Post card';

  /** How many empty ruled lines to draw when the `address` slot is empty. */
  @property({ type: Number, attribute: 'address-lines' }) addressLines = 3;

  @state() private hasStamp = false;
  @state() private hasAddress = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.hasStamp = this.querySelector(':scope > [slot="stamp"]') !== null;
    this.hasAddress = this.querySelector(':scope > [slot="address"]') !== null;
  }

  private handleSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    const filled = slot.assignedElements({ flatten: true }).length > 0;
    if (slot.name === 'stamp') this.hasStamp = filled;
    if (slot.name === 'address') this.hasAddress = filled;
  }

  override render() {
    const rules = this.hasAddress
      ? 0
      : Math.max(0, Math.min(12, Math.round(this.addressLines) || 0));
    return html`
      <div part="base" class="postcard">
        <p part="header" class="postcard__header">
          <slot name="header">${this.headerText}</slot>
        </p>
        <div part="message" class="postcard__message"><slot></slot></div>
        <div part="divider" class="postcard__divider" aria-hidden="true"></div>
        <div part="side" class="postcard__side">
          <div part="stamp" class="postcard__stamp">
            <slot name="stamp" @slotchange=${this.handleSlotChange}></slot>
            ${
              this.hasStamp
                ? nothing
                : html`<div
                    class="postcard__placeholder"
                    aria-hidden="true"
                  ></div>`
            }
            <div part="postmark" class="postcard__postmark">
              <slot name="postmark"></slot>
            </div>
          </div>
          <div part="address" class="postcard__address">
            <slot name="address" @slotchange=${this.handleSlotChange}></slot>
            ${Array.from(
              { length: rules },
              () =>
                html`<span
                  part="rule"
                  class="postcard__rule"
                  aria-hidden="true"
                ></span>`
            )}
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-postcard': ZenoPostcard;
  }
}
