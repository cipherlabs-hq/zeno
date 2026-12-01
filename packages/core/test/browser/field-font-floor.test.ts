import { cdp } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import '@usezeno/tokens/registers.css';
import { mount, settle } from './helpers.js';

/** Touch emulation, which makes the primary pointer coarse. */
const coarse = (enabled: boolean) =>
  cdp().send('Emulation.setTouchEmulationEnabled', {
    enabled,
    maxTouchPoints: enabled ? 1 : undefined,
  });

const FIELDS = `
  <zeno-input label="Name" size="sm"></zeno-input>
  <zeno-input label="Name"></zeno-input>
  <zeno-textarea label="Note"></zeno-textarea>
  <zeno-combobox label="Guest"></zeno-combobox>`;

/** The first native text field in a shadow tree, through nested elements. */
function deepField(root: ShadowRoot): Element | undefined {
  const own = root.querySelector('input:not([type="hidden"]), textarea');
  if (own) return own;
  for (const host of root.querySelectorAll('*')) {
    if (host.shadowRoot) {
      const found = deepField(host.shadowRoot);
      if (found) return found;
    }
  }
  return undefined;
}

/** The font size of the native field inside each element, in px. */
function sizes(root: Element): number[] {
  return [
    ...root.querySelectorAll('zeno-input, zeno-textarea, zeno-combobox'),
  ].map(element => {
    const field = deepField(element.shadowRoot!);
    if (!field) throw new Error(`no field in ${element.localName}`);
    return parseFloat(getComputedStyle(field).fontSize);
  });
}

describe('text fields in the app register', () => {
  afterEach(() => coarse(false));

  it('use the dense 13px body (12px small) on a fine pointer', async () => {
    const main = await mount(`<div data-register="app">${FIELDS}</div>`);
    await settle(main);
    // The combobox's field is a small one: 12px.
    expect(sizes(main)).toEqual([12, 13, 13, 12]);
  });

  it('never go under 16px on a coarse pointer, so iOS does not zoom', async () => {
    const main = await mount(`<div data-register="app">${FIELDS}</div>`);
    await coarse(true);
    await settle(main);
    for (const size of sizes(main)) expect(size).toBeGreaterThanOrEqual(16);
  });

  it('keep their sizes outside the register', async () => {
    const main = await mount(FIELDS);
    const before = sizes(main);
    await coarse(true);
    await settle(main);
    expect(sizes(main)).toEqual(before);
  });
});
