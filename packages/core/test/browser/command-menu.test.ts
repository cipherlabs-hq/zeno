import { userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { expectAccessible, mount, settle } from './helpers.js';
import type { ZenoCommandMenu } from '../../src/components/lit/command-menu/zeno-command-menu.js';
import type { CommandItem } from '../../src/lib/command-search.js';

const items: CommandItem[] = [
  { value: 'new-event', label: 'New event', shortcut: ['N'] },
  { value: 'guests', label: 'Guests', group: 'Go to', icon: 'user' },
  {
    value: 'inbox',
    label: 'Inbox',
    group: 'Go to',
    icon: 'mail',
    keywords: ['messages', 'texts'],
  },
  {
    value: 'add-guest',
    label: 'Add guest',
    group: 'Actions',
    description: 'Name, phone and party size',
  },
  {
    value: 'export',
    label: 'Export guest list',
    group: 'Actions',
    disabled: true,
  },
];

async function setup(attributes = '') {
  const main = await mount(
    `<zeno-command-menu ${attributes}></zeno-command-menu>`
  );
  const menu = main.querySelector<ZenoCommandMenu>('zeno-command-menu')!;
  menu.items = items;
  await settle(main);
  return { main, menu };
}

const input = (menu: ZenoCommandMenu) =>
  menu.shadowRoot!.querySelector<HTMLInputElement>('input')!;
const options = (menu: ZenoCommandMenu) =>
  [...menu.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]')].map(
    option => option.querySelector('.command__label')!.textContent!.trim()
  );
const active = (menu: ZenoCommandMenu) =>
  menu.shadowRoot!.getElementById(
    input(menu).getAttribute('aria-activedescendant') ?? ''
  );

describe('zeno-command-menu', () => {
  it('opens with the hotkey, focuses the search and closes with Escape', async () => {
    const { menu } = await setup();
    const dialog = menu.shadowRoot!.querySelector('dialog')!;
    expect(dialog.open).toBe(false);

    await userEvent.keyboard('{Control>}k{/Control}');
    await settle(menu.parentElement!);
    // Meta on a Mac, Control elsewhere: one of the two opened it.
    if (!dialog.open) {
      await userEvent.keyboard('{Meta>}k{/Meta}');
      await settle(menu.parentElement!);
    }
    expect(dialog.open).toBe(true);
    expect(menu.shadowRoot!.activeElement).toBe(input(menu));

    await userEvent.keyboard('{Escape}');
    await settle(menu.parentElement!);
    expect(dialog.open).toBe(false);
    expect(menu.open).toBe(false);
  });

  it('filters with fuzzy matching, keywords and groups', async () => {
    const { main, menu } = await setup('open');
    expect(options(menu)).toEqual([
      'New event',
      'Guests',
      'Inbox',
      'Add guest',
      'Export guest list',
    ]);

    await userEvent.type(input(menu), 'gst');
    await settle(main);
    expect(options(menu)).toEqual(['Guests', 'Add guest', 'Export guest list']);
    const headings = [
      ...menu.shadowRoot!.querySelectorAll('.command__heading'),
    ].map(heading => heading.textContent!.trim());
    expect(headings).toEqual(['Go to', 'Actions']);

    await userEvent.clear(input(menu));
    await userEvent.type(input(menu), 'texts');
    await settle(main);
    expect(options(menu)).toEqual(['Inbox']);

    await userEvent.clear(input(menu));
    await userEvent.type(input(menu), 'zzz');
    await settle(main);
    expect(options(menu)).toEqual([]);
    expect(
      menu.shadowRoot!.querySelector('[part="empty"]')!.textContent!.trim()
    ).toBe('No results');
  });

  it('moves with the arrow keys, skips disabled items and wraps', async () => {
    const { main, menu } = await setup('open');
    input(menu).focus();
    expect(active(menu)!.textContent).toContain('New event');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await settle(main);
    expect(active(menu)!.textContent).toContain('Add guest');
    // Export is disabled, so the next stop wraps to the top.
    await userEvent.keyboard('{ArrowDown}');
    await settle(main);
    expect(active(menu)!.textContent).toContain('New event');
    await userEvent.keyboard('{ArrowUp}');
    await settle(main);
    expect(active(menu)!.textContent).toContain('Add guest');
  });

  it('sends select with the item on Enter and closes', async () => {
    const { main, menu } = await setup('open');
    const chosen: string[] = [];
    menu.addEventListener('select', event =>
      chosen.push((event as CustomEvent).detail.item.value)
    );
    await userEvent.type(input(menu), 'inbox');
    await userEvent.keyboard('{Enter}');
    await settle(main);
    expect(chosen).toEqual(['inbox']);
    expect(menu.open).toBe(false);
  });

  it('stays open when select is cancelled', async () => {
    const { main, menu } = await setup('open');
    menu.addEventListener('select', event => event.preventDefault());
    const option =
      menu.shadowRoot!.querySelector<HTMLElement>('[role="option"]')!;
    await userEvent.click(option);
    await settle(main);
    expect(menu.open).toBe(true);
  });

  it('is accessible', async () => {
    const { main, menu } = await setup('open');
    input(menu).focus();
    await expectAccessible(main);
    await userEvent.type(input(menu), 'zzz');
    await settle(main);
    await expectAccessible(main);
  });
});
