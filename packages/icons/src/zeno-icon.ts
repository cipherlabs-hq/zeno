import {
  LitElement,
  css,
  html,
  nothing,
  unsafeCSS,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { icons, type IconName } from './generated/registry.js';
import { ACCENT_FILL } from './svg.js';

declare const process: { env: { NODE_ENV?: string } };

const warned = new Set<string>();

/** Warns once per message per page, outside production builds. */
export function warnOnce(message: string): void {
  if (warned.has(message)) return;
  warned.add(message);
  let production: boolean;
  try {
    // Bundlers replace this expression; where nothing defines it, it throws.
    production = process.env.NODE_ENV === 'production';
  } catch {
    production = false;
  }
  if (!production) console.warn(message);
}

const SIZES: Record<string, string> = {
  xs: '12px',
  sm: '16px',
  md: '20px',
  lg: '24px',
};

/** A size name, or a number of pixels with or without `px`, or any CSS length. */
export function iconSize(size: string): string {
  if (SIZES[size]) return SIZES[size];
  return /^\d+(\.\d+)?$/.test(size) ? `${size}px` : size;
}

/**
 * `<zeno-icon>`: one icon from the postal set, drawn inline so it takes
 * `currentColor`.
 *
 * Decorative by default (hidden from assistive tech); give it a `label` when it
 * is the only thing that says what a control does.
 *
 * Before 1.0 `@usezeno/core` also defines `zeno-icon`, as a deprecated
 * superset of this element. Whichever loads first defines the tag; both draw
 * the postal set by these names.
 *
 * @cssprop --zeno-icon-accent - Fill of the accent area when `active`.
 * @cssprop --zeno-icon-size - Width and height; `size` sets it for you.
 */
export class ZenoIcon extends LitElement {
  static override properties = {
    name: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String },
    active: { type: Boolean, reflect: true },
  };

  static override styles: CSSResultGroup = css`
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

  /** The icon to draw: an `IconName`. An unknown name draws nothing. */
  declare name: IconName | (string & {});
  /** `xs` 12, `sm` 16, `md` 20, `lg` 24, a number of pixels (`18`), or any CSS length. Default: the font size. */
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
      const value = this.size ? iconSize(this.size) : '';
      if (value) this.style.setProperty('--zeno-icon-size', value);
      else this.style.removeProperty('--zeno-icon-size');
    }
  }

  protected override render() {
    const markup = Object.hasOwn(icons, this.name)
      ? icons[this.name as IconName]
      : undefined;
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

/**
 * The same element under its 0.1 name.
 *
 * @deprecated Use `<zeno-icon>` and `ZenoIcon`. Removed in 1.0.
 */
export class ZenoPostalIcon extends ZenoIcon {
  override connectedCallback(): void {
    super.connectedCallback();
    warnOnce(
      'zeno-postal-icon is deprecated and will be removed in Zeno 1.0. Use <zeno-icon>, which draws the same icons.'
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-postal-icon': ZenoPostalIcon;
  }
}
