import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import { fixtures, prepare } from './fixtures.js';
import { look, mount, nextFrame, settled } from './helpers.js';

// What axe cannot see: the keyboard, narrow and enlarged pages, text spacing,
// right-to-left pages, target sizes and forced colours. The site's
// "Accessibility test results" page reports these, so a change here that
// drops or loosens a check has to change that page too.

declare module 'vitest/browser' {
  interface BrowserCommands {
    forcedColors: (on: boolean) => Promise<void>;
  }
}

const CONTROLS =
  'a[href], button, input, select, textarea, summary, [tabindex]';

const parts = Object.entries(fixtures);

const visible = (element: Element) =>
  element.getClientRects().length > 0 &&
  !element.closest('.zeno-visually-hidden');

const describeElement = (element: Element) =>
  `${element.localName}.${element.className} ${
    element.getAttribute('aria-label') ??
    element.textContent?.trim().slice(0, 20) ??
    ''
  }`.trim();

/** Controls a person can use, in the order they are written. */
function controls(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(CONTROLS)].filter(
    element =>
      visible(element) &&
      !element.matches(':disabled, [aria-disabled="true"], [tabindex="-1"]')
  );
}

/** Of each group of radio buttons, Tab stops at one only. */
function tabStops(root: ParentNode): HTMLElement[] {
  return controls(root).filter(element => {
    if (!element.matches('input[type="radio"]')) return true;
    const { name, form } = element as HTMLInputElement;
    const group = [
      ...root.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    ].filter(radio => radio.name === name && radio.form === form);
    const checked = group.find(radio => radio.checked && !radio.disabled);
    return checked ? checked === element : group[0] === element;
  });
}

/** Text that is cut off, and anything that sticks out of the page. */
function cutOff(root: HTMLElement): string[] {
  const found: string[] = [];
  const edge = root.getBoundingClientRect();
  for (const element of root.querySelectorAll<HTMLElement>('*')) {
    if (!visible(element) || element.closest('svg')) continue;
    const box = element.getBoundingClientRect();
    if (box.right > edge.right + 1 || box.left < edge.left - 1) {
      found.push(`${describeElement(element)} sticks out sideways`);
    }
    const { overflowX, overflowY } = getComputedStyle(element);
    const hides = (value: string) => value === 'hidden' || value === 'clip';
    if (
      element.textContent?.trim() &&
      ((hides(overflowX) && element.scrollWidth > element.clientWidth + 1) ||
        (hides(overflowY) && element.scrollHeight > element.clientHeight + 1))
    ) {
      found.push(`${describeElement(element)} cuts off its text`);
    }
  }
  return found;
}

const style = document.createElement('style');

beforeEach(() => {
  style.textContent = '';
  document.head.append(style);
});

afterEach(async () => {
  style.remove();
  document.documentElement.removeAttribute('dir');
  await commands.forcedColors(false);
  await page.viewport(1280, 800);
});

