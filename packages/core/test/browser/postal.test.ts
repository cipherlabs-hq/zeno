import { describe, expect, it } from 'vitest';
import type { ZenoPostmark } from '../../src/components/lit/postmark/zeno-postmark.js';
import type { ZenoStampFrame } from '../../src/components/lit/stamp-frame/zeno-stamp-frame.js';
import type { ZenoCancelLines } from '../../src/components/lit/cancel-lines/zeno-cancel-lines.js';
import type { ZenoPostcard } from '../../src/components/lit/postcard/zeno-postcard.js';
import { expectAccessible, mount, settle } from './helpers.js';

const shadow = (el: Element) => el.shadowRoot!;
const box = (el: Element) => el.getBoundingClientRect();

describe('zeno-postmark', () => {
  it('writes the arc and centre text and is hidden without a label', async () => {
    const main = await mount(
      '<zeno-postmark top="Lisbon" bottom="Jun 14" center="27"></zeno-postmark>'
    );
    const mark = main.querySelector<ZenoPostmark>('zeno-postmark')!;
    const drawing = shadow(mark).querySelector('svg')!;
    const paths = [...shadow(mark).querySelectorAll('textPath')];
    expect(paths.map(path => path.textContent)).toEqual(['Lisbon', 'Jun 14']);
    expect(shadow(mark).textContent).toContain('27');
    expect(drawing.getAttribute('aria-hidden')).toBe('true');
    expect(drawing.hasAttribute('role')).toBe(false);
    expect(drawing.getAttribute('viewBox')).toBe('0 0 140 140');
  });

  it('becomes an image named by its label', async () => {
    const main = await mount(
      '<zeno-postmark label="Postmarked in Lisbon" top="Lisbon" bottom="Jun 14"></zeno-postmark>'
    );
    const drawing = shadow(main.querySelector('zeno-postmark')!).querySelector(
      'svg'
    )!;
    expect(drawing.getAttribute('role')).toBe('img');
    expect(drawing.getAttribute('aria-label')).toBe('Postmarked in Lisbon');
    expect(drawing.hasAttribute('aria-hidden')).toBe(false);
  });

  it('adds four cancel lines and doubles its width', async () => {
    const main = await mount(
      '<zeno-postmark top="A" bottom="B"></zeno-postmark>'
    );
    const mark = main.querySelector<ZenoPostmark>('zeno-postmark')!;
    const ring = box(mark).width;
    const pathsBefore = shadow(mark).querySelectorAll('path').length;
    mark.cancelLines = true;
    await settle(main);
    expect(shadow(mark).querySelectorAll('path').length - pathsBefore).toBe(4);
    expect(shadow(mark).querySelector('svg')!.getAttribute('viewBox')).toBe(
      '0 0 280 140'
    );
    expect(box(mark).width).toBeCloseTo(ring * 2, 0);
  });

  it('takes its ink from --postal-ink', async () => {
    const main = await mount(
      '<zeno-postmark style="--postal-ink: rgb(1, 2, 3)" top="A" bottom="B"></zeno-postmark>'
    );
    expect(getComputedStyle(main.querySelector('zeno-postmark')!).color).toBe(
      'rgb(1, 2, 3)'
    );
  });

  it('has no axe violations', async () => {
    const main = await mount(`
      <zeno-postmark top="Lisbon" bottom="Jun 14" center="27"></zeno-postmark>
      <zeno-postmark cancel-lines label="Postmarked in Lisbon" top="Lisbon" bottom="Jun 14"></zeno-postmark>`);
    await expectAccessible(main);
  });
});

