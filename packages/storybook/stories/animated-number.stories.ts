import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

interface Args {
  value: number;
}

const meta = {
  title: 'Elements/Animated number',
  render: args => html`
    <div style="display: flex; gap: 2.5rem; align-items: baseline">
      <div>
        <div
          style="color: var(--zeno-color-text-secondary); font-size: 0.8125rem"
        >
          Going
        </div>
        <zeno-animated-number
          style="font-size: 2.5rem; font-weight: 500"
          .value=${args.value}
        ></zeno-animated-number>
      </div>
      <div>
        <div
          style="color: var(--zeno-color-text-secondary); font-size: 0.8125rem"
        >
          Collected
        </div>
        <zeno-animated-number
          style="font-size: 2.5rem; font-weight: 500"
          .value=${args.value * 79}
          .format=${{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        ></zeno-animated-number>
      </div>
    </div>
    <p style="color: var(--zeno-color-text-secondary)">
      Change the value in Controls to see the digits roll.
    </p>
  `,
  args: { value: 34 },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Counts: Story = {};
