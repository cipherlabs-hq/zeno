import { afterEach, describe, expect, it, vi } from 'vitest';
import { prefersReducedMotion } from './motion.js';

function setSystem(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('reduce'),
  }));
}

describe('prefersReducedMotion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('data-motion');
    document.body.innerHTML = '';
  });

  it('follows the system setting when nothing overrides it', () => {
    setSystem(true);
    expect(prefersReducedMotion()).toBe(true);
    setSystem(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('lets data-motion on an ancestor override the system', () => {
    setSystem(false);
    document.documentElement.setAttribute('data-motion', 'reduce');
    const child = document.createElement('div');
    document.body.append(child);
    expect(prefersReducedMotion(child)).toBe(true);

    setSystem(true);
    document.documentElement.setAttribute('data-motion', 'full');
    expect(prefersReducedMotion(child)).toBe(false);
  });

  it('finds the setting from inside a shadow root', () => {
    setSystem(false);
    const host = document.createElement('div');
    host.setAttribute('data-motion', 'reduce');
    const inner = document.createElement('span');
    host.attachShadow({ mode: 'open' }).append(inner);
    document.body.append(host);
    expect(prefersReducedMotion(inner)).toBe(true);
  });
});
