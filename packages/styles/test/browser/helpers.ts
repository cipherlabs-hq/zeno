import axe from 'axe-core';
import { afterEach, expect } from 'vitest';
import { userEvent } from 'vitest/browser';

export const THEMES = ['light', 'dark'] as const;

const mounted: HTMLElement[] = [];

afterEach(async () => {
  for (const node of mounted.splice(0)) node.remove();
  document.documentElement.removeAttribute('data-theme');
  await parkPointer();
});

/**
 * Moves the pointer to the bottom-right corner of the viewport, so that no
 * fixture starts a test under it and in its hover state.
 */
export async function parkPointer(): Promise<void> {
  const corner = document.createElement('div');
  corner.style.cssText =
    'position: fixed; right: 0; bottom: 0; width: 2px; height: 2px; z-index: 2147483647';
  document.body.append(corner);
  try {
    await userEvent.hover(corner);
  } finally {
    corner.remove();
  }
}

export function nextFrame(): Promise<void> {
  return new Promise(resolve => requestAnimationFrame(() => resolve()));
}

/** A <main> on the page background, for a test to fill. */
export function stage(): HTMLElement {
  const main = document.createElement('main');
  main.style.cssText =
    'box-sizing: border-box; width: 720px; padding: 16px; background: var(--zeno-color-background-page); color: var(--zeno-color-text-primary); font-family: var(--zeno-font-family-sans)';
  document.body.append(main);
  mounted.push(main);
  return main;
}

/** Adds markup to the page inside a <main> landmark and returns that node. */
export async function mount(markup: string): Promise<HTMLElement> {
  const main = stage();
  main.innerHTML = markup;
  await document.fonts.ready;
  await nextFrame();
  return main;
}

/** Waits until no transition has been running for a few frames. */
export async function settled(): Promise<void> {
  for (let quiet = 0; quiet < 3;) {
    await nextFrame();
    const running = document
      .getAnimations()
      .filter(animation => animation instanceof CSSTransition);
    if (running.length > 0) {
      await Promise.allSettled(running.map(animation => animation.finished));
      quiet = 0;
    } else {
      quiet++;
    }
  }
}

export async function setTheme(theme: (typeof THEMES)[number]): Promise<void> {
  document.documentElement.setAttribute('data-theme', theme);
  await settled();
}

/** Runs axe over `node` in the light theme and again in the dark theme. */
export async function expectAccessible(node: Element): Promise<void> {
  for (const theme of THEMES) {
    await setTheme(theme);
    const { violations } = await axe.run(node, {
      // The fixture is a fragment, not a whole page.
      rules: { region: { enabled: false } },
    });
    const summary = violations.map(
      violation =>
        `${theme}: ${violation.id} (${violation.nodes
          .map(found => found.target.join(' '))
          .join(', ')}): ${violation.help}`
    );
    expect(summary).toEqual([]);
  }
}

/** The computed values of the listed properties. */
export function look(
  element: Element,
  properties: readonly string[],
  pseudo?: string
): Record<string, string> {
  const style = getComputedStyle(element, pseudo);
  return Object.fromEntries(
    properties.map(name => [name, style.getPropertyValue(name)])
  );
}
