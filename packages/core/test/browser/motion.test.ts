import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { expectAccessible, mount, nextFrame, settle } from './helpers.js';
import type { ZenoModal } from '../../src/components/lit/modal/zeno-modal.js';
import type { ZenoDrawer } from '../../src/components/lit/drawer/zeno-drawer.js';

function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** Waits for every running animation on `element` to finish. */
async function finished(element: Element): Promise<void> {
  await Promise.allSettled(
    element.getAnimations().map(animation => animation.finished)
  );
}

/** The scale factor of a computed `transform`, 1 when there is none. */
function scaleOf(transform: string): number {
  if (transform === 'none') return 1;
  return new DOMMatrixReadOnly(transform).a;
}

/** The x and y offset of a computed `transform`. */
function translationOf(transform: string): [number, number] {
  if (transform === 'none') return [0, 0];
  const matrix = new DOMMatrixReadOnly(transform);
  return [matrix.e, matrix.f];
}

describe('press', () => {
  it('a pressed button gives a little (scale .98), and comes back on release', async () => {
    const main = await mount(`<zeno-button>Save</zeno-button>`);
    const inner = part(main.querySelector('zeno-button')!, '.button');

    await userEvent.pointer({ target: inner, keys: '[MouseLeft>]' });
    await nextFrame();
    await finished(inner);
    expect(scaleOf(getComputedStyle(inner).transform)).toBeCloseTo(0.98, 3);

    await userEvent.pointer('[/MouseLeft]');
    await nextFrame();
    await finished(inner);
    expect(scaleOf(getComputedStyle(inner).transform)).toBe(1);
  });

  it('does not lift a button on hover', async () => {
    const main = await mount(`<zeno-button>Save</zeno-button>`);
    const inner = part(main.querySelector('zeno-button')!, '.button');
    await userEvent.hover(inner);
    await nextFrame();
    await finished(inner);
    expect(getComputedStyle(inner).transform).toBe('none');
  });
});

describe('focus ring', () => {
  const cases = [
    ['zeno-button', `<zeno-button>Save</zeno-button>`, '.button'],
    ['zeno-input', `<zeno-input label="Name"></zeno-input>`, 'input'],
    [
      'zeno-checkbox',
      `<zeno-checkbox label="Agree"></zeno-checkbox>`,
      '.checkbox__box',
    ],
    [
      'zeno-select',
      `<zeno-select label="Fruit"></zeno-select>`,
      '.select__trigger',
    ],
    ['zeno-link', `<zeno-link href="#top">Home</zeno-link>`, '.link'],
  ] as const;

  it.each(cases)(
    '%s shows a 2px ring, set off from the control',
    async (_tag, markup, ringed) => {
      const main = await mount(`<button>Before</button>${markup}`);
      const host = main.lastElementChild!;
      main.querySelector('button')!.focus();
      await userEvent.tab();
      await settle(main);
      const style = getComputedStyle(part(host, ringed));
      expect(style.outlineStyle).toBe('solid');
      expect(style.outlineWidth).toBe('2px');
      expect(parseFloat(style.outlineOffset)).toBeGreaterThan(0);
      await expectAccessible(main);
    }
  );
});

describe('reduced motion', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-motion');
  });

  it.each(['zeno-modal', 'zeno-drawer'] as const)(
    '%s opens as a short fade, with no movement, under data-motion="reduce"',
    async tag => {
      document.documentElement.setAttribute('data-motion', 'reduce');
      const main = await mount(
        `<${tag} heading="Filters" placement="end"><p>Body</p></${tag}>`
      );
      const element = main.querySelector<ZenoModal | ZenoDrawer>(tag)!;
      element.show();
      await element.updateComplete;
      const dialog = part(element, 'dialog');

      // The first frame of the entrance is already in place.
      const transitions = dialog.getAnimations();
      expect(scaleOf(getComputedStyle(dialog).transform)).toBe(1);
      expect(translationOf(getComputedStyle(dialog).transform)).toEqual([0, 0]);
      for (const animation of transitions) {
        const { duration } = animation.effect!.getComputedTiming();
        expect(Number(duration)).toBeLessThanOrEqual(120);
      }
      await finished(dialog);
      element.close();
      await finished(dialog);
    }
  );

  it('data-motion="full" keeps the full entrance even when reduced is forced higher up', async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const main = await mount(
      `<div data-motion="full"><zeno-modal heading="Filters"><p>Body</p></zeno-modal></div>`
    );
    const element = main.querySelector<ZenoModal>('zeno-modal')!;
    element.show();
    await element.updateComplete;
    const dialog = part(element, 'dialog');
    const longest = Math.max(
      ...dialog
        .getAnimations()
        .map(animation =>
          Number(animation.effect!.getComputedTiming().duration)
        )
    );
    expect(longest).toBe(320);
    await finished(dialog);
    element.close();
    await finished(dialog);
  });
});

