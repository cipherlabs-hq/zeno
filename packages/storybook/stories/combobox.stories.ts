import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import type { CommandItem } from '@usezeno/core/combobox';

const tables: CommandItem[] = [
  {
    value: 't1',
    label: 'Table 1',
    group: 'Family',
    description: '8 of 10 seats taken',
  },
  {
    value: 't2',
    label: 'Table 2',
    group: 'Family',
    description: '10 of 10 seats taken',
    disabled: true,
  },
  {
    value: 't3',
    label: 'Table 3',
    group: 'Family',
    description: '6 of 10 seats taken',
  },
  {
    value: 't5',
    label: 'Table 5',
    group: 'Friends',
    description: '4 of 8 seats taken',
  },
  {
    value: 't6',
    label: 'Table 6',
    group: 'Friends',
    description: '0 of 8 seats taken',
  },
  {
    value: 'sweet',
    label: 'Sweetheart table',
    description: '2 of 2 seats taken',
    keywords: ['couple'],
  },
];

interface Args {
  label: string;
  value: string;
}

const meta = {
  title: 'Elements/Combobox',
  render: args => html`
    <div style="max-width: 20rem; padding-bottom: 20rem">
      <zeno-combobox
        label=${args.label}
        placeholder="Seat at…"
        .options=${tables}
        .value=${args.value}
      ></zeno-combobox>
    </div>
  `,
  args: { label: 'Table', value: '' },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Basic: Story = {};
export const WithValue: Story = { args: { value: 't5' } };
