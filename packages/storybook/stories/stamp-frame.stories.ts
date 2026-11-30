import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';

interface StampFrameArgs {
  inset: number;
  radius: number;
  footer: string;
}

const meta = {
  title: 'Elements/Stamp frame',
  render: args => html`
    <div style="max-width: 12rem">
      <zeno-stamp-frame inset=${args.inset} radius=${args.radius}>
        <div
          style="height: 100%; display: grid; place-items: center; background: var(--zeno-color-background-subtle); font-size: 2.5rem"
        >
          Z
        </div>
        ${
          args.footer
            ? html`<span slot="footer">${args.footer}</span>`
            : nothing
        }
      </zeno-stamp-frame>
    </div>
  `,
  args: { inset: 18, radius: 6, footer: 'Zeno · 0.50' },
} satisfies Meta<StampFrameArgs>;

export default meta;
type Story = StoryObj<StampFrameArgs>;

export const OnPaper: Story = {};
export const CutToTheEdge: Story = { args: { inset: 0, footer: '' } };
