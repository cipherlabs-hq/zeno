import { cdp } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import '@usezeno/tokens/registers.css';
import { mount, settle } from './helpers.js';

function part(host: Element, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

const size = (element: Element) => {
  const box = element.getBoundingClientRect();
  return [Math.round(box.width), Math.round(box.height)];
};

const MARKUP = `
  <zeno-checkbox size="sm">A</zeno-checkbox>
  <zeno-checkbox>A</zeno-checkbox>
  <zeno-checkbox size="lg">A</zeno-checkbox>
  <zeno-radio size="sm" value="a">A</zeno-radio>
  <zeno-radio value="b">B</zeno-radio>
  <zeno-radio size="lg" value="c">C</zeno-radio>
  <zeno-switch size="sm">A</zeno-switch>
  <zeno-switch>A</zeno-switch>
  <zeno-switch size="lg">A</zeno-switch>`;

/** Box, button and track sizes, sm to lg, for each of the three. */
function sizes(root: Element) {
  return {
    checkbox: [...root.querySelectorAll('zeno-checkbox')].map(element =>
      size(part(element, '.checkbox__box'))
    ),
    radio: [...root.querySelectorAll('zeno-radio')].map(element =>
      size(part(element, '.radio__button'))
    ),
    switch: [...root.querySelectorAll('zeno-switch')].map(element =>
      size(part(element, '.switch__track'))
    ),
    thumb: [...root.querySelectorAll('zeno-switch')].map(element =>
      size(part(element, '.switch__thumb'))
    ),
  };
}

describe('checkbox, radio and switch on the control-height scale', () => {
  it('keep their sizes in the default register', async () => {
    const main = await mount(MARKUP);
    expect(sizes(main)).toEqual({
      checkbox: [
        [16, 16],
        [20, 20],
        [24, 24],
      ],
      radio: [
        [16, 16],
        [20, 20],
        [24, 24],
      ],
      switch: [
        [36, 20],
        [44, 24],
        [52, 28],
      ],
      thumb: [
        [16, 16],
        [20, 20],
        [24, 24],
      ],
    });
  });

  it('are denser in the app register', async () => {
    // The app register's 28px controls (Linear's density): half the height.
    const main = await mount(`<div data-register="app">${MARKUP}</div>`);
    expect(sizes(main.firstElementChild!)).toEqual({
      checkbox: [
        [12, 12],
        [14, 14],
        [18, 18],
      ],
      radio: [
        [12, 12],
        [14, 14],
        [18, 18],
      ],
      switch: [
        [28, 16],
        [32, 18],
        [40, 22],
      ],
      thumb: [
        [12, 12],
        [14, 14],
        [18, 18],
      ],
    });
  });

  it('follow --zeno-control-height-*, so density is set in one place', async () => {
    const main = await mount(`
      <div style="--zeno-control-height-md: 36px">
        <zeno-checkbox>A</zeno-checkbox>
        <zeno-switch>A</zeno-switch>
      </div>`);
    expect(
      size(part(main.querySelector('zeno-checkbox')!, '.checkbox__box'))
    ).toEqual([18, 18]);
    expect(
      size(part(main.querySelector('zeno-switch')!, '.switch__track'))
    ).toEqual([40, 22]);
  });

  it('switch thumb still travels the whole track when on', async () => {
    const main = await mount(
      `<div data-register="app"><zeno-switch checked>A</zeno-switch></div>`
    );
    const element = main.querySelector('zeno-switch')!;
    await settle(main);
    const thumb = part(element, '.switch__thumb');
    await Promise.allSettled(
      thumb.getAnimations().map(animation => animation.finished)
    );
    const track = part(element, '.switch__track').getBoundingClientRect();
    expect(Math.round(track.right - thumb.getBoundingClientRect().right)).toBe(
      2
    );
  });

  describe('on a coarse pointer', () => {
    /** Touch emulation, which makes the primary pointer coarse. */
    const coarse = (enabled: boolean) =>
      cdp().send('Emulation.setTouchEmulationEnabled', {
        enabled,
        maxTouchPoints: enabled ? 1 : undefined,
      });

    afterEach(async () => {
      await coarse(false);
    });

    it('take presses over at least 44px without changing the layout', async () => {
      const main = await mount(MARKUP);
      const controls = [
        ...main.querySelectorAll('zeno-checkbox, zeno-radio, zeno-switch'),
      ];
      const layout = () =>
        controls
          .map(element => size(element))
          .concat(Object.values(sizes(main)).flat());
      const before = layout();

      await coarse(true);
      expect(matchMedia('(pointer: coarse)').matches).toBe(true);
      await settle(main);

      for (const element of controls) {
        const name = element.localName.replace('zeno-', '');
        const target = getComputedStyle(part(element, `.${name}`), '::before');
        expect(parseFloat(target.width)).toBeGreaterThanOrEqual(44);
        expect(parseFloat(target.height)).toBeGreaterThanOrEqual(44);
      }
      expect(layout()).toEqual(before);
    });

    it('grow to the touch height in the app register, as fields do', async () => {
      const main = await mount(`<div data-register="app">${MARKUP}</div>`);
      await coarse(true);
      await settle(main);
      const { checkbox, switch: track } = sizes(main.firstElementChild!);
      // Every size reads 44px on touch: half of it.
      expect(checkbox).toEqual([
        [22, 22],
        [22, 22],
        [24, 24],
      ]);
      expect(track[1]).toEqual([48, 26]);
    });

    it('a press beside a lone checkbox, inside 44px, checks it', async () => {
      const main = await mount(
        `<zeno-checkbox aria-label="Alone" style="margin: 40px"></zeno-checkbox>`
      );
      await coarse(true);
      await settle(main);
      const checkbox = main.querySelector('zeno-checkbox')!;
      const box = part(checkbox, '.checkbox__box').getBoundingClientRect();
      // 10px below the 20px box: outside it, inside the 44px target.
      const hit = checkbox.shadowRoot!.elementFromPoint(
        box.left + box.width / 2,
        box.bottom + 10
      );
      expect(hit?.closest('label')).not.toBeNull();
      (hit as HTMLElement).click();
      await settle(main);
      expect((checkbox as HTMLInputElement).checked).toBe(true);
    });
  });
});
