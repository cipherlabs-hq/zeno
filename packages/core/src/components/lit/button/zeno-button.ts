import { html, css, LitElement, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { ZenoElement } from '../base/zeno-element.js';
import type { ButtonVariant, ButtonSize, ButtonType } from '../types.js';

/**
 * A button, or a link that looks like one when `href` is set. Inside a form,
 * `type="submit"` and `type="reset"` act on that form.
 *
 * @slot - The label.
 * @slot prefix - An icon before the label.
 * @slot suffix - An icon after the label.
 * @csspart base
 * @csspart prefix
 * @csspart suffix
 */
@customElement('zeno-button')
export class ZenoButton extends ZenoElement {
  // Form-associated so that type="submit" and type="reset" act on the form
  // around the element, and a disabled fieldset disables it.
  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [
    ZenoElement.baseStyles,
    css`
      :host {
        --button-height: var(--zeno-control-height-md);
        --button-padding-x: var(--zeno-spacing-4);
        --button-font-size: var(--zeno-font-size-md);
        --button-border-radius: var(--zeno-radius-md);

        display: inline-flex;
        vertical-align: middle;
      }

      /* Size variants */
      :host([size='xs']) {
        --button-height: var(--zeno-control-height-xs);
        --button-padding-x: var(--zeno-spacing-2);
        --button-font-size: var(--zeno-font-size-xs);
      }

      :host([size='sm']) {
        --button-height: var(--zeno-control-height-sm);
        --button-padding-x: var(--zeno-spacing-3);
        --button-font-size: var(--zeno-font-size-sm);
      }

      :host([size='lg']) {
        --button-height: var(--zeno-control-height-lg);
        --button-padding-x: var(--zeno-spacing-5);
        --button-font-size: var(--zeno-font-size-lg);
      }

      :host([size='xl']) {
        --button-height: var(--zeno-control-height-xl);
        --button-padding-x: var(--zeno-spacing-6);
        --button-font-size: var(--zeno-font-size-xl);
      }

      /* Base button styles */
      .button {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--zeno-spacing-2);
        height: var(--button-height);
        padding: 0 var(--button-padding-x);
        border: none;
        border-radius: var(--button-border-radius);
        font-family: inherit;
        font-size: var(--button-font-size);
        font-weight: var(--zeno-font-weight-medium);
        line-height: 1;
        text-decoration: none;
        cursor: pointer;
        user-select: none;
        white-space: nowrap;
        transition: var(--_motion-control);
        -webkit-tap-highlight-color: transparent;

        /* Focus visible for accessibility */
        outline: none;
      }

      .button:focus-visible {
        outline: var(--zeno-focus-ring-width) solid var(--zeno-color-focus-ring);
        outline-offset: var(--zeno-focus-ring-offset);
      }

      /* A hover highlight appears at once and fades out when the pointer leaves. */
      .button:hover:not(:disabled) {
        transition-duration: var(--_motion-hover-in);
      }

      /* Press: the button gives a little under the finger. No lift on hover. */
      .button:active:not(:disabled) {
        transform: var(--_motion-press);
      }

      /* Disabled state */
      .button:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      /* Loading state */
      .button--loading {
        pointer-events: none;
      }

      /* Faded out, not hidden, so the button keeps its name while it spins. */
      .button--loading .button__content {
        opacity: 0;
      }

      /* Full width */
      :host([full-width]) {
        width: 100%;
      }

      :host([full-width]) .button {
        width: 100%;
      }

      /* Icon only */
      .button--icon-only {
        padding: 0;
        width: var(--button-height);
      }

      /* Variants */

      /* Primary variant */
      .button--primary {
        background-color: var(--zeno-color-accent-solid);
        color: var(--zeno-color-accent-on-solid);
      }

      .button--primary:hover:not(:disabled) {
        background-color: var(--zeno-color-accent-solid-hover);
      }

      .button--primary:active:not(:disabled) {
        background-color: var(--zeno-color-accent-solid-active);
      }

      /* Secondary variant - Neutral */
      .button--secondary {
        background-color: var(--zeno-color-neutral-solid);
        color: var(--zeno-color-neutral-on-solid);
      }

      .button--secondary:hover:not(:disabled) {
        background-color: var(--zeno-color-neutral-solid-hover);
      }

      .button--secondary:active:not(:disabled) {
        background-color: var(--zeno-color-neutral-solid-active);
      }

      /* Accent variant */
      .button--accent {
        background-color: var(--zeno-color-accent-solid);
        color: var(--zeno-color-accent-on-solid);
      }

      .button--accent:hover:not(:disabled) {
        background-color: var(--zeno-color-accent-solid-hover);
      }

      .button--accent:active:not(:disabled) {
        background-color: var(--zeno-color-accent-solid-active);
      }

      /* Ghost variant - Transparent */
      .button--ghost {
        background-color: transparent;
        color: var(--zeno-color-text-primary);
      }

      .button--ghost:hover:not(:disabled) {
        background-color: var(--zeno-color-background-hover);
      }

      .button--ghost:active:not(:disabled) {
        background-color: var(--zeno-color-background-active);
      }

      /* A pressed toggle button */
      .button[aria-pressed='true'] {
        background-color: var(--zeno-color-accent-subtle);
        color: var(--zeno-color-accent-text);
        box-shadow: inset 0 0 0 1px var(--zeno-color-accent-border);
      }

      /* Outline variant - Border only */
      .button--outline {
        background-color: transparent;
        color: var(--zeno-color-accent-text);
        /* An inset ring, so the outline never changes the button's size. */
        box-shadow: inset 0 0 0 var(--zeno-border-width-thin)
          var(--zeno-color-accent-solid);
      }

      .button--outline:hover:not(:disabled) {
        background-color: var(--zeno-color-accent-solid);
        color: var(--zeno-color-accent-on-solid);
      }

      /* Destructive variant - Danger actions */
      .button--destructive {
        background-color: var(--zeno-color-danger-solid);
        color: var(--zeno-color-danger-on-solid);
      }

      .button--destructive:hover:not(:disabled) {
        background-color: var(--zeno-color-danger-solid-hover);
      }

      .button--destructive:active:not(:disabled) {
        background-color: var(--zeno-color-danger-solid-active);
      }

      /* Content wrapper */
      .button__content {
        display: inline-flex;
        align-items: center;
        gap: var(--zeno-spacing-2);
      }

      /* Icons */
      .button__icon[hidden] {
        display: none;
      }

      .button__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.25em;
        height: 1.25em;
        flex-shrink: 0;
      }

      ::slotted(svg) {
        width: 100%;
        height: 100%;
      }

      /* Loading spinner */
      .button__spinner {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 1.25em;
        height: 1.25em;
      }

      .spinner {
        width: 100%;
        height: 100%;
        border: 2px solid transparent;
        border-top-color: currentColor;
        border-radius: 50%;
        animation: spin var(--zeno-motion-duration-2xl) linear infinite;
        animation-play-state: var(--zeno-motion-loop);
        animation-play-state: var(--zeno-motion-loop);
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ];

  @property({ reflect: true }) variant: ButtonVariant = 'primary';
  @property({ reflect: true }) size: ButtonSize = 'md';
  @property({ reflect: true }) type: ButtonType = 'button';
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** With `value`, the entry a submit button adds to the form it submits. */
  @property({ reflect: true }) name?: string;
  @property() value?: string;
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ type: Boolean, reflect: true, attribute: 'full-width' })
  fullWidth = false;
  @property({ type: Boolean, reflect: true, attribute: 'icon-only' }) iconOnly =
    false;
  @property() href?: string;
  @property() target?: string;
  @property() rel?: string;
  @property() download?: string;
  /**
   * The accessible name of the inner button or link. Use it for a button
   * whose content is only an icon. An `aria-label` on the element works too.
   */
  @property() label?: string;
  /**
   * For a button that shows or hides something, such as a filter panel:
   * sets `aria-expanded` on the inner button. Leave it unset otherwise.
   */
  @property({ converter: optionalBoolean }) expanded?: boolean;
  /**
   * For a toggle button: sets `aria-pressed` on the inner button. Leave it
   * unset for an ordinary button.
   */
  @property({ converter: optionalBoolean }) pressed?: boolean;

  @state() private formDisabled = false;
  @state() private hasPrefix = false;
  @state() private hasSuffix = false;

  @query('.button') private button!: HTMLButtonElement | HTMLAnchorElement;

  private internals = this.attachInternals();

  /** The form the button belongs to, if any. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  /** True when the element or an ancestor fieldset disables it. */
  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  // The native click event already crosses the shadow boundary, so the
  // element does not send one of its own.
  private handleClick(event: MouseEvent): void {
    if (this.isDisabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (this.href) return;
    const form = this.form;
    if (!form || this.type === 'button') return;
    // A native button acts on its form once the click has finished its
    // journey, so that any listener on the way can cancel the action.
    setTimeout(() => {
      if (event.defaultPrevented || !this.isConnected) return;
      if (this.type === 'reset') {
        form.reset();
      } else {
        this.submit(form);
      }
    });
  }

  private submit(form: HTMLFormElement): void {
    // A custom element cannot be passed to requestSubmit() as the submitter,
    // so its name and value ride along as a form value for this submit only.
    if (this.name) this.internals.setFormValue(this.value ?? '');
    try {
      form.requestSubmit();
    } finally {
      this.internals.setFormValue(null);
    }
  }

  private handleSlotChange(event: Event): void {
    const slot = event.target as HTMLSlotElement;
    const filled = slot.assignedNodes({ flatten: true }).length > 0;
    if (slot.name === 'prefix') this.hasPrefix = filled;
    if (slot.name === 'suffix') this.hasSuffix = filled;
  }

  /**
   * Updated lifecycle
   */
  protected override updated(changedProperties: PropertyValues): void {
    super.updated(changedProperties);

    // Apply ARIA attributes
    if (this.button) {
      this.applyAriaAttributes(this.button);

      if (this.loading) {
        this.button.setAttribute('aria-busy', 'true');
      } else {
        this.button.removeAttribute('aria-busy');
      }
    }
  }

  /**
   * Render the component
   */
  private get accessibleName(): string | undefined {
    return this.label || this.ariaLabel || undefined;
  }

  override render() {
    const classes = {
      button: true,
      [`button--${this.variant}`]: true,
      'button--loading': this.loading,
      'button--icon-only': this.iconOnly,
    };

    const isLink = !!this.href;

    return html`
      ${
        isLink
          ? html`
              <a
                part="base"
                class=${classMap(classes)}
                href=${ifDefined(this.href)}
                target=${ifDefined(this.target)}
                rel=${ifDefined(this.rel)}
                download=${ifDefined(this.download)}
                aria-label=${ifDefined(this.accessibleName)}
                aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
                tabindex=${ifDefined(this.isDisabled ? '-1' : undefined)}
                @click=${this.handleClick}
              >
                ${this.renderContent()}
              </a>
            `
          : html`
              <button
                part="base"
                class=${classMap(classes)}
                type="button"
                ?disabled=${this.isDisabled || this.loading}
                aria-label=${ifDefined(this.accessibleName)}
                aria-expanded=${ifDefined(ariaState(this.expanded))}
                aria-pressed=${ifDefined(ariaState(this.pressed))}
                @click=${this.handleClick}
              >
                ${this.renderContent()}
              </button>
            `
      }
    `;
  }

  /**
   * Render button content
   */
  private renderContent() {
    return html`
      <span class="button__content">
        <span
          part="prefix"
          class="button__icon button__prefix"
          ?hidden=${!this.hasPrefix}
        >
          <slot name="prefix" @slotchange=${this.handleSlotChange}></slot>
        </span>
        <slot></slot>
        <span
          part="suffix"
          class="button__icon button__suffix"
          ?hidden=${!this.hasSuffix}
        >
          <slot name="suffix" @slotchange=${this.handleSlotChange}></slot>
        </span>
      </span>
      ${
        this.loading
          ? html`
              <span class="button__spinner" aria-hidden="true">
                <span class="spinner"></span>
              </span>
            `
          : ''
      }
    `;
  }
}

/** Reads `expanded="false"` as false and a missing attribute as unset. */
function optionalBoolean(value: string | null): boolean | undefined {
  return value === null ? undefined : value !== 'false';
}

function ariaState(value: boolean | undefined): 'true' | 'false' | undefined {
  return value === undefined ? undefined : value ? 'true' : 'false';
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-button': ZenoButton;
  }
}
