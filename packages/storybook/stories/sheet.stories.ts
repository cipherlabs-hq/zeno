import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import type { SheetPlacement } from '@usezeno/core/sheet';

interface Args {
  placement: SheetPlacement;
  snapPoints: string;
  open: boolean;
}

const meta = {
  title: 'Elements/Sheet',
  argTypes: {
    placement: { control: 'select', options: ['auto', 'bottom', 'end'] },
  },
  render: args => html`
    <zeno-button
      variant="outline"
      @click=${(event: Event) =>
        (
          (event.target as HTMLElement).nextElementSibling as HTMLElement & {
            show(): void;
          }
        ).show()}
      >Open guest</zeno-button
    >
    <zeno-sheet
      heading="Maya Johnson"
      placement=${args.placement}
      snap-points=${args.snapPoints}
      ?open=${args.open}
    >
      <dl
        style="display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; margin: 0"
      >
        <dt style="color: var(--zeno-color-text-secondary)">RSVP</dt>
        <dd style="margin: 0">Going · party of 2</dd>
        <dt style="color: var(--zeno-color-text-secondary)">Table</dt>
        <dd style="margin: 0">Table 5</dd>
        <dt style="color: var(--zeno-color-text-secondary)">Replied</dt>
        <dd style="margin: 0">By text, 14 June</dd>
        <dt style="color: var(--zeno-color-text-secondary)">Phone</dt>
        <dd style="margin: 0; font-variant-numeric: tabular-nums">
          (310) 555-0142
        </dd>
      </dl>
      <zeno-button slot="footer" variant="ghost">Message</zeno-button>
      <zeno-button slot="footer">Check in</zeno-button>
    </zeno-sheet>
  `,
  args: { placement: 'auto', snapPoints: '', open: false },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Basic: Story = {};
export const OpenSidePanel: Story = { args: { placement: 'end', open: true } };
export const OpenBottomSheet: Story = {
  args: { placement: 'bottom', open: true, snapPoints: '0.45, 0.9' },
};

const guests = [
  { name: 'Maya Johnson', rsvp: 'Going · party of 2', table: 'Table 5' },
  { name: 'Jordan Ellis', rsvp: 'Pending', table: 'Not seated' },
  { name: 'Ama Mensah', rsvp: 'Going · party of 3', table: 'Table 2' },
  { name: 'Sofia Reyes', rsvp: "Can't go", table: 'Not seated' },
  { name: 'James Carter', rsvp: 'Going · party of 1', table: 'Table 5' },
];

type PeekSheet = HTMLElement & { heading: string; open: boolean };

/**
 * Peek: the list stays usable beside the panel. Arrow up and down the list;
 * the panel follows the selection without taking focus. Escape closes it.
 */
export const PeekBesideAList: Story = {
  render: () => {
    const select = (index: number, root: HTMLElement) => {
      const guest = guests[index];
      const sheet = root.querySelector<PeekSheet>('zeno-sheet')!;
      sheet.heading = guest.name;
      root.querySelector('#rsvp')!.textContent = guest.rsvp;
      root.querySelector('#table')!.textContent = guest.table;
      root
        .querySelectorAll('[role="option"]')
        .forEach((row, at) =>
          row.setAttribute('aria-selected', String(at === index))
        );
      sheet.open = true;
    };
    const onKey = (event: KeyboardEvent) => {
      const list = event.currentTarget as HTMLElement;
      const rows = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
      const at = rows.indexOf(document.activeElement as HTMLElement);
      const next =
        event.key === 'ArrowDown'
          ? Math.min(rows.length - 1, at + 1)
          : event.key === 'ArrowUp'
            ? Math.max(0, at - 1)
            : -1;
      if (next < 0) return;
      event.preventDefault();
      rows[next].focus();
      select(next, list.parentElement!);
    };
    return html`
      <div>
        <div
          role="listbox"
          aria-label="Guests"
          style="max-width: 28rem; border-top: 1px solid var(--zeno-color-border-subtle)"
          @keydown=${onKey}
        >
          ${guests.map(
            (guest, index) => html`
              <div
                role="option"
                tabindex="0"
                aria-selected="false"
                style="display: flex; justify-content: space-between; height: 36px; align-items: center; padding: 0 8px; border-bottom: 1px solid var(--zeno-color-border-subtle); cursor: pointer"
                @click=${(event: Event) =>
                  select(
                    index,
                    (event.currentTarget as HTMLElement).parentElement!
                      .parentElement!
                  )}
              >
                <span>${guest.name}</span>
                <span style="color: var(--zeno-color-text-secondary)"
                  >${guest.rsvp.split(' ·')[0]}</span
                >
              </div>
            `
          )}
        </div>
        <zeno-sheet peek heading="Maya Johnson">
          <dl
            style="display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; margin: 0"
          >
            <dt style="color: var(--zeno-color-text-secondary)">RSVP</dt>
            <dd id="rsvp" style="margin: 0">Going · party of 2</dd>
            <dt style="color: var(--zeno-color-text-secondary)">Table</dt>
            <dd id="table" style="margin: 0">Table 5</dd>
          </dl>
          <zeno-button slot="footer">Check in</zeno-button>
        </zeno-sheet>
      </div>
    `;
  },
};