describe('control heights', () => {
  const height = (element: Element) =>
    Math.round(element.getBoundingClientRect().height);

  it('keep their sizes: button 28/32/40/44/48, fields 32/40/48', async () => {
    const main = await mount(`
      <zeno-button size="xs">A</zeno-button>
      <zeno-button size="sm">A</zeno-button>
      <zeno-button>A</zeno-button>
      <zeno-button size="lg">A</zeno-button>
      <zeno-button size="xl">A</zeno-button>
      <zeno-input label="S" size="sm"></zeno-input>
      <zeno-input label="M"></zeno-input>
      <zeno-input label="L" size="lg"></zeno-input>
      <zeno-select label="Pick"></zeno-select>`);
    const buttons = [...main.querySelectorAll('zeno-button')].map(button =>
      height(part(button, '.button'))
    );
    expect(buttons).toEqual([28, 32, 40, 44, 48]);
    const inputs = [...main.querySelectorAll('zeno-input')].map(input =>
      height(part(input, '.input'))
    );
    expect(inputs).toEqual([32, 40, 48]);
    expect(
      height(part(main.querySelector('zeno-select')!, '.select__trigger'))
    ).toBe(40);
  });

  it('follow --zeno-control-height-*, so density is set in one place', async () => {
    const main = await mount(`
      <div style="--zeno-control-height-md: 32px; --zeno-control-height-sm: 28px">
        <zeno-button>A</zeno-button>
        <zeno-button size="sm">A</zeno-button>
        <zeno-input label="M"></zeno-input>
        <zeno-select label="Pick"></zeno-select>
      </div>`);
    const [md, sm] = [...main.querySelectorAll('zeno-button')].map(button =>
      height(part(button, '.button'))
    );
    expect([md, sm]).toEqual([32, 28]);
    expect(height(part(main.querySelector('zeno-input')!, '.input'))).toBe(32);
    expect(
      height(part(main.querySelector('zeno-select')!, '.select__trigger'))
    ).toBe(32);
  });
});

describe('progress fills', () => {
  it('grow with scaleX from the start edge, never with width', async () => {
    const main = await mount(
      `<zeno-progress-bar value="25" label="Upload" style="width: 400px"></zeno-progress-bar>`
    );
    const progress = main.querySelector('zeno-progress-bar')!;
    const bar = part(progress, '.progress__bar');
    await finished(bar);
    const style = getComputedStyle(bar);
    expect(scaleOf(style.transform)).toBeCloseTo(0.25, 2);
    expect(style.transformOrigin.startsWith('0px')).toBe(true);
    expect(style.transitionProperty).not.toMatch(/width/);
    // The bar keeps its full layout width; only the drawing is scaled.
    expect(bar.offsetWidth).toBe(
      part(progress, '.progress__track').offsetWidth
    );

    (progress as HTMLElement & { value: number }).value = 60;
    await settle(main);
    await finished(bar);
    expect(scaleOf(getComputedStyle(bar).transform)).toBeCloseTo(0.6, 2);
  });

  it('starts from the right in a right-to-left page', async () => {
    const main = await mount(
      `<div dir="rtl"><zeno-progress-bar value="40" label="Upload"></zeno-progress-bar></div>`
    );
    const bar = part(
      main.querySelector('zeno-progress-bar')!,
      '.progress__bar'
    );
    const origin = getComputedStyle(bar).transformOrigin.split(' ')[0];
    expect(parseFloat(origin)).toBe(bar.offsetWidth);
  });

  it('is accessible while striped', async () => {
    const main = await mount(
      `<zeno-progress-bar value="40" label="Sending" striped animated></zeno-progress-bar>`
    );
    await expectAccessible(main);
  });
});
