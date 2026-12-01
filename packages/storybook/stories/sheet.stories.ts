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
