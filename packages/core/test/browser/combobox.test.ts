import { userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { entries, expectAccessible, mount, settle } from './helpers.js';
import type { ZenoCombobox } from '../../src/components/lit/combobox/zeno-combobox.js';
import type { CommandItem } from '../../src/lib/command-search.js';

const countries: CommandItem[] = [
  { value: 'us', label: 'United States', keywords: ['usa', 'america'] },
  { value: 'mx', label: 'Mexico' },
  { value: 'gb', label: 'United Kingdom', keywords: ['uk', 'britain'] },
  { value: 'jm', label: 'Jamaica' },
];

async function setup(attributes = '') {
  const main = await mount(`
    <form>
      <button id="before" type="button">Before</button>
      <zeno-combobox name="country" label="Country" ${attributes}></zeno-combobox>
      <button id="after" type="button">After</button>
    </form>`);
  const combobox = main.querySelector<ZenoCombobox>('zeno-combobox')!;
  combobox.options = countries;
  await settle(main);
  return { main, combobox, form: main.querySelector('form')! };
}

const field = (combobox: ZenoCombobox) =>
  combobox.shadowRoot!.querySelector<HTMLInputElement>('input')!;
const listed = (combobox: ZenoCombobox) =>
  [
    ...combobox.shadowRoot!.querySelectorAll<HTMLElement>('[role="option"]'),
  ].map(option => option.textContent!.trim());

describe('zeno-combobox', () => {
  it('filters as you type and takes the chosen value', async () => {
    const { main, combobox, form } = await setup();
    const changes: string[] = [];
    combobox.addEventListener('change', event =>
      changes.push((event as CustomEvent).detail.value)
    );
    await userEvent.click(field(combobox));
    await userEvent.type(field(combobox), 'brit');
    await settle(main);
    expect(field(combobox).getAttribute('aria-expanded')).toBe('true');
    expect(listed(combobox)).toEqual(['United Kingdom']);

    await userEvent.keyboard('{Enter}');
    await settle(main);
    expect(combobox.value).toBe('gb');
    expect(field(combobox).value).toBe('United Kingdom');
    expect(field(combobox).getAttribute('aria-expanded')).toBe('false');
    expect(changes).toEqual(['gb']);
    expect(entries(form)).toEqual([['country', 'gb']]);
  });

  it('opens with ArrowDown and moves through the options', async () => {
    const { main, combobox } = await setup();
    field(combobox).focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle(main);
    expect(listed(combobox)).toHaveLength(4);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await settle(main);
    expect(combobox.value).toBe('mx');
  });

  it('puts the chosen label back when unfinished text is left', async () => {
    const { main, combobox } = await setup();
    combobox.value = 'jm';
    await settle(main);
    await userEvent.click(field(combobox));
    await userEvent.type(field(combobox), 'xyz');
    await userEvent.click(main.querySelector<HTMLElement>('#before')!);
    await settle(main);
    expect(combobox.value).toBe('jm');
    expect(field(combobox).value).toBe('Jamaica');
  });

  it('clears the value when the field is emptied, and with Escape', async () => {
    const { main, combobox } = await setup();
    combobox.value = 'mx';
    await settle(main);
    await userEvent.clear(field(combobox));
    await userEvent.click(main.querySelector<HTMLElement>('#before')!);
    await settle(main);
    expect(combobox.value).toBe('');

    combobox.value = 'us';
    await settle(main);
    field(combobox).focus();
    await userEvent.keyboard('{Escape}');
    await settle(main);
    expect(combobox.value).toBe('');
  });

  it('is required like a native control', async () => {
    const { main, combobox, form } = await setup('required');
    expect(form.checkValidity()).toBe(false);
    combobox.value = 'us';
    await settle(main);
    expect(form.checkValidity()).toBe(true);
  });

  it('is accessible, closed and open', async () => {
    const { main, combobox } = await setup();
    await expectAccessible(main);
    field(combobox).focus();
    await userEvent.keyboard('{ArrowDown}');
    await settle(main);
    await expectAccessible(main);
  });
});
