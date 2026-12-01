import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

interface Args {
  loaded: boolean;
}

const row = (loaded: boolean, name: string, meta: string) => html`
  <div
    style="display: grid; grid-template-columns: 32px 1fr auto; gap: 12px; align-items: center; height: 40px; border-bottom: 1px solid var(--zeno-color-border-subtle)"
  >
    <zeno-skeleton
      variant="avatar"
      width="32px"
      height="32px"
      ?loaded=${loaded}
    >
      <zeno-avatar name=${name} size="sm"></zeno-avatar>
    </zeno-skeleton>
    <zeno-skeleton width="60%" ?loaded=${loaded}>
      <span>${name}</span>
    </zeno-skeleton>
    <zeno-skeleton width="4rem" ?loaded=${loaded}>
      <span style="color: var(--zeno-color-text-secondary)">${meta}</span>
    </zeno-skeleton>
  </div>
`;

const meta = {
  title: 'Elements/Skeleton',
  render: args => html`
    <div style="max-width: 32rem">
      ${row(args.loaded, 'Maya Johnson', 'Going')}
      ${row(args.loaded, 'Jordan Ellis', 'Pending')}
      ${row(args.loaded, 'Ama Mensah', 'Going')}
    </div>
  `,
  args: { loaded: false },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Loading: Story = {};
export const Loaded: Story = { args: { loaded: true } };
export const Paragraph: Story = {
  render: () =>
    html`<zeno-skeleton
      variant="paragraph"
      lines="4"
      style="max-width: 32rem"
    ></zeno-skeleton>`,
};
