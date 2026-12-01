import {
  LitElement,
  css,
  html,
  nothing,
  unsafeCSS,
  type PropertyValues,
} from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { icons, type IconName } from './generated/registry.js';
import { ACCENT_FILL } from './svg.js';

const SIZES: Record<string, string> = {
  xs: '12px',
  sm: '16px',
  md: '20px',
  lg: '24px',
};

/**
 * One icon from the postal set, drawn inline so it takes `currentColor`.
 *
 * Decorative by default (hidden from assistive tech); give it a `label` when it
 * is the only thing that says what a control does.
 *
 * @cssprop --zeno-icon-accent - Fill of the accent area when `active`.
 * @cssprop --zeno-icon-size - Width and height; `size` sets it for you.
 */
export class ZenoPostalIcon extends LitElement {
  static override properties = {
    name: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
    active: { type: Boolean, reflect: true },
  };

  static override styles = css`
    :host {
      display: inline-flex;
      flex-shrink: 0;
      width: var(--zeno-icon-size, 1em);
      height: var(--zeno-icon-size, 1em);
      color: inherit;
      vertical-align: -0.125em;
    }
    :host([hidden]) {
      display: none;
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    :host([active]) .a {
      fill: ${unsafeCSS(ACCENT_FILL)};
    }
  `;

  /** The icon to draw. An unknown name draws nothing. */
  declare name: IconName | '';
  /** `xs` 12, `sm` 16, `md` 20, `lg` 24, or any CSS length. Default: the font size. */
  declare size: string;
  /** Accessible name. Leave empty for a decorative icon. */
  declare label: string;
  /** Fill the accent area (the selected nav item, a toggled control). */
  declare active: boolean;

  constructor() {
    super();
    this.name = '';
    this.size = '';
    this.label = '';
    this.active = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) {
      const value = SIZES[this.size] ?? this.size;
      if (value) this.style.setProperty('--zeno-icon-size', value);
      else this.style.removeProperty('--zeno-icon-size');
    }
  }

  protected override render() {
    const markup = this.name ? icons[this.name] : undefined;
    if (!markup) return nothing;
    const labelled = this.label !== '';
    return html`<svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      part="svg"
      role=${labelled ? 'img' : nothing}
      aria-label=${labelled ? this.label : nothing}
      aria-hidden=${labelled ? nothing : 'true'}
    >
      ${unsafeSVG(markup)}
    </svg>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-postal-icon': ZenoPostalIcon;
  }
}
