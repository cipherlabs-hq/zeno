import { html, css, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { live } from 'lit/directives/live.js';
import { ZenoElement } from '../base/zeno-element.js';
import { FormFieldMixin, formFieldStyles } from '../mixins/form-field.js';
import { AnchoredPopover } from '../base/anchored-popover.js';
import {
  CommandListController,
  commandListStyles,
} from '../base/command-list.js';
import type { CommandItem } from '../../../lib/command-search.js';

export type { CommandGroup, CommandItem } from '../../../lib/command-search.js';
// Elements this one renders, so that importing it alone is enough.
import '../icon/zeno-icon.js';

/**
 * A text field that filters a list of options as you type, and takes its
 * value from the option you choose. Use it in place of `zeno-select` when
 * the list is long enough that people would rather type than scroll.
 *
 * It shares its search with `zeno-command-menu`: fuzzy matching on the
 * label and keywords, groups, and the same keys. Inside a form it submits the
 * chosen option's `value`.
 *
 * @fires {CustomEvent<{ value: string; item: CommandItem | undefined }>} change - An option was chosen, or the field was cleared.
 * @fires {CustomEvent<{ value: string; item: CommandItem | undefined }>} input - Same as change; sent first, as a native control does.
 * @fires {CustomEvent<{ query: string }>} search - The text in the field changed.
 * @csspart base - The field.
 * @csspart input - The text field.
 * @csspart toggle - The button that opens the list.
 * @csspart popover - The floating list.
 * @csspart list - The listbox.
 * @csspart group - A group of options.
 * @csspart group-heading - A group's heading.
 * @csspart option - An option. The highlighted one also has `option-active`.
 * @csspart empty - The text shown when nothing matches.
 */
@customElement('zeno-combobox')
export class ZenoCombobox extends FormFieldMixin(ZenoElement) {
  static override styles = [
    ZenoElement.baseStyles,
    formFieldStyles,
    commandListStyles,
    css`
      :host {
        --combobox-height: var(--zeno-size-control-md);
        --combobox-max-height: 18rem;

        display: block;
      }

      .field {
        position: relative;
        display: flex;
        align-items: center;
        height: var(--combobox-height);
        border-radius: var(--zeno-radius-md);
        background: var(--zeno-color-background-surface);
        box-shadow: inset 0 0 0 1px var(--zeno-color-border-control);
        transition: box-shadow var(--zeno-motion-duration-sm)
          var(--zeno-motion-easing-out);
      }

      .field:hover {
        box-shadow: inset 0 0 0 1px var(--zeno-color-border-control-hover);
        transition-duration: var(--zeno-motion-duration-instant);
      }

      .field:focus-within {
        outline: var(--zeno-focus-ring-width) solid var(--zeno-color-focus-ring);
        outline-offset: var(--zeno-focus-ring-offset);
      }

      .field--invalid {
        box-shadow: inset 0 0 0 1px var(--zeno-color-border-invalid);
      }

      .field--disabled {
        background: var(--zeno-color-background-disabled);
        box-shadow: inset 0 0 0 1px var(--zeno-color-border-disabled);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0 var(--zeno-spacing-3);
        border: 0;
        background: transparent;
        color: var(--zeno-color-text-primary);
        font: inherit;
        font-size: max(
          var(--zeno-font-size-sm),
          var(--zeno-font-size-field-min)
        );
        outline: none;
      }

      input::placeholder {
        color: var(--zeno-color-text-placeholder);
      }

      input:disabled {
        color: var(--zeno-color-text-disabled);
        cursor: not-allowed;
      }

      .toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--zeno-color-text-tertiary);
        cursor: pointer;
      }

      .toggle zeno-icon {
        transition: transform var(--zeno-motion-duration-sm)
          var(--zeno-motion-easing-out);
      }

      .field--open .toggle zeno-icon {
        transform: rotate(180deg);
      }

      .popover {
        inset: auto;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: var(--zeno-radius-md);
        overflow: hidden;
        background: var(--zeno-color-background-surface);
        box-shadow:
          inset 0 0 0 1px var(--zeno-color-border-subtle),
          var(--zeno-shadow-md);
        color: var(--zeno-color-text-primary);
        font-family: var(--zeno-font-family-sans);
        opacity: 0;
        transform: translateY(calc(-4px * var(--zeno-motion-travel)))
          scale(calc(1 - 0.04 * var(--zeno-motion-travel)));
        transform-origin: top center;
        transition:
          opacity var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
          transform var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
          overlay var(--zeno-motion-duration-sm) allow-discrete,
          display var(--zeno-motion-duration-sm) allow-discrete;
      }

      .popover:popover-open,
      .popover--open {
        opacity: 1;
        transform: none;
        transition-duration: var(--zeno-motion-duration-md);
        transition-timing-function: var(--zeno-motion-easing-out-strong);
      }

      @starting-style {
        .popover:popover-open {
          opacity: 0;
          transform: translateY(calc(-4px * var(--zeno-motion-travel)))
            scale(calc(1 - 0.04 * var(--zeno-motion-travel)));
        }
      }

      .command__list,
      .command__empty {
        max-height: min(
          var(--combobox-max-height),
          var(--combobox-available-height, var(--combobox-max-height))
        );
      }

      @media (forced-colors: active) {
        .popover {
          border: 1px solid CanvasText;
        }
      }
    `,
  ];

  /** The options. */
  @property({ type: Array }) options: CommandItem[] = [];

  @property() placeholder = 'Search…';

  /** Shown when nothing matches. */
  @property({ attribute: 'empty-text' }) emptyText = 'No matches';

  @state() private isOpen = false;

  @query('input') private inputField!: HTMLInputElement;
  @query('.popover') private listPopover!: HTMLElement;
  @query('.field') private field!: HTMLElement;

  private list = new CommandListController(this, {
    items: () => this.options,
    onChoose: item => this.choose(item),
    selected: () => this.selectedValue || undefined,
    idPrefix: 'option',
  });

  private overlay = new AnchoredPopover(this, {
    anchor: () => this.field,
    popover: () => this.listPopover,
    onOutsidePress: () => this.closeList(true),
    matchWidth: true,
    heightProperty: '--combobox-available-height',
  });

  /** The text in the field while it differs from the chosen label. */
  @state() private typed: string | undefined;

  constructor() {
    super();
    this.addEventListener('focusout', () => {
      this.closeList(true);
      this.markTouched();
    });
  }

  /** The option whose value is the current value. */
  get selectedItem(): CommandItem | undefined {
    return this.options.find(option => option.value === this.selectedValue);
  }

  private get selectedValue(): string {
    return String(this.value ?? '');
  }

  override focus(options?: FocusOptions): void {
    this.inputField?.focus(options);
  }

  override blur(): void {
    this.inputField?.blur();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.isOpen = false;
    this.overlay.hide();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (changed.has('isOpen')) {
      if (this.isOpen) {
        this.overlay.show();
      } else {
        this.overlay.hide();
      }
    }
  }

  protected override validationAnchor(): HTMLElement | undefined {
    return this.inputField ?? undefined;
  }

  protected override activateFromLabel(): void {
    this.inputField?.focus();
  }

  protected override valueMissingMessage(): string {
    return 'Please choose an item in the list.';
  }

  override render() {
    const shown = this.typed ?? this.selectedItem?.label ?? '';
    const name =
      this.accessibleLabel ?? (this.label ? undefined : this.placeholder);
    const fieldClasses = {
      field: true,
      'field--open': this.isOpen,
      'field--invalid': this.invalid,
      'field--disabled': this.isDisabled,
    };
    return html`
      ${this.renderFieldLabel('control')}
      <div class=${classMap(fieldClasses)} part="base">
        <input
          id="control"
          part="input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded=${this.isOpen && this.list.count > 0 ? 'true' : 'false'}
          aria-controls=${this.list.count > 0 ? 'option-list' : nothing}
          aria-activedescendant=${
            this.isOpen ? (this.list.activeId ?? nothing) : nothing
          }
          aria-label=${name ?? nothing}
          aria-describedby=${this.describedBy ?? nothing}
          aria-required=${this.required ? 'true' : 'false'}
          aria-invalid=${this.invalid ? 'true' : 'false'}
          autocomplete="off"
          spellcheck="false"
          placeholder=${this.placeholder}
          ?disabled=${this.isDisabled}
          ?readonly=${this.readonly}
          .value=${live(shown)}
          @input=${this.handleInput}
          @keydown=${this.handleKeyDown}
          @click=${() => this.openList()}
        />
        <button
          class="toggle"
          part="toggle"
          type="button"
          tabindex="-1"
          aria-label="Show options"
          ?disabled=${this.isDisabled || this.readonly}
          @pointerdown=${(event: PointerEvent) => event.preventDefault()}
          @click=${this.handleToggle}
        >
          <zeno-icon name="chevron-down" size="16"></zeno-icon>
        </button>
      </div>
      <div
        class=${classMap({ popover: true, 'popover--open': this.isOpen })}
        part="popover"
        popover="manual"
      >
        ${this.list.render(this.label ?? 'Options', this.emptyText)}
      </div>
      ${this.renderFieldError()}
    `;
  }

  private openList(): void {
    if (this.isDisabled || this.readonly || this.isOpen) return;
    this.list.setQuery('');
    this.isOpen = true;
  }

  /** Closes the list. `revert` puts the chosen label back in the field. */
  private closeList(revert: boolean): void {
    if (revert && this.typed !== undefined) {
      // An emptied field clears the value; any other unfinished text goes.
      if (this.typed.trim() === '' && this.selectedValue) {
        this.commit('');
      }
      this.typed = undefined;
    }
    this.isOpen = false;
  }

  private choose(item: CommandItem): void {
    this.typed = undefined;
    this.commit(item.value);
    this.isOpen = false;
    this.inputField?.focus();
  }

  private commit(value: string): void {
    if (value === this.selectedValue) return;
    this.value = value;
    this.markDirty();
    const detail = { value, item: this.selectedItem };
    this.emitValueEvent('input', detail);
    this.emitValueEvent('change', detail);
  }

  private handleInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.typed = text;
    this.list.setQuery(text);
    this.isOpen = true;
    this.emitEvent('search', { query: text });
  }

  private handleToggle(): void {
    if (this.isOpen) {
      this.closeList(true);
    } else {
      this.openList();
      this.inputField?.focus();
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled || this.readonly) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!this.isOpen) {
          event.preventDefault();
          this.openList();
          return;
        }
        break;
      case 'Escape':
        if (this.isOpen) {
          event.preventDefault();
          event.stopPropagation();
          this.closeList(true);
        } else if (this.selectedValue) {
          event.preventDefault();
          this.commit('');
        }
        return;
      case 'Tab':
        this.closeList(true);
        return;
      case 'Enter':
        if (!this.isOpen) return;
        break;
      default:
        break;
    }
    if (this.isOpen && this.list.handleKey(event)) {
      event.preventDefault();
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-combobox': ZenoCombobox;
  }
}