describe.each(parts)('%s', (_name, markup) => {
  // Safari leaves links and buttons out of the Tab order unless a setting is
  // on, so the order is read in the other two.
  it.skipIf(server.browser === 'webkit')(
    'is reached with Tab, in order, with a focus ring, and lets go',
    async () => {
      const main = await mount(
        `<button id="before">Before</button>${markup}<button id="after">After</button>`
      );
      prepare(main);
      const expected = tabStops(main);
      main.querySelector<HTMLElement>('#before')!.focus();
      const reached: Element[] = [document.activeElement!];
      const noRing: string[] = [];
      for (let presses = 0; presses < 200; presses++) {
        await userEvent.tab();
        const active = document.activeElement!;
        // A date field takes several presses: one for each of its segments.
        if (active === reached.at(-1)) continue;
        reached.push(active);
        if (active.id === 'after') break;
        await settled();
        const { outlineStyle, outlineWidth } = getComputedStyle(active);
        const group = active.closest('.zeno-input-group');
        const groupStyle = group && getComputedStyle(group);
        const ring = [
          { outlineStyle, outlineWidth },
          ...(groupStyle ? [groupStyle] : []),
        ].some(
          ({ outlineStyle: line, outlineWidth: width }) =>
            line !== 'none' && parseFloat(width) >= 2
        );
        if (!ring) noRing.push(describeElement(active));
      }
      expect(reached.map(describeElement)).toEqual(
        expected.map(describeElement)
      );
      expect(noRing).toEqual([]);
    }
  );

  it('fits a page 320 px wide, which is 400% zoom', async () => {
    await page.viewport(320, 640);
    const main = await mount(markup);
    main.style.width = '320px';
    prepare(main);
    await nextFrame();
    expect(cutOff(main)).toEqual([]);
  });

  it('keeps its text at twice the size', async () => {
    style.textContent = ':root { font-size: 200% }';
    const main = await mount(markup);
    prepare(main);
    expect(cutOff(main)).toEqual([]);
  });

  it('keeps its text with the text spacing of WCAG 1.4.12', async () => {
    style.textContent = `* {
      letter-spacing: 0.12em !important;
      line-height: 1.5 !important;
      word-spacing: 0.16em !important;
    }
    p { margin-bottom: 2em !important }`;
    const main = await mount(markup);
    prepare(main);
    expect(cutOff(main)).toEqual([]);
  });

  it('has targets of at least 24 by 24 px', async () => {
    const main = await mount(markup);
    const small = controls(main)
      // A link in a sentence is excepted (WCAG 2.5.8, inline).
      .filter(element => getComputedStyle(element).display !== 'inline')
      .filter(element => {
        // Where a press lands, which can be larger than what is drawn.
        const target = element.closest('label') ?? element;
        target.scrollIntoView({ block: 'center' });
        const { left, right, top, bottom } = target.getBoundingClientRect();
        const middle = { x: (left + right) / 2, y: (top + bottom) / 2 };
        const taken = (x: number, y: number) =>
          target.contains(document.elementFromPoint(x, y));
        return !(
          taken(middle.x - 11.5, middle.y) &&
          taken(middle.x + 11.5, middle.y) &&
          taken(middle.x, middle.y - 11.5) &&
          taken(middle.x, middle.y + 11.5)
        );
      });
    expect(small.map(describeElement)).toEqual([]);
  });

  it('fits a right-to-left page', async () => {
    document.documentElement.dir = 'rtl';
    const main = await mount(markup);
    prepare(main);
    expect(cutOff(main)).toEqual([]);
  });

  // Playwright's WebKit has no forced colours, and nor does Safari.
  it.skipIf(server.browser === 'webkit')(
    'keeps an edge on every control in forced colours',
    async () => {
      await commands.forcedColors(true);
      expect(matchMedia('(forced-colors: active)').matches).toBe(true);
      const main = await mount(markup);
      prepare(main);
      await settled();
      const lost = controls(main)
        .filter(
          element =>
            !element.matches(
              'a, summary, [data-variant="link"], [role="tab"], [role="tabpanel"]'
            )
        )
        .filter(element => {
          const box = element.closest('.zeno-input-group') ?? element;
          const { borderTopWidth, borderTopStyle, outlineStyle } =
            getComputedStyle(box);
          return (
            (parseFloat(borderTopWidth) === 0 || borderTopStyle === 'none') &&
            outlineStyle === 'none'
          );
        });
      expect(lost.map(describeElement)).toEqual([]);
    }
  );
});

// Each pair is the same part, resting and chosen.
const chosen: Record<string, string> = {
  'toggle button': `<button class="zeno-button" data-variant="ghost" aria-pressed="false">Bold</button>
    <button class="zeno-button" data-variant="ghost" aria-pressed="true">Bold</button>`,
  checkbox: `<input class="zeno-checkbox" type="checkbox" aria-label="Off" />
    <input class="zeno-checkbox" type="checkbox" aria-label="On" checked />`,
  switch: `<input class="zeno-switch" type="checkbox" role="switch" aria-label="Off" />
    <input class="zeno-switch" type="checkbox" role="switch" aria-label="On" checked />`,
  radio: `<input class="zeno-radio" type="radio" name="a" aria-label="Off" />
    <input class="zeno-radio" type="radio" name="b" aria-label="On" checked />`,
  tab: `<button class="zeno-tab" role="tab" aria-selected="false">Guests</button>
    <button class="zeno-tab" role="tab" aria-selected="true">Guests</button>`,
  option: `<div class="zeno-option" role="option" aria-selected="false">Fish</div>
    <div class="zeno-option" role="option" aria-selected="true">Fish</div>`,
  card: `<a class="zeno-card" href="#x">Hall</a>
    <a class="zeno-card" href="#x" aria-current="true">Hall</a>`,
  'table row': `<table class="zeno-table"><tbody>
    <tr aria-selected="false"><td>Ada</td></tr>
    <tr aria-selected="true"><td>Ada</td></tr></tbody></table>`,
};

describe.skipIf(server.browser === 'webkit')('in forced colours', () => {
  it.each(Object.entries(chosen))(
    'a chosen %s is told from a resting one',
    async (_name, markup) => {
      await commands.forcedColors(true);
      const main = await mount(markup);
      await settled();
      const [resting, on] = main.querySelectorAll(
        'button, input, .zeno-option, a, tr'
      );
      // Not font weight alone, and not a shadow, which is never drawn here.
      const drawn = (element: Element) => [
        look(element, ['background-color', 'outline-style', 'outline-width']),
        look(element, ['opacity', 'transform'], '::before'),
      ];
      expect(drawn(on)).not.toEqual(drawn(resting));
    }
  );

  it('a busy button hides its label behind the spinner', async () => {
    await commands.forcedColors(true);
    const main = await mount(
      '<button class="zeno-button" aria-busy="true">Saving</button>'
    );
    expect(look(main.querySelector('button')!, ['color'])).toEqual({
      color: 'rgba(0, 0, 0, 0)',
    });
  });
});
