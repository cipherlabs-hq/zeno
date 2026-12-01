import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

interface PostmarkArgs {
  top: string;
  bottom: string;
  center: string;
  cancelLines: boolean;
  label: string;
}

const meta = {
  title: 'Elements/Postmark',
  render: args => html`
    <zeno-postmark
      top=${args.top}
      bottom=${args.bottom}
      center=${args.center}
      label=${args.label}
      ?cancel-lines=${args.cancelLines}
    ></zeno-postmark>
  `,
  args: {
    top: 'Lisbon · Portugal',
    bottom: 'Jun 14 · 2027',
    center: 'No. 12',
    cancelLines: false,
    label: '',
  },
} satisfies Meta<PostmarkArgs>;

export default meta;
type Story = StoryObj<PostmarkArgs>;

export const Ring: Story = {};
export const WithCancelLines: Story = { args: { cancelLines: true } };
export const AsAnImage: Story = {
  args: { label: 'Postmarked in Lisbon on 14 June 2027' },
};
