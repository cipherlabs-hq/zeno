import { userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { expectAccessible, mount, nextFrame, settle } from './helpers.js';
import {
  toast,
  toastStore,
} from '../../src/components/lit/toaster/toast-store.js';
import type { ZenoToaster } from '../../src/components/lit/toaster/zeno-toaster.js';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function setup(attributes = '') {
  const main = await mount(`<zeno-toaster ${attributes}></zeno-toaster>`);
  const toaster = main.querySelector<ZenoToaster>('zeno-toaster')!;
  return { main, toaster };
}

const shown = (toaster: ZenoToaster) =>
  [
    ...toaster.shadowRoot!.querySelectorAll<HTMLElement>(
      '.toast:not([data-removed])'
    ),
  ].map(element => element.querySelector('.toast__title')!.textContent!.trim());

async function flush(toaster: ZenoToaster) {
  await toaster.updateComplete;
  await nextFrame();
  await toaster.updateComplete;
}

describe('zeno-toaster', () => {
  afterEach(() => {
    toastStore.reset();
    document
      .querySelectorAll('body > zeno-toaster')
      .forEach(element => element.remove());
  });

  it('shows toasts newest first and closes them after their duration', async () => {
    const { toaster } = await setup('duration="300"');
    toast('Guest added');
    toast.success('Saved', { description: 'Your changes are live.' });
    await flush(toaster);
    expect(shown(toaster)).toEqual(['Saved', 'Guest added']);
    const front = toaster.shadowRoot!.querySelector('.toast')!;
    expect(front.querySelector('.toast__content')!.getAttribute('role')).toBe(
      'status'
    );
    expect(front.textContent).toContain('Your changes are live.');

    await wait(450);
    await flush(toaster);
    expect(shown(toaster)).toEqual([]);
  });

  it('pauses while the pointer is on the stack', async () => {
    const { toaster } = await setup('duration="700"');
    toast('Hover keeps me');
    await flush(toaster);
    // Let the entrance finish, so the pointer lands on a still target.
    await wait(300);
    const element = toaster.shadowRoot!.querySelector<HTMLElement>('.toast')!;
    await userEvent.hover(element);
    await wait(900);
    await flush(toaster);
    expect(shown(toaster)).toEqual(['Hover keeps me']);
  });

  it('runs undo and closes', async () => {
    const { main, toaster } = await setup();
    let restored = false;
    toast('Guest removed', { undo: () => (restored = true) });
    await flush(toaster);
    const undo = [
      ...toaster.shadowRoot!.querySelectorAll<HTMLButtonElement>('button'),
    ].find(button => button.textContent!.trim() === 'Undo')!;
    await userEvent.click(undo);
    await settle(main);
    expect(restored).toBe(true);
    expect(shown(toaster)).toEqual([]);
  });

  it('turns a promise into success or error in place', async () => {
    const { toaster } = await setup();
    let finish!: (value: number) => void;
    const pending = new Promise<number>(resolve => (finish = resolve));
    toast.promise(pending, {
      loading: 'Sending texts…',
      success: count => `${count} texts sent`,
      error: 'Could not send',
    });
    await flush(toaster);
    expect(shown(toaster)).toEqual(['Sending texts…']);
    expect(
      toaster.shadowRoot!.querySelector('.toast')!.getAttribute('data-kind')
    ).toBe('loading');

    finish(75);
    await pending;
    await flush(toaster);
    expect(shown(toaster)).toEqual(['75 texts sent']);
    expect(
      toaster.shadowRoot!.querySelector('.toast')!.getAttribute('data-kind')
    ).toBe('success');

    await toast
      .promise(Promise.reject(new Error('x')), {
        loading: 'Saving',
        success: 'Saved',
        error: 'Could not save',
      })
      .catch(() => undefined);
    await flush(toaster);
    expect(shown(toaster)[0]).toBe('Could not save');
    expect(
      toaster.shadowRoot!.querySelector('.toast__content')!.getAttribute('role')
    ).toBe('alert');
  });

  it('closes a toast that is swiped sideways', async () => {
    const { toaster } = await setup();
    toast('Swipe me');
    await flush(toaster);
    const element = toaster.shadowRoot!.querySelector<HTMLElement>('.toast')!;
    const box = element.getBoundingClientRect();
    const y = box.top + box.height / 2;
    const fire = (type: string, x: number) =>
      element.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          composed: true,
          pointerId: 7,
          button: 0,
          clientX: x,
          clientY: y,
        })
      );
    fire('pointerdown', box.left + 20);
    fire('pointermove', box.left + 60);
    fire('pointermove', box.left + 120);
    fire('pointerup', box.left + 120);
    await flush(toaster);
    expect(shown(toaster)).toEqual([]);
  });

  it('springs back from a short swipe', async () => {
    const { toaster } = await setup();
    toast('Stay');
    await flush(toaster);
    const element = toaster.shadowRoot!.querySelector<HTMLElement>('.toast')!;
    const box = element.getBoundingClientRect();
    const y = box.top + box.height / 2;
    element.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: 8,
        button: 0,
        clientX: box.left + 20,
        clientY: y,
      })
    );
    await wait(300);
    element.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerId: 8,
        clientX: box.left + 30,
        clientY: y,
      })
    );
    element.dispatchEvent(
      new PointerEvent('pointerup', {
        pointerId: 8,
        clientX: box.left + 30,
        clientY: y,
      })
    );
    await flush(toaster);
    expect(shown(toaster)).toEqual(['Stay']);
    expect(element.style.getPropertyValue('--swipe-x')).toBe('');
  });

  it('shows at most visible-toasts and keeps the rest out of sight', async () => {
    const { toaster } = await setup('visible-toasts="2"');
    toast('One');
    toast('Two');
    toast('Three');
    await flush(toaster);
    const hidden = toaster.shadowRoot!.querySelectorAll('.toast[data-hidden]');
    expect(hidden).toHaveLength(1);
    expect(hidden[0].textContent).toContain('One');
  });

  it('moves focus to the toasts with Alt+T and closes one with Escape', async () => {
    const { main, toaster } = await setup();
    toast('Keyboard');
    await flush(toaster);
    await userEvent.keyboard('{Alt>}t{/Alt}');
    const element = toaster.shadowRoot!.querySelector<HTMLElement>('.toast')!;
    expect(toaster.shadowRoot!.activeElement).toBe(element);
    await userEvent.keyboard('{Escape}');
    await settle(main);
    expect(shown(toaster)).toEqual([]);
  });

  it('adds a toaster to the page when none is there', async () => {
    toast('No toaster yet');
    const added = document.querySelector<ZenoToaster>('body > zeno-toaster');
    expect(added).not.toBeNull();
    await flush(added!);
    expect(shown(added!)).toEqual(['No toaster yet']);
  });

  it('is accessible', async () => {
    const { main, toaster } = await setup();
    toast.success('Saved', { action: { label: 'View', onClick: () => {} } });
    toast.error('Could not send');
    await flush(toaster);
    await expectAccessible(main);
  });
});
