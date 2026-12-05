import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { fixtures, prepare } from './fixtures.js';
import { expectAccessible, mount, setTheme, THEMES } from './helpers.js';

// Screenshots are compared on Linux only, which is where CI runs: text is
// drawn differently on each operating system, so one set of references
// cannot serve two.
const compareScreenshots = navigator.userAgent.includes('Linux');

describe.each(Object.entries(fixtures))('%s on native HTML', (name, markup) => {
  it('has no axe violations in the light or the dark theme', async () => {
    const main = await mount(markup);
    prepare(main);
    await expectAccessible(main);
  });

  it.runIf(compareScreenshots).each(THEMES)(
    'looks as it did, in the %s theme',
    async theme => {
      const main = await mount(markup);
      prepare(main);
      main.dataset.testid = 'stage';
      await setTheme(theme);
      await expect
        .element(page.getByTestId('stage'))
        .toMatchScreenshot(`${name}-${theme}`);
    }
  );
});
