import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { toast, type ToasterPosition } from '@usezeno/core/toaster';

interface Args {
  position: ToasterPosition;
  expand: boolean;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const meta = {
  title: 'Elements/Toaster',
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-start',
        'top-center',
        'top-end',
        'bottom-start',
        'bottom-center',
        'bottom-end',
      ],
    },
  },
  render: args => html`
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      <zeno-button variant="outline" @click=${() => toast('Link copied')}
        >Default</zeno-button
      >
      <zeno-button
        variant="outline"
        @click=${() =>
          toast.success('Saved', { description: 'Your changes are live.' })}
        >Success</zeno-button
      >
      <zeno-button
        variant="outline"
        @click=${() =>
          toast.error('Could not send', {
            description: 'Check the number and try again.',
          })}
        >Error</zeno-button
      >
      <zeno-button
        variant="outline"
        @click=${() =>
          toast('Maya Johnson removed', {
            undo: () => toast('Maya Johnson is back'),
          })}
        >Undo</zeno-button
      >
      <zeno-button
        variant="outline"
        @click=${() =>
          toast.promise(
            wait(1500).then(() => 75),
            {
              loading: 'Sending texts…',
              success: count => `${count} texts sent`,
              error: 'Could not send',
            }
          )}
        >Promise</zeno-button
      >
      <zeno-button
        variant="outline"
        @click=${() =>
          toast.info('Seating chart shared', {
            action: { label: 'View', onClick: () => {} },
          })}
        >Action</zeno-button
      >
    </div>
    <zeno-toaster
      position=${args.position}
      ?expand=${args.expand}
    ></zeno-toaster>
  `,
  args: { position: 'bottom-end', expand: false },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Three toasts stacked, for a still picture of the stack. */
export const Stack: Story = {
  play: async () => {
    toast('Link copied');
    await wait(120);
    toast.success('Saved', { description: 'Your changes are live.' });
    await wait(120);
    toast('Maya Johnson removed', { undo: () => {}, duration: Infinity });
  },
};

export const Expanded: Story = {
  args: { expand: true },
  play: Stack.play,
};
