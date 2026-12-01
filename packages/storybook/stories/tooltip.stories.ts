import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

interface Args {
  delay: number;
}

const tools = ['Bold', 'Italic', 'Underline', 'Link', 'Quote'];

const meta = {
  title: 'Elements/Tooltip',
  render: args => html`
    <p style="color: var(--zeno-color-text-secondary)">
      The first tooltip waits ${args.delay}ms. Move along the row and the others
      show at once, with no entrance.
    </p>
    <div style="display: flex; gap: 4px; padding: 3rem 0">
      ${tools.map(
        tool => html`
          <zeno-tooltip content=${tool} delay=${args.delay}>
            <zeno-button variant="ghost" size="sm">${tool[0]}</zeno-button>
          </zeno-tooltip>
        `
      )}
    </div>
  `,
  args: { delay: 400 },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const DelayGroup: Story = {};
