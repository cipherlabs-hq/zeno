import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { expectAccessible, mount, settle } from './helpers.js';
import type { ZenoSheet } from '../../src/components/lit/sheet/zeno-sheet.js';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function setup(attributes = '') {
  const main = await mount(`
    <zeno-sheet heading="Maya Johnson" ${attributes}>
      <p>Going · party of 2</p>
      <zeno-button slot="footer">Check in</zeno-button>
    </zeno-sheet>`);
  const sheet = main.querySelector<ZenoSheet>('zeno-sheet')!;
  return { main, sheet };
}

const dialog = (sheet: ZenoSheet) =>
  sheet.shadowRoot!.querySelector<HTMLDialogElement>('dialog')!;

/** Waits for the open or close transition to finish. */
async function transitions(sheet: ZenoSheet) {
  await Promise.allSettled(
    dialog(sheet)
      .getAnimations()
      .map(animation => animation.finished)
  );
}

function drag(sheet: ZenoSheet, from: number, to: number, ms: number) {
  const header =
    sheet.shadowRoot!.querySelector<HTMLElement>('.dialog__header')!;
  const box = header.getBoundingClientRect();
  const x = box.left + 40;
  const fire = (type: string, y: number, timeStamp?: number) =>
    header.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        composed: true,
        pointerId: 3,
        button: 0,
        clientX: x,
        clientY: y,
        ...(timeStamp ? { timeStamp } : {}),
      })
    );
  return (async () => {
    fire('pointerdown', from);
    const steps = 6;
    for (let step = 1; step <= steps; step++) {
      await wait(ms / steps);
      fire('pointermove', from + ((to - from) * step) / steps);
    }
    fire('pointerup', to);
  })();
}

describe('zeno-sheet', () => {
  afterEach(async () => {
    await page.viewport(1280, 800);
    document.documentElement.removeAttribute('data-motion');
  });

  it('is a side panel on a wide screen', async () => {
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    await transitions(sheet);
    expect(dialog(sheet).classList.contains('sheet--end')).toBe(true);
    const box = dialog(sheet).getBoundingClientRect();
    expect(Math.round(box.right)).toBe(window.innerWidth);
    expect(Math.round(box.height)).toBe(window.innerHeight);
  });

  it('is a bottom sheet on a narrow screen', async () => {
    await page.viewport(390, 800);
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    await transitions(sheet);
    expect(dialog(sheet).classList.contains('sheet--bottom')).toBe(true);
    const box = dialog(sheet).getBoundingClientRect();
    expect(Math.round(box.bottom)).toBe(window.innerHeight);
    expect(box.width).toBe(window.innerWidth);
  });

  it('closes when dragged down far enough, through request-close', async () => {
    await page.viewport(390, 800);
    const { main, sheet } = await setup();
    const sources: string[] = [];
    sheet.addEventListener('request-close', event =>
      sources.push((event as CustomEvent).detail.source)
    );
    sheet.show();
    await settle(main);
    await transitions(sheet);
    const closed = new Promise(resolve =>
      sheet.addEventListener('close', resolve, { once: true })
    );
    const top = dialog(sheet).getBoundingClientRect().top;
    await drag(sheet, top + 20, top + 120, 120);
    await Promise.race([closed, wait(3000)]);
    await settle(main);
    expect(sources).toEqual(['drag']);
    expect(sheet.open).toBe(false);
  });

  it('springs back from a short slow drag', async () => {
    await page.viewport(390, 800);
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    await transitions(sheet);
    const before = dialog(sheet).getBoundingClientRect().top;
    await drag(sheet, before + 20, before + 40, 400);
    await wait(700);
    expect(sheet.open).toBe(true);
    expect(
      Math.abs(dialog(sheet).getBoundingClientRect().top - before)
    ).toBeLessThan(2);
  });

  it('rests at snap points and reports the change', async () => {
    await page.viewport(390, 800);
    const { main, sheet } = await setup('snap-points="0.4, 0.9"');
    const seen: number[] = [];
    sheet.addEventListener('snap-change', event =>
      seen.push((event as CustomEvent).detail.index)
    );
    sheet.show();
    await settle(main);
    await transitions(sheet);
    // Opens at the first, 40% of the window.
    const visible = () =>
      window.innerHeight - dialog(sheet).getBoundingClientRect().top;
    expect(Math.abs(visible() - 0.4 * 800)).toBeLessThan(3);

    const top = dialog(sheet).getBoundingClientRect().top;
    await drag(sheet, top + 20, top - 300, 90);
    await wait(700);
    expect(seen).toEqual([1]);
    expect(sheet.activeSnap).toBe(1);
    expect(Math.abs(visible() - 0.9 * 800)).toBeLessThan(3);
  });

  it('keeps the sheet open when request-close is cancelled', async () => {
    await page.viewport(390, 800);
    const { main, sheet } = await setup();
    sheet.addEventListener('request-close', event => event.preventDefault());
    sheet.show();
    await settle(main);
    await transitions(sheet);
    const top = dialog(sheet).getBoundingClientRect().top;
    await drag(sheet, top + 20, top + 400, 120);
    await wait(700);
    expect(sheet.open).toBe(true);
  });

  it('fades instead of sliding under reduced motion', async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    const running = dialog(sheet)
      .getAnimations()
      .filter(animation => animation instanceof CSSTransition);
    for (const animation of running) {
      const timing = animation.effect!.getComputedTiming();
      expect(Number(timing.duration)).toBeLessThanOrEqual(120);
    }
    await transitions(sheet);
    expect(getComputedStyle(dialog(sheet)).transform).toBe('none');
  });

  it('closes with Escape', async () => {
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    await userEvent.keyboard('{Escape}');
    await settle(main);
    expect(sheet.open).toBe(false);
  });

  it('is accessible as a panel and as a bottom sheet', async () => {
    const { main, sheet } = await setup();
    sheet.show();
    await settle(main);
    await expectAccessible(main);
    sheet.close();
    await page.viewport(390, 800);
    await settle(main);
    sheet.show();
    await settle(main);
    await expectAccessible(main);
  });
});
