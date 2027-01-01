import { createRoot } from 'react-dom/client';
import {
  Button,
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
  Popover,
} from 'react-aria-components';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { mount, nextFrame, settled, stage } from './helpers';

const cleanups: (() => void)[] = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  document.documentElement.removeAttribute('data-motion');
});

async function render(ui: React.ReactNode): Promise<HTMLElement> {
  const main = stage();
  const root = createRoot(main);
  cleanups.push(() => root.unmount());
  root.render(ui);
  await expect.poll(() => main.querySelector('button')).not.toBeNull();
  return main;
}

const opacity = (element: Element): number =>
  Number(getComputedStyle(element).opacity);

/** The element's running transitions, stopped `part` of the way through. */
function holdAt(element: Element, part: number): void {
  for (const animation of element.getAnimations()) {
    animation.pause();
    const { duration } = animation.effect!.getComputedTiming();
    animation.currentTime = Number(duration) * part;
  }
}

describe('motion', () => {
  it.each(['zeno-modal', 'zeno-popover'])(
    '%s, closed while it opens, turns back from where it is',
    async name => {
      // Long steps, so that the test is never late.
      const slow = {
        '--zeno-motion-duration-xs': '5s',
        '--zeno-motion-duration-sm': '5s',
        '--zeno-motion-duration-md': '5s',
        '--zeno-motion-duration-lg': '5s',
      } as React.CSSProperties;
      const content = <Dialog aria-label="Guests">Ada</Dialog>;
      const main = await render(
        <DialogTrigger>
          <Button className="zeno-button">Open</Button>
          {name === 'zeno-modal' ? (
            <ModalOverlay className="zeno-overlay" style={slow}>
              <Modal className={name}>{content}</Modal>
            </ModalOverlay>
          ) : (
            <Popover className={name} style={slow}>
              {content}
            </Popover>
          )}
        </DialogTrigger>
      );
      await userEvent.click(main.querySelector('button')!);
      const box = (): Element => document.querySelector(`.${name}`)!;
      await expect.poll(() => box()?.getAnimations().length).toBeGreaterThan(0);
      holdAt(box(), 0.05);
      const before = opacity(box());
      expect(before).toBeGreaterThan(0);
      expect(before).toBeLessThan(0.9);

      await userEvent.keyboard('{Escape}');
      await expect.poll(() => box().hasAttribute('data-exiting')).toBe(true);
      await nextFrame();
      expect(opacity(box())).toBeLessThanOrEqual(before + 0.01);

      for (const animation of document.getAnimations()) animation.finish();
      await expect.poll(() => box()).toBeNull();
    }
  );

  it('a native dialog arrives, and ends fully shown', async () => {
    const main = await mount(
      '<dialog class="zeno-modal" aria-label="Guests">Ada</dialog>'
    );
    const dialog = main.querySelector('dialog')!;
    dialog.showModal();
    const moved = dialog
      .getAnimations()
      .map(animation => (animation as CSSTransition).transitionProperty);
    expect(moved.sort()).toEqual(['opacity', 'transform']);
    await settled();
    expect(opacity(dialog)).toBe(1);
    dialog.close();
    expect(getComputedStyle(dialog).display).toBe('none');
  });

  it('a native dialog only fades under reduced motion', async () => {
    document.documentElement.setAttribute('data-motion', 'reduce');
    const main = await mount(
      '<dialog class="zeno-modal" aria-label="Guests">Ada</dialog>'
    );
    const dialog = main.querySelector('dialog')!;
    dialog.showModal();
    holdAt(dialog, 0);
    expect(opacity(dialog)).toBe(0);
    const { transform } = getComputedStyle(dialog);
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(transform);
  });

  it.each([
    ['bottom', 1],
    ['top end', -1],
  ])('a toast at the %s arrives from that edge', async (placement, side) => {
    const main = await mount(
      `<div class="zeno-toast-region" data-placement="${placement}" role="status">
         <div class="zeno-toast">Invitation sent</div>
       </div>`
    );
    const toast = main.querySelector('.zeno-toast')!;
    holdAt(toast, 0);
    const { m42 } = new DOMMatrix(getComputedStyle(toast).transform);
    expect(Math.sign(m42)).toBe(side);
  });
});
