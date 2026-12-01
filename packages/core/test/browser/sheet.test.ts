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

  describe('peek', () => {
    async function peekSetup() {
      const main = await mount(`
        <div style="display: flex; gap: 8px">
          <ul id="list" style="list-style: none; margin: 0; padding: 0">
            <li><button id="maya">Maya Johnson</button></li>
            <li><button id="jordan">Jordan Ellis</button></li>
          </ul>
          <zeno-sheet heading="Maya Johnson" peek>
            <p id="detail">Going · party of 2</p>
          </zeno-sheet>
        </div>`);
      const sheet = main.querySelector<ZenoSheet>('zeno-sheet')!;
      return { main, sheet };
    }

    it('opens beside the page: not modal, no scrim, page still usable', async () => {
      const { main, sheet } = await peekSetup();
      const jordan = main.querySelector<HTMLButtonElement>('#jordan')!;
      let clicked = 0;
      jordan.addEventListener('click', () => clicked++);
      main.querySelector<HTMLButtonElement>('#maya')!.focus();
      sheet.show();
      await settle(main);
      await transitions(sheet);
      expect(dialog(sheet).open).toBe(true);
      expect(dialog(sheet).matches(':modal')).toBe(false);
      expect(dialog(sheet).classList.contains('sheet--peek')).toBe(true);
      // Focus moved into the panel on opening.
      expect(sheet.shadowRoot!.activeElement).not.toBeNull();
      // The list outside is not inert and takes a real click.
      await userEvent.click(jordan);
      expect(clicked).toBe(1);
      expect(sheet.open).toBe(true);
    });

    it('follows the selection without taking focus back', async () => {
      const { main, sheet } = await peekSetup();
      sheet.show();
      await settle(main);
      const jordan = main.querySelector<HTMLButtonElement>('#jordan')!;
      jordan.focus();
      sheet.heading = 'Jordan Ellis';
      main.querySelector('#detail')!.textContent = 'Pending';
      await settle(main);
      expect(document.activeElement).toBe(jordan);
      expect(
        sheet.shadowRoot!.querySelector('.dialog__heading')!.textContent
      ).toContain('Jordan Ellis');
    });

    it('closes with Escape from the page and returns focus from inside', async () => {
      const { main, sheet } = await peekSetup();
      const maya = main.querySelector<HTMLButtonElement>('#maya')!;
      maya.focus();
      sheet.show();
      await settle(main);
      const sources: string[] = [];
      sheet.addEventListener('request-close', event =>
        sources.push((event as CustomEvent).detail.source)
      );
      await userEvent.keyboard('{Escape}');
      await settle(main);
      expect(sources).toEqual(['escape']);
      expect(sheet.open).toBe(false);
      expect(document.activeElement).toBe(maya);

      // Escape with focus on the page closes it too.
      sheet.show();
      await settle(main);
      main.querySelector<HTMLButtonElement>('#jordan')!.focus();
      await userEvent.keyboard('{Escape}');
      await settle(main);
      expect(sheet.open).toBe(false);
    });

    it('is still a modal bottom sheet on a narrow screen', async () => {
      await page.viewport(390, 800);
      const { main, sheet } = await peekSetup();
      sheet.show();
      await settle(main);
      expect(dialog(sheet).matches(':modal')).toBe(true);
      expect(dialog(sheet).classList.contains('sheet--bottom')).toBe(true);
    });

    describe('when the window crosses 40rem while open', () => {
      const events = (sheet: ZenoSheet) => {
        const seen: string[] = [];
        for (const type of ['open', 'close', 'request-close']) {
          sheet.addEventListener(type, () => seen.push(type));
        }
        return seen;
      };

      it('becomes a modal bottom sheet, keeping focus inside', async () => {
        const { main, sheet } = await peekSetup();
        main.querySelector<HTMLButtonElement>('#maya')!.focus();
        sheet.show();
        await settle(main);
        await transitions(sheet);
        const close =
          sheet.shadowRoot!.querySelector<HTMLElement>('.dialog__close')!;
        close.focus();
        const seen = events(sheet);

        await page.viewport(390, 800);
        await settle(main);
        await wait(50);

        expect(sheet.open).toBe(true);
        expect(dialog(sheet).open).toBe(true);
        expect(dialog(sheet).matches(':modal')).toBe(true);
        expect(dialog(sheet).classList.contains('sheet--bottom')).toBe(true);
        expect(dialog(sheet).classList.contains('sheet--peek')).toBe(false);
        expect(sheet.shadowRoot!.activeElement).toBe(close);
        expect(seen).toEqual([]);
      });

      it('takes focus in when the page had it', async () => {
        const { main, sheet } = await peekSetup();
        sheet.show();
        await settle(main);
        const jordan = main.querySelector<HTMLButtonElement>('#jordan')!;
        jordan.focus();

        await page.viewport(390, 800);
        await settle(main);
        await wait(50);

        expect(dialog(sheet).matches(':modal')).toBe(true);
        expect(document.activeElement).not.toBe(jordan);
        expect(sheet.shadowRoot!.activeElement).not.toBeNull();
      });

      it('becomes a peek panel again, keeping focus and the page usable', async () => {
        await page.viewport(390, 800);
        const { main, sheet } = await peekSetup();
        const maya = main.querySelector<HTMLButtonElement>('#maya')!;
        maya.focus();
        sheet.show();
        await settle(main);
        await transitions(sheet);
        expect(dialog(sheet).matches(':modal')).toBe(true);
        const close =
          sheet.shadowRoot!.querySelector<HTMLElement>('.dialog__close')!;
        close.focus();
        const seen = events(sheet);

        await page.viewport(1280, 800);
        await settle(main);
        await wait(50);

        expect(sheet.open).toBe(true);
        expect(dialog(sheet).open).toBe(true);
        expect(dialog(sheet).matches(':modal')).toBe(false);
        expect(dialog(sheet).classList.contains('sheet--peek')).toBe(true);
        expect(sheet.shadowRoot!.activeElement).toBe(close);
        expect(seen).toEqual([]);
        // No transform left over from the bottom sheet.
        expect(Math.round(dialog(sheet).getBoundingClientRect().right)).toBe(
          window.innerWidth
        );

        // The page takes clicks, and Escape from it still closes.
        const jordan = main.querySelector<HTMLButtonElement>('#jordan')!;
        let clicked = 0;
        jordan.addEventListener('click', () => clicked++);
        await userEvent.click(jordan);
        expect(clicked).toBe(1);
        await userEvent.keyboard('{Escape}');
        await settle(main);
        expect(sheet.open).toBe(false);
        expect(seen).toEqual(['request-close', 'close']);
      });

      it('does not play the entrance again', async () => {
        const { main, sheet } = await peekSetup();
        sheet.show();
        await settle(main);
        await transitions(sheet);

        await page.viewport(390, 800);
        await settle(main);
        const running = dialog(sheet)
          .getAnimations()
          .filter(animation => animation instanceof CSSTransition);
        expect(running).toEqual([]);
      });

      it('closes normally and returns focus after switching', async () => {
        const { main, sheet } = await peekSetup();
        const maya = main.querySelector<HTMLButtonElement>('#maya')!;
        maya.focus();
        sheet.show();
        await settle(main);
        await page.viewport(390, 800);
        await settle(main);
        await wait(50);

        await userEvent.keyboard('{Escape}');
        await settle(main);
        expect(sheet.open).toBe(false);
        expect(dialog(sheet).open).toBe(false);
        expect(document.activeElement).toBe(maya);
      });
    });

    it('is accessible', async () => {
      const { main, sheet } = await peekSetup();
      sheet.show();
      await settle(main);
      await expectAccessible(main);
    });
  });

  it('switches between panel and bottom sheet while open, staying modal', async () => {
    const { main, sheet } = await setup();
    const seen: string[] = [];
    sheet.addEventListener('close', () => seen.push('close'));
    sheet.show();
    await settle(main);
    await transitions(sheet);
    await page.viewport(390, 800);
    await settle(main);
    expect(dialog(sheet).classList.contains('sheet--bottom')).toBe(true);
    expect(dialog(sheet).matches(':modal')).toBe(true);
    await page.viewport(1280, 800);
    await settle(main);
    expect(dialog(sheet).classList.contains('sheet--end')).toBe(true);
    expect(dialog(sheet).matches(':modal')).toBe(true);
    expect(sheet.open).toBe(true);
    expect(seen).toEqual([]);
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
