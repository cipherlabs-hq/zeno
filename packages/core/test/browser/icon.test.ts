import { afterEach, describe, expect, it, vi } from 'vitest';
import { icons as postalIcons } from '@usezeno/icons';
import { ZenoIcon as PostalIcon } from '@usezeno/icons/zeno-icon';
import { expectAccessible, mount } from './helpers.js';
import {
  FEATHER_TO_POSTAL,
  ZenoIcon,
} from '../../src/components/lit/icon/zeno-icon.js';

const base = (icon: ZenoIcon) =>
  icon.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

describe('zeno-icon', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws the postal icon by name, at the size of the text', async () => {
    const main = await mount(
      '<p style="font-size: 20px"><zeno-icon name="check"></zeno-icon></p>'
    );
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    expect(icon).toBeInstanceOf(PostalIcon);
    const drawing = icon.shadowRoot!.querySelector('svg')!;
    expect(drawing.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(drawing.getAttribute('stroke-width')).toBe('1.5');
    expect(postalIcons.check).toContain(
      drawing.querySelector('path')!.getAttribute('d')
    );
    const box = drawing.getBoundingClientRect();
    expect(box.width).toBe(25);
    expect(box.height).toBe(25);
  });

  it('is decoration without a label and an image with one', async () => {
    const main = await mount(`
      <zeno-icon id="plain" name="check"></zeno-icon>
      <zeno-icon id="named" name="check" label="Done"></zeno-icon>`);
    const plain = base(main.querySelector<ZenoIcon>('#plain')!);
    expect(plain.getAttribute('aria-hidden')).toBe('true');
    expect(plain.hasAttribute('role')).toBe(false);
    const named = base(main.querySelector<ZenoIcon>('#named')!);
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Done');
    expect(named.hasAttribute('aria-hidden')).toBe(false);
    await expectAccessible(main);
  });

  it('shows slotted SVG when it has no name', async () => {
    const main = await mount(`
      <zeno-icon>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>
      </zeno-icon>`);
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    const slot = icon.shadowRoot!.querySelector('slot')!;
    expect(slot.assignedElements()).toHaveLength(1);
    expect(icon.querySelector('svg')!.getBoundingClientRect().width).toBe(20);
  });

  it('uses a file as a mask, so its markup never enters the page', async () => {
    const file =
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="window.__iconRan = true"><circle cx="12" cy="12" r="10"/></svg>'
      );
    const main = await mount(`<zeno-icon></zeno-icon>`);
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    icon.src = file;
    await icon.updateComplete;
    const image = icon.shadowRoot!.querySelector<HTMLElement>('.icon__image')!;
    expect(icon.shadowRoot!.querySelector('svg')).toBeNull();
    expect(getComputedStyle(image).maskImage).toContain('data:image/svg+xml');
    expect(image.getBoundingClientRect().width).toBe(20);
    expect((window as { __iconRan?: boolean }).__iconRan).toBeUndefined();
  });

  it('keeps a quote in the file address from ending the CSS value', async () => {
    const main = await mount(`<zeno-icon></zeno-icon>`);
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    icon.src = 'icons/a").png';
    await icon.updateComplete;
    const image = icon.shadowRoot!.querySelector<HTMLElement>('.icon__image')!;
    expect(getComputedStyle(image).maskImage).toMatch(
      /^url\(".*a%22\)\.png"\)$/
    );
  });

  it('draws every name the Zeno elements use from the postal set', async () => {
    const used = [
      'calendar',
      'check',
      'check-circle',
      'chevron-down',
      'chevron-left',
      'chevron-right',
      'chevron-up',
      'close',
      'copy',
      'external',
      'eye',
      'eye-off',
      'file',
      'file-text',
      'image',
      'info',
      'menu',
      'moon',
      'more',
      'music',
      'person',
      'search',
      'sun',
      'upload',
      'video',
      'warning',
      'alert',
      'x-circle',
    ];
    for (const name of used) expect(Object.keys(postalIcons)).toContain(name);
  });

  it('draws a Feather name with a postal drawing, and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const main = await mount(
      '<zeno-icon name="alert-triangle"></zeno-icon><zeno-icon name="alert-triangle"></zeno-icon>'
    );
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    const path = icon.shadowRoot!.querySelector('svg path')!;
    expect(postalIcons[FEATHER_TO_POSTAL['alert-triangle']]).toContain(
      path.getAttribute('d')
    );
    const messages = warn.mock.calls.map(call => String(call[0]));
    expect(
      messages.filter(message => message.includes('"alert-triangle"'))
    ).toHaveLength(1);
  });

  it('still draws a Feather icon with no postal drawing, deprecated', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const main = await mount(
      '<zeno-icon name="film-reel-x"></zeno-icon><zeno-icon name="filter"></zeno-icon>'
    );
    const filter = main.querySelectorAll<ZenoIcon>('zeno-icon')[1];
    const drawing = filter.shadowRoot!.querySelector('svg')!;
    expect(drawing.hasAttribute('stroke-width')).toBe(false);
    expect(drawing.innerHTML).toContain('polygon');
    expect(
      warn.mock.calls.some(call => String(call[0]).includes('"filter"'))
    ).toBe(true);
  });

  it('keeps an app-registered name over the postal drawing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    ZenoIcon.registerIcon('pin', '<rect width="4" height="4"></rect>');
    try {
      const main = await mount('<zeno-icon name="pin"></zeno-icon>');
      const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
      expect(icon.shadowRoot!.querySelector('rect')).not.toBeNull();
    } finally {
      ZenoIcon.clearIcons();
      // Put the Feather set back for the other tests.
      const { builtInIcons } =
        await import('../../src/components/lit/icon/icon-set.js');
      for (const [name, svg] of Object.entries(builtInIcons)) {
        if (!ZenoIcon.getIcon(name)) ZenoIcon.registerIcon(name, svg);
      }
    }
  });

  it('fills the accent area when active', async () => {
    const main = await mount('<zeno-icon name="envelope" active></zeno-icon>');
    const icon = main.querySelector<ZenoIcon>('zeno-icon')!;
    const accent = icon.shadowRoot!.querySelector('.a')!;
    expect(accent.getAttribute('fill')).toContain('--zeno-icon-accent');
  });

  it('shares the tag with @usezeno/icons/element without a clash', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await import('@usezeno/icons/element');
    expect(customElements.get('zeno-icon')).toBe(ZenoIcon);
    const main = await mount(
      '<zeno-postal-icon name="envelope" size="16"></zeno-postal-icon>'
    );
    const old = main.querySelector('zeno-postal-icon')!;
    expect(old).toBeInstanceOf(PostalIcon);
    expect(old.getBoundingClientRect().width).toBe(16);
  });
});
