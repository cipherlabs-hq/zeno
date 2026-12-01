import { html, css, nothing, type PropertyValues } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { ZenoElement } from '../base/zeno-element.js';
import {
  CommandListController,
  commandListStyles,
} from '../base/command-list.js';
import { lockScroll } from '../base/scroll-lock.js';
import type { CommandItem } from '../../../lib/command-search.js';

export type { CommandGroup, CommandItem } from '../../../lib/command-search.js';
// Elements this one renders, so that importing it alone is enough.
import '../icon/zeno-icon.js';

const IS_MAC =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** True when the event is the hotkey, written like `mod+k` or `shift+/`. */
function matchesHotkey(event: KeyboardEvent, hotkey: string): boolean {
  const parts = hotkey.toLowerCase().split('+');
  const key = parts.pop();
  if (!key || event.key.toLowerCase() !== key) return false;
  const wants = new Set(parts);
  const mod = IS_MAC ? event.metaKey : event.ctrlKey;
  if (wants.has('mod') !== mod) return false;
  if (!wants.has('mod')) {
    if (wants.has('meta') !== event.metaKey) return false;
    if (wants.has('ctrl') !== event.ctrlKey) return false;
  }
  if (wants.has('shift') !== event.shiftKey) return false;
  if (wants.has('alt') !== event.altKey) return false;
  return true;
}

/**
 * A command menu: a search field over a list of commands, opened with ⌘K
 * (Ctrl+K elsewhere). Typing filters the list with fuzzy matching, the arrow
 * keys move through it and Enter runs the highlighted command. Built on a
 * native modal `<dialog>`.
 *
 * Commands are data (`items`), so a framework passes an array. Each item can
 * have a group, keywords, a description, an icon and a shortcut to show.
 *
 * @fires {CustomEvent<{ item: CommandItem }>} select - A command was chosen. The menu closes unless `keep-open` is set or the event is cancelled.
 * @fires {CustomEvent<{ query: string }>} search - The search text changed.
 * @fires {CustomEvent} open - The menu opened.
 * @fires {CustomEvent} close - The menu closed.
 * @csspart base - The dialog element.
 * @csspart search - The row that holds the search field.
 * @csspart input - The search field.
 * @csspart list - The listbox.
 * @csspart group - A group of options.
 * @csspart group-heading - A group's heading.
 * @csspart option - An option. The highlighted one also has `option-active`.
 * @csspart empty - The text shown when nothing matches.
 * @csspart footer - The hint row under the list.
 */
@customElement('zeno-command-menu')
export class ZenoCommandMenu extends ZenoElement {
  static override styles = [
    ZenoElement.baseStyles,
    commandListStyles,
    css`
      :host {
        --command-menu-width: 40rem;
        --command-menu-max-height: min(26rem, 60dvh);

        display: contents;
      }

      dialog {
        position: fixed;
        inset: 12dvh 0 auto;
        width: min(var(--command-menu-width), calc(100vw - 2rem));
        max-width: none;
        max-height: none;
        margin: 0 auto;
        padding: 0;
        border: 0;
        border-radius: var(--zeno-radius-lg);
        overflow: hidden;
        background: var(--zeno-color-background-surface);
        box-shadow:
          inset 0 0 0 1px var(--zeno-color-border-subtle),
          var(--zeno-shadow-xl);
        color: var(--zeno-color-text-primary);
        opacity: 0;
        transform: translateY(calc(-4px * var(--zeno-motion-travel)))
          scale(calc(1 - 0.02 * var(--zeno-motion-travel)));
        transform-origin: top center;
        /* Out: quick and accelerating. */
        transition:
          opacity var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
          transform var(--zeno-motion-duration-sm) var(--zeno-motion-easing-in),
          overlay var(--zeno-motion-duration-sm) allow-discrete,
          display var(--zeno-motion-duration-sm) allow-discrete;
      }

      dialog[open] {
        display: flex;
        flex-direction: column;
        opacity: 1;
        transform: none;
        /* In: a little longer, decelerating. */
        transition-duration: var(--zeno-motion-duration-md);
        transition-timing-function: var(--zeno-motion-easing-out-strong);
      }

      @starting-style {
        dialog[open] {
          opacity: 0;
          transform: translateY(calc(-4px * var(--zeno-motion-travel)))
            scale(calc(1 - 0.02 * var(--zeno-motion-travel)));
        }
      }

      dialog::backdrop {
        background: var(--zeno-color-background-scrim);
        opacity: 0;
        transition:
          opacity var(--zeno-motion-duration-sm) var(--zeno-motion-easing-out),
          overlay var(--zeno-motion-duration-sm) allow-discrete,
          display var(--zeno-motion-duration-sm) allow-discrete;
      }

      dialog[open]::backdrop {
        opacity: 1;
      }

      @starting-style {
        dialog[open]::backdrop {
          opacity: 0;
        }
      }

      .search {
        display: flex;
        align-items: center;
        gap: var(--zeno-spacing-2);
        padding: 0 var(--zeno-spacing-4);
        border-bottom: 1px solid var(--zeno-color-border-subtle);
        color: var(--zeno-color-text-tertiary);
      }

      .search input {
        flex: 1;
        min-width: 0;
        height: 3rem;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--zeno-color-text-primary);
        font: inherit;
        font-size: var(--zeno-font-size-md);
        outline: none;
      }

      .search input::placeholder {
        color: var(--zeno-color-text-placeholder);
      }

      .command__list,
      .command__empty {
        max-height: var(--command-menu-max-height);
      }

      .footer {
        display: flex;
        gap: var(--zeno-spacing-4);
        padding: var(--zeno-spacing-2) var(--zeno-spacing-4);
        border-top: 1px solid var(--zeno-color-border-subtle);
        color: var(--zeno-color-text-tertiary);
        font-size: var(--zeno-font-size-xs);
      }

      .footer[hidden] {
        display: none;
      }

      .footer span {
        display: inline-flex;
        align-items: center;
        gap: var(--zeno-spacing-1);
      }

      @media (forced-colors: active) {
        dialog {
          border: 1px solid CanvasText;
        }
      }
    `,
  ];