describe('zeno-stamp-frame', () => {
  const content =
    '<div class="art" style="height: 100%; background: gray"></div>';

  it('keeps the ratio of width to height', async () => {
    const main = await mount(`
      <div style="width: 300px">
        <zeno-stamp-frame>${content}</zeno-stamp-frame>
      </div>
      <div style="width: 200px">
        <zeno-stamp-frame width="400" height="200">${content}</zeno-stamp-frame>
      </div>`);
    const [tall, wide] = [
      ...main.querySelectorAll<ZenoStampFrame>('zeno-stamp-frame'),
    ];
    expect(box(tall!).height).toBeCloseTo(380, 0);
    expect(box(wide!).height).toBeCloseTo(100, 0);
  });

  it('insets the content on perforated paper', async () => {
    const main = await mount(
      `<div style="width: 300px"><zeno-stamp-frame>${content}</zeno-stamp-frame></div>`
    );
    const frame = main.querySelector('zeno-stamp-frame')!;
    const edge = shadow(frame).querySelector('[part="edge"]')!;
    // 16 holes across and 20 down, on each of two sides.
    expect(edge.getAttribute('d')!.match(/a6,6 /g)).toHaveLength(72);
    const art = box(frame.querySelector('.art')!);
    expect(art.left - box(frame).left).toBeCloseTo(18, 0);
    expect(art.top - box(frame).top).toBeCloseTo(18, 0);
    expect(
      shadow(frame).querySelector<HTMLElement>('[part="footer"]')!.hidden
    ).toBe(true);
  });

  it('shows the footer strip only when it has content', async () => {
    const main = await mount(`
      <div style="width: 300px">
        <zeno-stamp-frame>${content}<span slot="footer">0.50</span></zeno-stamp-frame>
      </div>`);
    const frame = main.querySelector('zeno-stamp-frame')!;
    const footer = shadow(frame).querySelector<HTMLElement>('[part="footer"]')!;
    expect(footer.hidden).toBe(false);
    expect(footer.checkVisibility()).toBe(true);
    const art = box(frame.querySelector('.art')!);
    // The content ends above the 44-unit strip.
    expect(box(frame).bottom - art.bottom).toBeCloseTo(18 + 44, 0);

    frame.querySelector('[slot="footer"]')!.remove();
    await settle(main);
    expect(footer.hidden).toBe(true);
  });

  it('cuts the content to the edge when inset is 0', async () => {
    const main = await mount(
      `<div style="width: 300px"><zeno-stamp-frame inset="0">${content}</zeno-stamp-frame></div>`
    );
    const frame = main.querySelector('zeno-stamp-frame')!;
    const part = shadow(frame).querySelector<HTMLElement>('[part="content"]')!;
    expect(shadow(frame).querySelector('[part="edge"]')).toBeNull();
    expect(getComputedStyle(part).maskImage).toContain('data:image/svg+xml');
    expect(box(frame.querySelector('.art')!).width).toBeCloseTo(300, 0);
  });

  it('has no axe violations', async () => {
    const main = await mount(`
      <div style="width: 200px">
        <zeno-stamp-frame>${content}<span slot="footer">Zeno</span></zeno-stamp-frame>
        <zeno-stamp-frame inset="0">${content}</zeno-stamp-frame>
      </div>`);
    await expectAccessible(main);
  });
});

describe('zeno-cancel-lines', () => {
  it('draws one wave per line, hidden from assistive technology', async () => {
    const main = await mount(
      '<zeno-cancel-lines lines="5"></zeno-cancel-lines>'
    );
    const lines = main.querySelector<ZenoCancelLines>('zeno-cancel-lines')!;
    const drawing = shadow(lines).querySelector('svg')!;
    expect(drawing.querySelectorAll('path')).toHaveLength(5);
    expect(drawing.getAttribute('aria-hidden')).toBe('true');
    lines.lines = 2;
    await settle(main);
    expect(drawing.querySelectorAll('path')).toHaveLength(2);
  });

  it('fills the width it is given', async () => {
    const main = await mount(
      '<div style="width: 240px"><zeno-cancel-lines></zeno-cancel-lines></div>'
    );
    expect(box(main.querySelector('zeno-cancel-lines')!).width).toBe(240);
  });

  it('has no axe violations', async () => {
    const main = await mount('<zeno-cancel-lines></zeno-cancel-lines>');
    await expectAccessible(main);
  });
});

