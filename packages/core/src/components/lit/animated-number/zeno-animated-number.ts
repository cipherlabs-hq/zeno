import { html, css, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ZenoElement } from '../base/zeno-element.js';
import { motionDuration, prefersReducedMotion } from '../../../lib/motion.js';
// Registers <number-flow>, which does the digit rolling.
import 'number-flow';

/**
 * `Intl.NumberFormat` options. Scientific and engineering notation are not
 * supported, because their digits do not line up from one value to the next.
 */
export type AnimatedNumberFormat = Omit<
  Intl.NumberFormatOptions,
  'notation'
> & { notation?: 'standard' | 'compact' };

/**
 * A number whose digits roll to the new value when it changes: a count, a
 * total, an RSVP tally. Formatting comes from `Intl.NumberFormat`, so
 * currency, percent, compact notation and every locale work.
 *
 * It shows the first value as it is, and animates only when the value
 * changes after that. Under reduced motion it changes at once. The digits are
 * tabular, so the width does not jump. Built on number-flow
 * (https://number-flow.barvian.me), MIT License.
 *
 * @csspart number - The number-flow element.
 */
@customElement('zeno-animated-number')
export class ZenoAnimatedNumber extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        display: inline-block;
        font-variant-numeric: tabular-nums lining-nums;
      }

      number-flow {
        --number-flow-char-height: 1em;
        --number-flow-mask-height: 0.25em;

        font: inherit;
        font-variant-numeric: inherit;
        line-height: inherit;
      }
    `,
  ];

  /** The number shown. */
  @property({ type: Number }) value = 0;

  /** A BCP 47 locale, or a list of them. The page's language by default. */
  @property() locales?: string;

  /**
   * `Intl.NumberFormat` options, such as
   * `{"style":"currency","currency":"USD"}` or `{"notation":"compact"}`.
   */
  @property({ type: Object }) format?: AnimatedNumberFormat;

  /** Text before the number, such as "+". Not animated. */
  @property({ attribute: 'number-prefix' }) numberPrefix = '';

  /** Text after the number, such as " guests". Not animated. */
  @property({ attribute: 'number-suffix' }) numberSuffix = '';

  /**
   * Which way the digits roll. `auto` rolls up when the value grows and
   * down when it shrinks; `up` and `down` always roll that way.
   */
  @property() trend: 'auto' | 'up' | 'down' = 'auto';

  /** Changes the number without rolling. */
  @property({ type: Boolean, attribute: 'no-animation' }) noAnimation = false;

  @query('number-flow') private flow?: HTMLElementTagNameMap['number-flow'];

  private painted = false;

  override render() {
    return html`<number-flow part="number"></number-flow>`;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const flow = this.flow;
    if (!flow) return;
    const style = getComputedStyle(this);
    const easing = style.getPropertyValue('--zeno-motion-easing-out-strong');
    const duration = motionDuration(this, 'lg');
    flow.transformTiming = { duration, easing: easing || 'ease-out' };
    flow.spinTiming = { duration, easing: easing || 'ease-out' };
    flow.opacityTiming = {
      duration: motionDuration(this, 'sm'),
      easing: 'ease-out',
    };
    // The decision is ours, so data-motion is respected too.
    flow.respectMotionPreference = false;
    flow.animated =
      this.painted && !this.noAnimation && !prefersReducedMotion(this);
    flow.trend =
      this.trend === 'up'
        ? 1
        : this.trend === 'down'
          ? -1
          : (previous: number, next: number) => Math.sign(next - previous);
    flow.locales = this.locales ?? (document.documentElement.lang || undefined);
    flow.format = this.format;
    flow.numberPrefix = this.numberPrefix;
    flow.numberSuffix = this.numberSuffix;
    flow.update(Number.isFinite(this.value) ? this.value : 0);
    this.painted = true;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-animated-number': ZenoAnimatedNumber;
  }
}
