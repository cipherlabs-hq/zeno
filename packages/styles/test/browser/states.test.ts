import { describe, expect, it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { look, mount, nextFrame, settled } from './helpers.js';

// A state has three spellings: native, ARIA and React Aria's data
// attribute. These tests hold them to one look, and check the promises the
// contract makes about sizes, overrides and the cascade layer.

const PAINT = [
  'background-color',
  'color',
  'box-shadow',
  'border-top-color',
  'opacity',
  'cursor',
  'outline-style',
  'outline-color',
  'text-decoration-line',
];

const px = (element: Element, property: string) =>
  getComputedStyle(element).getPropertyValue(property);

describe('states', () => {
  it.each([
    ['button', `<button class="zeno-button"`, `>Save</button>`],
    [
      'outline button',
      `<button class="zeno-button" data-variant="outline" data-tone="neutral"`,
      `>Save</button>`,
    ],
    ['input', `<input class="zeno-input" aria-label="x"`, `/>`],
    ['select', `<select class="zeno-select" aria-label="x"`, `></select>`],
  ])(
    '%s: disabled looks the same in all three spellings',
    async (_n, open, close) => {
      const main = await mount(
        `${open} disabled ${close}${open} aria-disabled="true" ${close}${open} data-disabled ${close}`
      );
      const [native, aria, reactAria] = main.children;
      expect(look(aria, PAINT)).toEqual(look(native, PAINT));
      expect(look(reactAria, PAINT)).toEqual(look(native, PAINT));
      expect(px(native, 'opacity')).toBe('0.5');
    }
  );

  it.each([
    ['button', 'primary'],
    ['button', 'outline'],
    ['button', 'ghost'],
    ['button', 'link'],
  ])('%s %s: :hover and data-hovered look the same', async (_part, variant) => {
    const main = await mount(
      `<button class="zeno-button" data-variant="${variant}">Save</button>
       <button class="zeno-button" data-variant="${variant}" data-rac data-hovered>Save</button>`
    );
    const [native, reactAria] = main.children;
    const resting = look(native, PAINT);
    await userEvent.hover(native);
    await settled();
    expect(look(native, PAINT)).not.toEqual(resting);
    expect(look(native, PAINT)).toEqual(look(reactAria, PAINT));
  });

  it('does not read :hover on a React Aria component, which reports its own', async () => {
    const main = await mount(
      `<button class="zeno-button" data-rac>Save</button>`
    );
    const button = main.firstElementChild!;
    const resting = look(button, PAINT);
    await userEvent.hover(button);
    await settled();
    expect(look(button, PAINT)).toEqual(resting);
  });

  it('does not highlight a disabled button under the pointer', async () => {
    const main = await mount(
      `<button class="zeno-button" aria-disabled="true">Save</button>`
    );
    const button = main.firstElementChild!;
    const resting = look(button, PAINT);
    await userEvent.hover(button);
    await settled();
    expect(look(button, PAINT)).toEqual(resting);
  });

  it('invalid: aria-invalid and data-invalid look the same', async () => {
    const main = await mount(
      `<input class="zeno-input" aria-label="a" aria-invalid="true" />
       <input class="zeno-input" aria-label="b" data-invalid />
       <input class="zeno-input" aria-label="c" />`
    );
    const [aria, reactAria, plain] = main.children;
    expect(look(aria, PAINT)).toEqual(look(reactAria, PAINT));
    expect(px(aria, 'border-top-color')).not.toBe(
      px(plain, 'border-top-color')
    );
  });

  it('marks a required field invalid only after the person has tried', async () => {
    const main = await mount(
      `<form><input class="zeno-input" aria-label="a" required /><button class="zeno-button">Send</button></form>`
    );
    const input = main.querySelector('input')!;
    const untouched = px(input, 'border-top-color');
    await userEvent.click(main.querySelector('button')!);
    (document.activeElement as HTMLElement | null)?.blur();
    await settled();
    expect(px(input, 'border-top-color')).not.toBe(untouched);
  });

  it('selected: aria-pressed and data-selected look the same on a toggle button', async () => {
    const main = await mount(
      `<button class="zeno-button" data-variant="ghost" aria-pressed="true">B</button>
       <button class="zeno-button" data-variant="ghost" data-selected>B</button>
       <button class="zeno-button" data-variant="ghost">B</button>`
    );
    const [aria, reactAria, off] = main.children;
    expect(look(aria, PAINT)).toEqual(look(reactAria, PAINT));
    expect(look(aria, PAINT)).not.toEqual(look(off, PAINT));
  });

  it('busy: aria-busy and data-pending both draw the spinner and keep the width', async () => {
    const main = await mount(
      `<button class="zeno-button">Saving</button>
       <button class="zeno-button" aria-busy="true">Saving</button>
       <button class="zeno-button" data-pending>Saving</button>`
    );
    const [idle, aria, reactAria] = [...main.children] as HTMLElement[];
    expect(getComputedStyle(idle, '::after').content).toBe('none');
    for (const busy of [aria, reactAria]) {
      expect(busy.offsetWidth).toBe(idle.offsetWidth);
      expect(getComputedStyle(busy, '::after').animationName).toBe('zeno-spin');
    }
  });

  it('shows the focus ring for the keyboard', async () => {
    const main = await mount(
      `<input aria-label="Before" /><button class="zeno-button">Save</button>`
    );
    const button = main.querySelector('button')!;
    main.querySelector('input')!.focus();
    // Safari on a Mac moves to a button with Option and Tab.
    await userEvent.keyboard(
      server.browser === 'webkit' ? '{Alt>}{Tab}{/Alt}' : '{Tab}'
    );
    expect(document.activeElement).toBe(button);
    expect(px(button, 'outline-style')).toBe('solid');
    expect(px(button, 'outline-width')).toBe('2px');
  });

  it('shows no focus ring for the pointer', async () => {
    const main = await mount(`<button class="zeno-button">Save</button>`);
    const button = main.querySelector('button')!;
    await userEvent.click(button);
    expect(px(button, 'outline-style')).toBe('none');
  });

  it('shows the ring on a text field for any focus', async () => {
    const main = await mount(`<input class="zeno-input" aria-label="Name" />`);
    const input = main.querySelector('input')!;
    await userEvent.click(input);
    expect(px(input, 'outline-style')).toBe('solid');
  });
});

describe('sizes', () => {
  it.each([
    ['xs', '28px'],
    ['sm', '32px'],
    ['md', '40px'],
    ['lg', '44px'],
    ['xl', '48px'],
  ])('a %s button is the control height of that step', async (size, height) => {
    const main = await mount(
      `<button class="zeno-button" data-size="${size}">Save</button>
       <button class="zeno-button" data-size="${size}" data-icon-only aria-label="Add">+</button>`
    );
    const [button, icon] = main.children;
    expect(px(button, 'height')).toBe(height);
    expect(px(icon, 'height')).toBe(height);
    expect(px(icon, 'width')).toBe(height);
  });

  it('lines up a button, an input and a select of the same size', async () => {
    const main = await mount(
      `<div class="zeno-row"><button class="zeno-button">Go</button><input class="zeno-input" aria-label="a" style="width: 8rem" /><select class="zeno-select" aria-label="b" style="width: 8rem"><option>One</option></select></div>`
    );
    const heights = [...main.firstElementChild!.children].map(
      child => child.getBoundingClientRect().height
    );
    expect(new Set(heights).size).toBe(1);
  });

  it('follows the app register, which is denser', async () => {
    const main = await mount(
      `<div data-register="app"><button class="zeno-button">Save</button><input class="zeno-input" aria-label="a" /></div>`
    );
    const [button, input] = main.firstElementChild!.children;
    const coarse = matchMedia('(pointer: coarse)').matches;
    expect(px(button, 'height')).toBe(coarse ? '44px' : '28px');
    expect(px(input, 'height')).toBe(coarse ? '44px' : '28px');
  });

  it('reads the size overrides from the part or an ancestor', async () => {
    const main = await mount(
      `<div style="--zeno-button-height: 50px; --zeno-button-padding-x: 30px"><button class="zeno-button" data-size="sm">Save</button></div>`
    );
    const button = main.querySelector('button')!;
    expect(px(button, 'height')).toBe('50px');
    expect(px(button, 'padding-left')).toBe('30px');
  });
});

describe('the cascade layer', () => {
  it("lets an application's own class win, whatever the selectors weigh", async () => {
    const sheet = document.createElement('style');
    sheet.textContent = `.mine { height: 60px; background-color: rgb(1, 2, 3); }`;
    document.head.append(sheet);
    try {
      const main = await mount(
        `<button class="zeno-button mine" data-variant="secondary" data-size="sm">Save</button>`
      );
      const button = main.querySelector('button')!;
      expect(px(button, 'height')).toBe('60px');
      expect(px(button, 'background-color')).toBe('rgb(1, 2, 3)');
    } finally {
      sheet.remove();
    }
  });
});

describe('themes', () => {
  it('follows a theme set on any ancestor, while the page is open', async () => {
    const main = await mount(
      `<div data-theme="light"><button class="zeno-button" data-variant="ghost">Save</button></div>`
    );
    const scope = main.firstElementChild as HTMLElement;
    const button = scope.firstElementChild!;
    const light = px(button, 'color');
    scope.dataset.theme = 'dark';
    await settled();
    await nextFrame();
    expect(px(button, 'color')).not.toBe(light);
  });
});

describe('forms', () => {
  it('submits on Enter in a field, with the button as the submitter', async () => {
    const main = await mount(
      `<form>
        <input class="zeno-input" name="a" aria-label="A" />
        <input class="zeno-input" name="b" aria-label="B" />
        <button class="zeno-button" name="intent" value="save">Save</button>
      </form>`
    );
    const form = main.querySelector('form')!;
    const submitters: (HTMLElement | null)[] = [];
    form.addEventListener('submit', event => {
      event.preventDefault();
      submitters.push(event.submitter);
    });
    main.querySelector('input')!.focus();
    await userEvent.keyboard('{Enter}');
    expect(submitters).toEqual([main.querySelector('button')]);
  });

  it('checks a box from its label and from the keyboard', async () => {
    const main = await mount(
      `<label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" /> Agree</label>`
    );
    const input = main.querySelector('input')!;
    await userEvent.click(main.querySelector('label')!);
    expect(input.checked).toBe(true);
    input.focus();
    await userEvent.keyboard(' ');
    expect(input.checked).toBe(false);
  });
});
