import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import type { CommandItem } from '@usezeno/core/command-menu';

const items: CommandItem[] = [
  { value: 'new', label: 'New event', icon: 'plus', shortcut: ['N'] },
  {
    value: 'guests',
    label: 'Guests',
    group: 'Go to',
    icon: 'user',
    shortcut: ['G', 'G'],
  },
  {
    value: 'inbox',
    label: 'Inbox',
    group: 'Go to',
    icon: 'mail',
    keywords: ['messages', 'texts'],
    shortcut: ['G', 'I'],
  },
  { value: 'calendar', label: 'Run sheet', group: 'Go to', icon: 'calendar' },
  {
    value: 'settings',
    label: 'Event settings',
    group: 'Go to',
    icon: 'settings',
  },
  {
    value: 'add',
    label: 'Add guest',
    group: 'Actions',
    icon: 'plus',
    description: 'Name, phone and party size',
  },
  { value: 'copy', label: 'Copy RSVP link', group: 'Actions', icon: 'link' },
  {
    value: 'export',
    label: 'Export guest list',
    group: 'Actions',
    icon: 'download',
  },
  {
    value: 'archive',
    label: 'Archive event',
    group: 'Actions',
    icon: 'file',
    disabled: true,
  },
];

interface Args {
  placeholder: string;
  query: string;
}

const meta = {
  title: 'Elements/Command menu',
  render: args => html`
    <p style="color: var(--zeno-color-text-secondary)">
      Press <kbd>⌘K</kbd> or <kbd>Ctrl+K</kbd>.
    </p>
    <zeno-command-menu
      open
      .items=${items}
      .query=${args.query}
      placeholder=${args.placeholder}
    ></zeno-command-menu>
  `,
  args: { placeholder: 'Type a command or search…', query: '' },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Open: Story = {};
export const Filtered: Story = { args: { query: 'gst' } };
export const NoResults: Story = { args: { query: 'zzz' } };
