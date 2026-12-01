import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '@usezeno/icons/element';
import { iconNames, type IconName } from '@usezeno/icons';
import { LUCIDE_TO_ZENO } from '@usezeno/icons/lucide-map';

interface IconArgs {
  name: IconName;
  size: string;
  active: boolean;
  label: string;
}

const replaces = (name: string) =>
  Object.entries(LUCIDE_TO_ZENO)
    .filter(([, v]) => v.icon === name)
    .map(([lucide]) => lucide)
    .join(', ');

const meta = {
  title: 'Foundations/Icons',
  component: 'zeno-postal-icon',
  render: args => html`
    <zeno-postal-icon
      name=${args.name}
      size=${args.size}
      ?active=${args.active}
      label=${args.label}
    ></zeno-postal-icon>
  `,
  argTypes: {
    name: { control: 'select', options: [...iconNames] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', '48px'] },
  },
  args: { name: 'envelope', size: '48px', active: false, label: '' },
} satisfies Meta<IconArgs>;

export default meta;
type Story = StoryObj<IconArgs>;

export const Playground: Story = {};

/** Every icon at 24px with 16 and 20 beside it, and the lucide names it replaces. */
export const Grid: Story = {
  render: () => html`
    <style>
      .zi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
        gap: var(--zeno-spacing-2);
      }
      .zi-cell {
        border: 1px solid var(--zeno-color-border-subtle);
        border-radius: var(--zeno-radius-md, 6px);
        padding: var(--zeno-spacing-3);
        display: grid;
        gap: var(--zeno-spacing-2);
      }
      .zi-sizes {
        display: flex;
        align-items: end;
        gap: var(--zeno-spacing-3);
      }
      .zi-name {
        font-family: var(--zeno-font-family-mono, monospace);
        font-size: var(--zeno-font-size-xs);
      }
      .zi-from {
        font-size: var(--zeno-font-size-2xs, 11px);
        color: var(--zeno-color-text-tertiary);
        min-height: 1em;
      }
    </style>
    <div class="zi-grid">
      ${iconNames.map(
        name => html`
          <div class="zi-cell">
            <div class="zi-sizes">
              <zeno-postal-icon name=${name} size="lg"></zeno-postal-icon>
              <zeno-postal-icon name=${name} size="md"></zeno-postal-icon>
              <zeno-postal-icon name=${name} size="sm"></zeno-postal-icon>
              <zeno-postal-icon
                name=${name}
                size="lg"
                active
              ></zeno-postal-icon>
            </div>
            <div class="zi-name">${name}</div>
            <div class="zi-from">${replaces(name)}</div>
          </div>
        `
      )}
    </div>
  `,
};

/** The set at 16px in a dense row, the size tables and buttons use. */
export const At16px: Story = {
  render: () => html`
    <div style="display:flex;flex-wrap:wrap;gap:12px;max-width:720px">
      ${iconNames.map(name => html`<zeno-postal-icon name=${name} size="sm" title=${name}></zeno-postal-icon>`)}
    </div>
  `,
};

/** The two marks that replace lucide's Sparkles. */
export const SparklesReplacements: Story = {
  render: () => html`
    <div style="display:grid;gap:12px;max-width:520px">
      <p style="display:flex;gap:8px;align-items:center;margin:0">
        <zeno-postal-icon name="assist" size="md" active></zeno-postal-icon>
        <span
          ><strong>assist</strong>: Stamp drafts a reply, suggests seats,
          answers a guest.</span
        >
      </p>
      <p style="display:flex;gap:8px;align-items:center;margin:0">
        <zeno-postal-icon
          name="first-class"
          size="md"
          active
        ></zeno-postal-icon>
        <span><strong>first-class</strong>: a paid upgrade or add-on.</span>
      </p>
    </div>
  `,
};
