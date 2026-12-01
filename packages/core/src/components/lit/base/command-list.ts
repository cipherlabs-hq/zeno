/**
 * The list inside zeno-command-menu and zeno-combobox: filtering, grouping,
 * the active option and the keys that move it.
 *
 * The text field keeps focus the whole time. The active option is marked by
 * `aria-activedescendant` on the field, which works because the field and the
 * list render into the same shadow root.
 */

import { css, html, nothing, type ReactiveController } from 'lit';
import type { ReactiveControllerHost } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  searchItems,
  type CommandGroup,
  type CommandItem,
} from '../../../lib/command-search.js';

export interface CommandListOptions {
  /** The items to search. */
  items: () => readonly CommandItem[];
  /** Runs when an item is chosen with Enter or a click. */
  onChoose: (item: CommandItem) => void;
  /** The value that shows a check mark, for a combobox. */
  selected?: () => string | undefined;
  /** Prefix for option ids, unique within the shadow root. */
  idPrefix: string;
}

const PAGE = 8;

export class CommandListController implements ReactiveController {
  query = '';
  activeValue: string | undefined;
  private groups: CommandGroup[] = [];
  private flat: CommandItem[] = [];

  constructor(
    private readonly host: ReactiveControllerHost & HTMLElement,
    private readonly options: CommandListOptions
  ) {
    host.addController(this);
  }

  hostUpdate(): void {
    this.refresh();
  }

  /** Re-runs the search. Keeps the active option when it is still listed. */
  refresh(): void {
    this.groups = searchItems(this.options.items(), this.query);
    this.flat = this.groups.flatMap(group => group.items);
    const enabled = this.flat.filter(item => !item.disabled);
    if (!enabled.some(item => item.value === this.activeValue)) {
      const selected = this.options.selected?.();
      const start =
        (!this.query && enabled.find(item => item.value === selected)) ||
        enabled[0];
      this.activeValue = start?.value;
    }
  }

  setQuery(query: string): void {
    this.query = query;
    // A new query starts at the best match.
    this.activeValue = undefined;
    this.refresh();
    this.host.requestUpdate();
  }

  get count(): number {
    return this.flat.length;
  }

  get activeItem(): CommandItem | undefined {
    return this.flat.find(item => item.value === this.activeValue);
  }

  get activeId(): string | undefined {
    const item = this.activeItem;
    return item ? this.optionId(item) : undefined;
  }

  optionId(item: CommandItem): string {
    return `${this.options.idPrefix}-${this.flat.indexOf(item)}`;
  }

  /**
   * Handles the keys that move through the list. Returns true when the key
   * was used, so the caller can stop it.
   */
  handleKey(event: KeyboardEvent): boolean {
    const enabled = this.flat.filter(item => !item.disabled);
    if (enabled.length === 0) return false;
    const index = enabled.findIndex(item => item.value === this.activeValue);
    let next: number | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = index + 1 >= enabled.length ? 0 : index + 1;
        break;
      case 'ArrowUp':
        next = index <= 0 ? enabled.length - 1 : index - 1;
        break;
      case 'Home':
        if (event.target instanceof HTMLInputElement && !event.ctrlKey)
          return false;
        next = 0;
        break;
      case 'End':
        if (event.target instanceof HTMLInputElement && !event.ctrlKey)
          return false;
        next = enabled.length - 1;
        break;
      case 'PageDown':
        next = Math.min(enabled.length - 1, index + PAGE);
        break;
      case 'PageUp':
        next = Math.max(0, index - PAGE);
        break;
      case 'Enter': {
        const item = this.activeItem;
        if (!item || item.disabled || event.isComposing) return false;
        this.options.onChoose(item);
        return true;
      }
      default:
        return false;
    }
    this.activeValue = enabled[next].value;
    this.host.requestUpdate();
    this.scrollActiveIntoView();
    return true;
  }

  private scrollActiveIntoView(): void {
    const id = this.activeId;
    void (
      this.host as unknown as { updateComplete: Promise<unknown> }
    ).updateComplete.then(() => {
      if (!id) return;
      this.host.shadowRoot
        ?.getElementById(id)
        ?.scrollIntoView({ block: 'nearest' });
    });
  }

  /** The listbox. `label` names it; `empty` shows when nothing matches. */
  render(label: string, empty: string) {
    const selected = this.options.selected?.();
    if (this.flat.length === 0) {
      return html`<div class="command__empty" part="empty" role="status">
        ${empty}
      </div>`;
    }
    return html`
      <div
        class="command__list"
        part="list"
        role="listbox"
        id="${this.options.idPrefix}-list"
        aria-label=${label}
      >
        ${this.groups.map((group, groupIndex) => {
          const headingId = `${this.options.idPrefix}-group-${groupIndex}`;
          const options = repeat(
            group.items,
            item => item.value,
            item => this.renderOption(item, item.value === selected)
          );
          return group.heading
            ? html`<div
                class="command__group"
                part="group"
                role="group"
                aria-labelledby=${headingId}
              >
                <div
                  class="command__heading"
                  part="group-heading"
                  id=${headingId}
                  aria-hidden="true"
                >
                  ${group.heading}
                </div>
                ${options}
              </div>`
            : options;
        })}
      </div>
    `;
  }

  private renderOption(item: CommandItem, isSelected: boolean) {
    const active = item.value === this.activeValue;
    return html`
      <div
        id=${this.optionId(item)}
        class=${classMap({
          command__option: true,
          'command__option--active': active,
        })}
        part=${active ? 'option option-active' : 'option'}
        role="option"
        aria-selected=${active ? 'true' : 'false'}
        aria-disabled=${item.disabled ? 'true' : nothing}
        @pointermove=${() => {
          if (!item.disabled && this.activeValue !== item.value) {
            this.activeValue = item.value;
            this.host.requestUpdate();
          }
        }}
        @pointerdown=${(event: PointerEvent) => event.preventDefault()}
        @click=${() => {
          if (!item.disabled) this.options.onChoose(item);
        }}
      >
        ${
          item.icon
            ? html`<zeno-icon
                class="command__icon"
                name=${item.icon}
                size="16"
              ></zeno-icon>`
            : nothing
        }
        <span class="command__text">
          <span class="command__label">${item.label}</span>
          ${
            item.description
              ? html`<span class="command__description"
                  >${item.description}</span
                >`
              : nothing
          }
        </span>
        ${
          item.shortcut?.length
            ? html`<span class="command__shortcut" aria-hidden="true">
                ${item.shortcut.map(key => html`<kbd>${key}</kbd>`)}
              </span>`
            : nothing
        }
        ${
          this.options.selected && isSelected
            ? html`<svg
                class="command__check"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <path
                  d="M3.5 8.5l3 3 6-7"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>`
            : nothing
        }
      </div>
    `;
  }
}

