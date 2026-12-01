import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';

interface PostcardArgs {
  headerText: string;
  addressLines: number;
  filled: boolean;
}

const meta = {
  title: 'Elements/Postcard',
  render: args => html`
    <zeno-postcard
      header-text=${args.headerText}
      address-lines=${args.addressLines}
    >
      <p>
        Arrived safely. The tram up the hill is worth the queue, and the custard
        tarts are as good as you said.
      </p>
      ${
        args.filled
          ? html`
              <zeno-stamp-frame slot="stamp" inset="10" radius="5">
                <div
                  style="height: 100%; display: grid; place-items: center; background: var(--zeno-color-background-subtle); font-size: 1.75rem"
                >
                  Z
                </div>
              </zeno-stamp-frame>
              <zeno-postmark
                slot="postmark"
                top="Lisbon"
                bottom="Jun 14 · 2027"
                center="27"
              ></zeno-postmark>
              <span slot="address">Alex Example</span>
              <span slot="address">12 Sample Street</span>
              <span slot="address">Springfield 00000</span>
            `
          : nothing
      }
    </zeno-postcard>
  `,
  args: { headerText: 'Post card', addressLines: 3, filled: true },
} satisfies Meta<PostcardArgs>;

export default meta;
type Story = StoryObj<PostcardArgs>;

export const Filled: Story = {};
export const Empty: Story = { args: { filled: false } };
