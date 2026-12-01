import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

// Checkbox, radio and switch at each size, next to a button and a field of the
// same size, so the control-height scale can be compared across registers
// (the Register toolbar: none, app or editorial).

const meta = {
  title: 'Foundations/Selection controls',
  render: () => html`
    <div
      style="display: grid; grid-template-columns: auto auto auto auto; gap: 16px 24px; align-items: center"
    >
      ${(['sm', 'md', 'lg'] as const).map(
        size => html`
          <zeno-button size=${size === 'lg' ? 'xl' : size}>Save</zeno-button>
          <zeno-checkbox
            size=${size}
            checked
            label="Text guests"
          ></zeno-checkbox>
          <zeno-radio
            size=${size}
            checked
            value=${size}
            label="Plus-one"
          ></zeno-radio>
          <zeno-switch size=${size} checked label="Reminders"></zeno-switch>
        `
      )}
    </div>
  `,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Sizes: Story = {};