/** Styles for the list, shared by the command menu and the combobox. */
export const commandListStyles = css`
  .command__list {
    padding: var(--zeno-spacing-1);
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-padding-block: var(--zeno-spacing-1);
  }

  .command__group + .command__group,
  .command__option + .command__group {
    margin-top: var(--zeno-spacing-1);
    padding-top: var(--zeno-spacing-1);
    border-top: 1px solid var(--zeno-color-border-subtle);
  }

  .command__heading {
    padding: var(--zeno-spacing-2) var(--zeno-spacing-2) var(--zeno-spacing-1);
    color: var(--zeno-color-text-tertiary);
    font-size: var(--zeno-font-size-xs);
    font-weight: var(--zeno-font-weight-medium);
    line-height: var(--zeno-font-line-height-tight);
  }

  .command__option {
    display: flex;
    align-items: center;
    gap: var(--zeno-spacing-2);
    min-height: 2.25rem;
    padding: var(--zeno-spacing-1) var(--zeno-spacing-2);
    border-radius: var(--zeno-radius-sm);
    color: var(--zeno-color-text-primary);
    font-size: var(--zeno-font-size-sm);
    line-height: var(--zeno-font-line-height-snug);
    cursor: pointer;
    user-select: none;
    /* The highlight arrives at once and leaves over a short fade. */
    transition: background-color var(--zeno-motion-duration-sm)
      var(--zeno-motion-easing-out);
  }

  .command__option--active {
    background: var(--zeno-color-background-hover);
    transition-duration: var(--zeno-motion-duration-instant);
  }

  .command__option[aria-disabled='true'] {
    color: var(--zeno-color-text-disabled);
    cursor: not-allowed;
  }

  .command__icon {
    flex-shrink: 0;
    color: var(--zeno-color-text-secondary);
  }

  .command__text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .command__label,
  .command__description {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .command__description {
    color: var(--zeno-color-text-secondary);
    font-size: var(--zeno-font-size-xs);
  }

  .command__shortcut {
    display: inline-flex;
    gap: var(--zeno-spacing-1);
    margin-inline-start: auto;
  }

  kbd {
    min-width: 1.25rem;
    padding: 0 var(--zeno-spacing-1);
    border-radius: var(--zeno-radius-xs);
    box-shadow: inset 0 0 0 1px var(--zeno-color-border-default);
    color: var(--zeno-color-text-secondary);
    font-family: var(--zeno-font-family-sans);
    font-size: var(--zeno-font-size-2xs);
    line-height: 1.25rem;
    text-align: center;
  }

  .command__check {
    flex-shrink: 0;
    width: 1rem;
    height: 1rem;
    margin-inline-start: auto;
    color: var(--zeno-color-accent-text);
  }

  .command__empty {
    padding: var(--zeno-spacing-6) var(--zeno-spacing-4);
    color: var(--zeno-color-text-secondary);
    font-size: var(--zeno-font-size-sm);
    text-align: center;
  }

  @media (forced-colors: active) {
    .command__option--active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