  /** The commands. */
  @property({ type: Array }) items: CommandItem[] = [];

  /** Whether the menu is showing. */
  @property({ type: Boolean, reflect: true }) open = false;

  /**
   * The key that opens and closes the menu from anywhere on the page, such
   * as `mod+k` (⌘K on a Mac, Ctrl+K elsewhere). An empty string turns it off.
   */
  @property() hotkey = 'mod+k';

  @property() placeholder = 'Type a command or search…';

  /** The name of the menu for assistive technology. */
  @property() label = 'Command menu';

  /** Shown when nothing matches. */
  @property({ attribute: 'empty-text' }) emptyText = 'No results';

  /** Keeps the menu open after a command is chosen. */
  @property({ type: Boolean, attribute: 'keep-open' }) keepOpen = false;

  /** Hides the row of key hints under the list. */
  @property({ type: Boolean, attribute: 'no-footer' }) noFooter = false;

  @query('dialog') private dialog!: HTMLDialogElement;
  @query('input') private input!: HTMLInputElement;

  private list = new CommandListController(this, {
    items: () => this.items,
    onChoose: item => this.choose(item),
    idPrefix: 'command',
  });

  private releaseScroll?: () => void;

  /** The search text. */
  get query(): string {
    return this.list.query;
  }

  set query(value: string) {
    this.list.setQuery(value);
  }

  show(): void {
    this.open = true;
  }

  close(): void {
    this.open = false;
  }

  toggle(): void {
    this.open = !this.open;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('keydown', this.handleHotkey);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleHotkey);
    if (this.dialog?.open) this.dialog.close();
    this.releaseScroll?.();
    this.releaseScroll = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!changed.has('open')) return;
    if (this.open && !this.dialog.open) {
      this.dialog.showModal();
      this.releaseScroll ??= lockScroll();
      this.input.focus();
      this.emitEvent('open');
    } else if (!this.open && this.dialog.open) {
      this.dialog.close();
    }
  }

  override render() {
    const hasResults = this.list.count > 0;
    return html`
      <dialog
        part="base"
        aria-label=${this.label}
        @cancel=${this.handleCancel}
        @close=${this.handleNativeClose}
        @click=${this.handleBackdropClick}
      >
        <div class="search" part="search">
          <zeno-icon name="search" size="16"></zeno-icon>
          <input
            part="input"
            type="text"
            role="combobox"
            aria-expanded=${hasResults ? 'true' : 'false'}
            aria-controls=${hasResults ? 'command-list' : nothing}
            aria-activedescendant=${this.list.activeId ?? nothing}
            aria-autocomplete="list"
            aria-label=${this.placeholder}
            placeholder=${this.placeholder}
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            .value=${live(this.list.query)}
            @input=${this.handleInput}
            @keydown=${this.handleKeyDown}
          />
        </div>
        ${this.list.render(this.label, this.emptyText)}
        <div class="footer" part="footer" ?hidden=${this.noFooter}>
          <span><kbd>↑</kbd><kbd>↓</kbd> to move</span>
          <span><kbd>↵</kbd> to choose</span>
          <span><kbd>esc</kbd> to close</span>
        </div>
      </dialog>
    `;
  }

  private choose(item: CommandItem): void {
    const allowed = this.emitEvent('select', { item }, { cancelable: true });
    if (allowed && !this.keepOpen) this.close();
  }

  private handleInput(event: Event): void {
    this.list.setQuery((event.target as HTMLInputElement).value);
    this.emitEvent('search', { query: this.list.query });
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (this.list.handleKey(event)) {
      event.preventDefault();
    }
  }

  private handleHotkey = (event: KeyboardEvent): void => {
    if (!this.hotkey || event.defaultPrevented) return;
    if (matchesHotkey(event, this.hotkey)) {
      event.preventDefault();
      this.toggle();
    }
  };

  private handleCancel(event: Event): void {
    // Escape: clear the search first, then close.
    event.preventDefault();
    if (this.list.query) {
      this.list.setQuery('');
    } else {
      this.close();
    }
  }

  private handleNativeClose(): void {
    // The next opening starts with an empty search.
    this.list.setQuery('');
    this.releaseScroll?.();
    this.releaseScroll = undefined;
    this.open = false;
    this.emitEvent('close');
  }

  private handleBackdropClick(event: MouseEvent): void {
    if (event.target === this.dialog) {
      const box = this.dialog.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (!inside) this.close();
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'zeno-command-menu': ZenoCommandMenu;
  }
}