describe('zeno-paper-grain', () => {
  const markup = `
    <div class="panel" style="position: relative; width: 200px; height: 100px">
      <button type="button">Under the grain</button>
      <zeno-paper-grain strength="0.2"></zeno-paper-grain>
    </div>`;

  it('covers its parent and lets clicks through', async () => {
    const main = await mount(markup);
    const grain = main.querySelector('zeno-paper-grain')!;
    const button = main.querySelector('button')!;
    expect(box(grain).width).toBe(200);
    expect(box(grain).height).toBe(100);
    const at = box(button);
    expect(document.elementFromPoint(at.left + 4, at.top + 4)).toBe(button);
  });

  it('sets the strength of the grain', async () => {
    const main = await mount(markup);
    const matrix = shadow(main.querySelector('zeno-paper-grain')!)
      .querySelector('feColorMatrix')!
      .getAttribute('values')!;
    expect(matrix.trim().split(/\s+/).at(-2)).toBe('0.2');
  });

  it('has no axe violations', async () => {
    const main = await mount(markup);
    await expectAccessible(main);
  });
});

describe('zeno-postcard', () => {
  const markup = `
    <div style="width: 640px">
      <zeno-postcard>
        <p>Arrived safely.</p>
        <zeno-stamp-frame slot="stamp"><div style="height: 100%"></div></zeno-stamp-frame>
        <zeno-postmark slot="postmark" top="Lisbon" bottom="Jun 14"></zeno-postmark>
        <span slot="address">Alex Example</span>
        <span slot="address">12 Sample Street</span>
      </zeno-postcard>
    </div>`;

  it('shows the label, message, stamp and address side by side', async () => {
    const main = await mount(markup);
    const card = main.querySelector<ZenoPostcard>('zeno-postcard')!;
    const header = shadow(card).querySelector('[part="header"]')!;
    expect(header.textContent!.trim()).toBe('Post card');
    expect(getComputedStyle(header).textTransform).toBe('uppercase');
    const message = box(card.querySelector('p')!);
    const stamp = box(card.querySelector('zeno-stamp-frame')!);
    const address = box(card.querySelector('[slot="address"]')!);
    expect(stamp.left).toBeGreaterThan(message.right);
    expect(address.left).toBeGreaterThan(message.right);
    expect(address.top).toBeGreaterThan(stamp.top);
    // The address lines are ruled, and no empty rules are drawn.
    expect(
      getComputedStyle(card.querySelector('[slot="address"]')!)
        .borderBottomWidth
    ).toBe('1px');
    expect(shadow(card).querySelectorAll('[part="rule"]')).toHaveLength(0);
    expect(shadow(card).querySelector('.postcard__placeholder')).toBeNull();
  });

  it('puts the postmark over the stamp', async () => {
    const main = await mount(markup);
    const card = main.querySelector('zeno-postcard')!;
    const stamp = box(card.querySelector('zeno-stamp-frame')!);
    const mark = box(card.querySelector('zeno-postmark')!);
    expect(mark.right).toBeGreaterThan(stamp.left);
    expect(mark.left).toBeLessThan(stamp.left);
    expect(mark.bottom).toBeGreaterThan(stamp.top);
    // Sized for the corner, not stretched to the stamp's width.
    expect(card.querySelector<HTMLElement>('zeno-postmark')!.offsetWidth).toBe(
      96
    );
  });

  it('draws empty lines and an empty stamp box when those slots are empty', async () => {
    const main = await mount(
      '<zeno-postcard header-text="Carte postale" address-lines="4"><p>Hi</p></zeno-postcard>'
    );
    const card = main.querySelector<ZenoPostcard>('zeno-postcard')!;
    expect(shadow(card).querySelectorAll('[part="rule"]')).toHaveLength(4);
    expect(shadow(card).querySelector('.postcard__placeholder')).not.toBeNull();
    expect(
      shadow(card).querySelector('[part="header"]')!.textContent!.trim()
    ).toBe('Carte postale');

    const line = document.createElement('span');
    line.slot = 'address';
    line.textContent = 'Alex Example';
    card.append(line);
    await settle(main);
    expect(shadow(card).querySelectorAll('[part="rule"]')).toHaveLength(0);
  });

  it('stacks the two sides when narrow, message first', async () => {
    const main = await mount(markup.replace('width: 640px', 'width: 320px'));
    const card = main.querySelector('zeno-postcard')!;
    const message = box(card.querySelector('p')!);
    const stamp = box(card.querySelector('zeno-stamp-frame')!);
    expect(stamp.top).toBeGreaterThan(message.bottom);
  });

  it('has no axe violations', async () => {
    const main = await mount(markup);
    await expectAccessible(main);
  });
});
