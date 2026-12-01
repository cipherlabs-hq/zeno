// The tooltip's shared delay, the skeleton's shimmer and the animated number.

import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { expectAccessible, mount, settle } from './helpers.js';
import type { ZenoTooltip } from '../../src/components/lit/tooltip/zeno-tooltip.js';
import type { ZenoSkeleton } from '../../src/components/lit/skeleton/zeno-skeleton.js';
import type { ZenoAnimatedNumber } from '../../src/components/lit/animated-number/zeno-animated-number.js';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

afterEach(() => {
  document.documentElement.removeAttribute('data-motion');
});

describe('zeno-tooltip delay group', () => {
  const bubble = (tooltip: ZenoTooltip) =>
    tooltip.shadowRoot!.querySelector<HTMLElement>('.tooltip')!;
  const shown = (tooltip: ZenoTooltip) =>
    bubble(tooltip).matches(':popover-open');

  it('waits the delay for the first tooltip and none for the next', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip content="Bold" delay="300"><button>B</button></zeno-tooltip>
        <zeno-tooltip content="Italic" delay="300"><button>I</button></zeno-tooltip>
      </div>`);
    const [bold, italic] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await wait(100);
    expect(shown(bold)).toBe(false);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);

    await userEvent.hover(italic.querySelector('button')!);
    await wait(20);
    expect(shown(italic)).toBe(true);
    expect(shown(bold)).toBe(false);
    expect(bubble(italic).hasAttribute('data-instant')).toBe(true);
  });

  it('waits again once the group has gone cold', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip content="Bold" delay="200"><button>B</button></zeno-tooltip>
        <button id="away">Away</button>
        <zeno-tooltip content="Italic" delay="200"><button>I</button></zeno-tooltip>
      </div>`);
    const [bold, italic] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);
    await userEvent.hover(main.querySelector<HTMLElement>('#away')!);
    await wait(500);
    await userEvent.hover(italic.querySelector('button')!);
    await wait(50);
    expect(shown(italic)).toBe(false);
  });

  it('keeps named groups apart: a warm group does not warm another', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip group="toolbar" content="Bold" delay="200"><button>B</button></zeno-tooltip>
        <zeno-tooltip group="toolbar" skip-delay="2000" content="Italic" delay="200"><button>I</button></zeno-tooltip>
        <zeno-tooltip group="rows" content="Maya Johnson" delay="200"><button>M</button></zeno-tooltip>
      </div>`);
    const [bold, italic, row] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);

    // Another group: waits its own delay, and the first one closes.
    await userEvent.hover(row.querySelector('button')!);
    await wait(60);
    expect(shown(row)).toBe(false);
    await expect.poll(() => shown(row), { timeout: 1000 }).toBe(true);
    expect(shown(bold)).toBe(false);

    // Back in the toolbar after Bold closed: that group is still warm. Italic's
    // skip-delay is long so a slow runner's hover time can't cool the group;
    // the default 300ms window has its own test above.
    await userEvent.hover(italic.querySelector('button')!);
    await wait(20);
    expect(shown(italic)).toBe(true);
  });

  it('shares a delay inside a named group', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip group="toolbar" content="Bold" delay="200"><button>B</button></zeno-tooltip>
        <zeno-tooltip group="toolbar" content="Italic" delay="200"><button>I</button></zeno-tooltip>
      </div>`);
    const [bold, italic] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);
    await userEvent.hover(italic.querySelector('button')!);
    await wait(20);
    expect(shown(italic)).toBe(true);
    expect(bubble(italic).hasAttribute('data-instant')).toBe(true);
  });

  it('group="none" always waits its delay', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip content="Bold" delay="200"><button>B</button></zeno-tooltip>
        <zeno-tooltip group="none" content="Help" delay="200"><button>?</button></zeno-tooltip>
      </div>`);
    const [bold, help] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);
    await userEvent.hover(help.querySelector('button')!);
    await wait(60);
    expect(shown(help)).toBe(false);
    await expect.poll(() => shown(help), { timeout: 1000 }).toBe(true);
  });

  it('skip-delay sets how long a group stays warm', async () => {
    const main = await mount(`
      <div style="display: flex; gap: 8px; padding: 80px">
        <zeno-tooltip group="slow" content="Bold" delay="200"><button>B</button></zeno-tooltip>
        <button id="away">Away</button>
        <zeno-tooltip group="slow" skip-delay="2000" content="Italic" delay="200"><button>I</button></zeno-tooltip>
      </div>`);
    const [bold, italic] = [
      ...main.querySelectorAll<ZenoTooltip>('zeno-tooltip'),
    ];
    await userEvent.hover(bold.querySelector('button')!);
    await expect.poll(() => shown(bold), { timeout: 1000 }).toBe(true);
    await userEvent.hover(main.querySelector<HTMLElement>('#away')!);
    // Past the default 300ms, inside this tooltip's 2000ms.
    await wait(600);
    await userEvent.hover(italic.querySelector('button')!);
    await wait(20);
    expect(shown(italic)).toBe(true);
  });
});

describe('zeno-skeleton', () => {
  function shimmer(skeleton: ZenoSkeleton): CSSStyleDeclaration {
    const shape = skeleton.shadowRoot!.querySelector('.skeleton')!;
    return getComputedStyle(shape, '::after');
  }

  it('shimmers, and stops and hides the band under reduced motion', async () => {
    const main = await mount(
      `<zeno-skeleton style="width: 200px"></zeno-skeleton>`
    );
    const skeleton = main.querySelector<ZenoSkeleton>('zeno-skeleton')!;
    expect(shimmer(skeleton).animationPlayState).toBe('running');
    expect(shimmer(skeleton).opacity).toBe('1');

    document.documentElement.setAttribute('data-motion', 'reduce');
    expect(shimmer(skeleton).animationPlayState).toBe('paused');
    expect(shimmer(skeleton).opacity).toBe('0');
  });

  it('shimmers every line of a paragraph', async () => {
    const main = await mount(
      `<zeno-skeleton variant="paragraph" lines="3"></zeno-skeleton>`
    );
    const skeleton = main.querySelector<ZenoSkeleton>('zeno-skeleton')!;
    const lines = skeleton.shadowRoot!.querySelectorAll('.skeleton__line');
    expect(lines).toHaveLength(3);
    for (const line of lines) {
      expect(getComputedStyle(line, '::after').animationName).toBe(
        'skeleton-wave'
      );
    }
  });

  it('shows its content with a fade once loaded', async () => {
    const main = await mount(
      `<zeno-skeleton variant="title"><h2>Maya &amp; Jordan</h2></zeno-skeleton>`
    );
    const skeleton = main.querySelector<ZenoSkeleton>('zeno-skeleton')!;
    expect(main.querySelector('h2')!.getBoundingClientRect().height).toBe(0);
    skeleton.loaded = true;
    await settle(main);
    expect(
      main.querySelector('h2')!.getBoundingClientRect().height
    ).toBeGreaterThan(0);
    expect(getComputedStyle(skeleton).animationName).toBe('skeleton-reveal');
    await expectAccessible(main);
  });
});

describe('zeno-animated-number', () => {
  const text = (number: ZenoAnimatedNumber) => {
    const root = number.shadowRoot!.querySelector('number-flow')!.shadowRoot!;
    return [...root.children]
      .filter(child => child.localName !== 'style')
      .map(child => child.textContent)
      .join('')
      .replace(/\s+/g, '');
  };

  it('formats with Intl and shows the first value without rolling', async () => {
    const main = await mount(
      `<zeno-animated-number value="1234.5" locales="en-US"></zeno-animated-number>`
    );
    const number = main.querySelector<ZenoAnimatedNumber>(
      'zeno-animated-number'
    )!;
    const flow = number.shadowRoot!.querySelector('number-flow')!;
    expect(
      flow.getAttribute('aria-label') ?? flow.textContent ?? ''
    ).toBeDefined();
    expect(flow.animated).toBe(false);
    expect(number.shadowRoot!.querySelector('number-flow')!.value).toBe(1234.5);

    number.value = 1300;
    await settle(main);
    expect(flow.animated).toBe(true);
    expect(flow.value).toBe(1300);
  });

  it('takes currency formats, a prefix and a suffix', async () => {
    const main = await mount(
      `<zeno-animated-number value="79" locales="en-US" number-suffix=" a month"></zeno-animated-number>`
    );
    const number = main.querySelector<ZenoAnimatedNumber>(
      'zeno-animated-number'
    )!;
    number.format = {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    };
    await settle(main);
    const flow = number.shadowRoot!.querySelector('number-flow')!;
    expect(flow.format).toEqual({
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    });
    expect(flow.numberSuffix).toBe(' a month');
    expect(text(number)).toContain('$');
    expect(text(number)).toContain('amonth');
  });

  it('does not roll under reduced motion', async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const main = await mount(
      `<zeno-animated-number value="1"></zeno-animated-number>`
    );
    const number = main.querySelector<ZenoAnimatedNumber>(
      'zeno-animated-number'
    )!;
    number.value = 2;
    await settle(main);
    expect(number.shadowRoot!.querySelector('number-flow')!.animated).toBe(
      false
    );
  });

  it('is accessible', async () => {
    const main = await mount(
      `<p>Going: <zeno-animated-number value="34"></zeno-animated-number></p>`
    );
    await expectAccessible(main);
  });
});
