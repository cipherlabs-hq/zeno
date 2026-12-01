import { html, css, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import {
  activeMarkup,
  icons as postalIcons,
  type IconName,
} from '@usezeno/icons';
import { ZenoIcon as PostalIcon, warnOnce } from '@usezeno/icons/zeno-icon';
import { ZenoElement } from '../base/zeno-element.js';
import type { ComponentSize } from '../types.js';
import { builtInIcons } from './icon-set.js';

// Icon library registry: icons added with registerIcons(), then the Feather
// built-ins. Both are deprecated and go at 1.0.
const iconRegistry = new Map<string, string>();

/**
 * Names from the Feather set that have a postal drawing under another name.
 * They draw the postal icon, with a warning to use the new name.
 */
export const FEATHER_TO_POSTAL: Readonly<Record<string, IconName>> = {
  x: 'close',
  'alert-triangle': 'warning',
  'alert-circle': 'alert',
  'external-link': 'external',
  'more-horizontal': 'more',
  user: 'person',
  'upload-cloud': 'upload',
  'help-circle': 'help',
  'map-pin': 'pin',
  mail: 'envelope',
  'refresh-cw': 'refresh',
  film: 'video',
};

const NAMED_SIZES = new Set(['xs', 'sm', 'md', 'lg', 'xl']);

const isPostal = (name: string): name is IconName =>
  Object.hasOwn(postalIcons, name);

const deprecated = (what: string) =>
  warnOnce(
    `zeno-icon from @usezeno/core: ${what} is deprecated and will be removed in Zeno 1.0, when zeno-icon comes from @usezeno/icons and draws the postal set only. See https://zeno.thecipherlabs.com/icons.`
  );

/**
 * An icon: a postal icon from `@usezeno/icons` by `name`. The Feather
 * built-ins, registered names, `src`, a slotted SVG, `variant`, `rotate`
 * and `pulse` still work, and are deprecated.
 *
 * With a `label` it is announced as an image. Without one it is decoration
 * and hidden from assistive technology.
 *
 * Before 1.0 this element, which keeps the 0.1 API, defines `zeno-icon`
 * when `@usezeno/core` loads first. `@usezeno/icons/element` defines the
 * postal-only element when it loads first. Both draw the postal set by the
 * same names.
 *
 * @deprecated The `zeno-icon` of `@usezeno/core` (this class, the
 * `@usezeno/core/icon` entry point and its Feather icons) is removed in 1.0.
 * Use `zeno-icon` from `@usezeno/icons/element`, which takes the same `name`,
 * `size`, `label` and `active`.
 * @slot - An inline SVG, used when neither `name` nor `src` is set. Deprecated.
 * @csspart base
 */
export class ZenoIcon extends PostalIcon {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        --icon-size: 1.25em;
        --icon-color: currentColor;

        display: inline-flex;
        vertical-align: middle;
      }

      /* Size variants */
      :host([size='xs']) {
        --icon-size: 0.75em;
      }

      :host([size='sm']) {
        --icon-size: 1em;
      }

      :host([size='md']) {
        --icon-size: 1.25em;
      }

      :host([size='lg']) {
        --icon-size: 1.5em;
      }

      :host([size='xl']) {
        --icon-size: 2em;
      }

      /* Icon container */
      .icon {
        color: var(--icon-color);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--icon-size);
        height: var(--icon-size);
        fill: none;
        stroke: var(--icon-color);
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
        transition: var(--_motion-control);
      }

      /* Fill variant */
      :host([variant='fill']) .icon {
        fill: var(--icon-color);
        stroke: none;
      }

      /* Outline variant (default) */
      :host([variant='outline']) .icon {
        fill: none;
        stroke: var(--icon-color);
      }

      /* Both variant */
      :host([variant='both']) .icon {
        fill: var(--icon-color);
        stroke: var(--icon-color);
        stroke-width: 1;
      }

      /* Rotating animation */
      :host([rotate]) .icon {
        animation: rotate var(--zeno-motion-duration-xl) linear infinite;
        animation-play-state: var(--zeno-motion-loop);
      }

      @keyframes rotate {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }

      /* Pulse animation */
      :host([pulse]) .icon {
        animation: pulse var(--zeno-motion-duration-md)
          var(--zeno-motion-easing-in-out) infinite;
        animation-play-state: var(--zeno-motion-loop);
      }

      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.5;
        }
      }

      /* SVG styling */
      svg {
        width: 100%;
        height: 100%;
      }

      /* An icon loaded from a file, drawn in the text colour */
      .icon__image {
        width: 100%;
        height: 100%;
        background-color: var(--icon-color);
        mask: var(--icon-image) center / contain no-repeat;
      }

      /* Slotted content */
      ::slotted(svg) {
        width: 100%;
        height: 100%;
      }

      /* High contrast mode */
      @media (prefers-contrast: more) {
        .icon {
          stroke: ButtonText;
        }

        :host([variant='fill']) .icon,
        :host([variant='both']) .icon {
          fill: ButtonText;
        }
      }
    `,
  ];

  /** Test ID for automated testing, as on every Zeno element. */
  testId?: string;

  /** The icon to draw: a postal icon name. */
  @property({ reflect: true }) override name = '';
  /**
   * A named size that follows the font size (`xs` to `xl`), a number of
   * pixels such as `16`, or any CSS length.
   */
  @property({ reflect: true }) override size:
    ComponentSize | `${number}` | (string & {}) = 'md';
  /** Accessible name. Leave empty for a decorative icon. */
  @property() override label = '';
  /** Fill the postal icon's accent area. */
  @property({ type: Boolean, reflect: true }) override active = false;
  /** @deprecated Postal icons are line art only. Removed in 1.0. */
  @property({ reflect: true }) variant: 'outline' | 'fill' | 'both' = 'outline';
  /** @deprecated Use `zeno-spinner` for progress. Removed in 1.0. */
  @property({ type: Boolean, reflect: true }) rotate = false;
  /** @deprecated Removed in 1.0. */
  @property({ type: Boolean, reflect: true }) pulse = false;
  /**
   * An SVG file, drawn in the text colour.
   * @deprecated Use an `<img>` or an inline SVG. Removed in 1.0.
   */
  @property() src?: string;

  /**
   * Register an icon in the global registry.
   * @deprecated Draw it in `@usezeno/icons`, or use your own SVG. Removed in 1.0.
   */
  static registerIcon(name: string, svg: string): void {
    deprecated('ZenoIcon.registerIcon()');
    iconRegistry.set(name, svg);
  }

  /**
   * Register several icons.
   * @deprecated Draw them in `@usezeno/icons`, or use your own SVG. Removed in 1.0.
   */
  static registerIcons(icons: Record<string, string>): void {
    deprecated('ZenoIcon.registerIcons()');
    Object.entries(icons).forEach(([name, svg]) => {
      iconRegistry.set(name, svg);
    });
  }

  /**
   * An icon from the registry.
   * @deprecated Removed in 1.0.
   */
  static getIcon(name: string): string | undefined {
    return iconRegistry.get(name);
  }

  /**
   * Clear all registered icons.
   * @deprecated Removed in 1.0.
   */
  static clearIcons(): void {
    iconRegistry.clear();
  }

  /**
   * The size to set inline: pixels when `size` is a number, or any other
   * CSS length as `@usezeno/icons` takes it. Named sizes are in the styles.
   */
  private get inlineSize(): string | undefined {
    if (!this.size || NAMED_SIZES.has(this.size)) return undefined;
    const pixels = Number(this.size);
    if (Number.isFinite(pixels)) return pixels > 0 ? `${pixels}px` : undefined;
    return this.size;
  }

  // The postal element sets its size on the host; this one sizes
  // itself with --icon-size, as in 0.1.
  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('variant') && this.variant !== 'outline') {
      deprecated(`variant="${this.variant}"`);
    }
    if (changed.has('rotate') && this.rotate) deprecated('rotate');
    if (changed.has('pulse') && this.pulse) deprecated('pulse');
    if (changed.has('src') && this.src) deprecated('src');
  }

  override render() {
    const name = this.label || '';
    return html`
      <span
        part="base"
        class="icon"
        style=${this.inlineSize ? `--icon-size: ${this.inlineSize}` : nothing}
        role=${name ? 'img' : nothing}
        aria-label=${name || nothing}
        aria-hidden=${name ? nothing : 'true'}
      >
        ${this.renderIcon()}
      </span>
    `;
  }

  private renderIcon() {
    if (this.src) {
      // The file is used as a mask, so it takes the text colour like the
      // built-in icons do and nothing inside it can run.
      const url = this.src.replace(
        /["\\\n\r\f]/g,
        character => `\\${character.codePointAt(0)!.toString(16)} `
      );
      return html`<span
        class="icon__image"
        style=${styleMap({ '--icon-image': `url("${url}")` })}
      ></span>`;
    }
    const postal = this.postalName();
    if (postal) {
      const markup = this.active
        ? activeMarkup(postalIcons[postal])
        : postalIcons[postal];
      return html`<svg
        class="icon__postal"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        ${unsafeSVG(markup)}
      </svg>`;
    }
    const shapes = this.name ? iconRegistry.get(this.name) : undefined;
    if (shapes) {
      if (Object.hasOwn(builtInIcons, this.name)) {
        deprecated(
          `the Feather icon "${this.name}", which has no postal drawing,`
        );
      }
      return html`<svg viewBox="0 0 24 24">${unsafeSVG(shapes)}</svg>`;
    }
    return html`<slot @slotchange=${this.handleSlotChange}></slot>`;
  }

  /** The postal icon `name` draws, directly or by its Feather name. */
  private postalName(): IconName | undefined {
    if (!this.name) return undefined;
    // A name registered by the app keeps its own drawing.
    if (
      iconRegistry.has(this.name) &&
      !Object.hasOwn(builtInIcons, this.name)
    ) {
      return undefined;
    }
    if (isPostal(this.name)) return this.name;
    const renamed = FEATHER_TO_POSTAL[this.name];
    if (renamed) {
      deprecated(`the name "${this.name}" (use "${renamed}")`);
    }
    return renamed;
  }

  private handleSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    if (slot.assignedNodes().length > 0) deprecated('a slotted SVG');
  }
}

// The Feather set, for names the postal set does not draw. Deprecated.
for (const [name, svg] of Object.entries(builtInIcons)) {
  iconRegistry.set(name, svg);
}

// Before 1.0 two packages define zeno-icon. Whichever loads first keeps the
// tag: this element, or the postal-only one from @usezeno/icons/element.
if (!customElements.get('zeno-icon')) {
  customElements.define('zeno-icon', ZenoIcon);
}
