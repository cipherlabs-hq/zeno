import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { composite, contrast, parseColor } from './color.mjs';
import { brandPairs, pairs, TEXT, UI } from './contrast-pairs.mjs';

const read = async path =>
  JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));

// Zeno's own themes, and each brand theme fully resolved: a brand must keep
// every promise Zeno makes, and the ones it makes for tokens of its own.
const sets = {
  zeno: await read('../dist/tokens.json'),
  addressed: await read('../dist/themes/addressed.json'),
  cipherlabs: await read('../dist/themes/cipherlabs.json'),
};

function lookup(built, theme, path) {
  const token = path
    .split('.')
    .reduce((node, key) => node?.[key], built[theme]);
  assert.ok(token, `Token ${path} does not exist in the ${theme} theme`);
  return parseColor(token.value);
}

function measure(built, theme, pair) {
  let bg = lookup(built, theme, pair.bg);
  let fg = lookup(built, theme, pair.fg);
  if (pair.over) {
    bg = composite(bg, lookup(built, theme, pair.over));
  }
  assert.equal(bg[3], 1, `${pair.bg} is translucent and needs "over"`);
  if (fg[3] !== 1) {
    fg = composite(fg, bg);
  }
  return contrast(fg, bg);
}

test('WCAG contrast maths', () => {
  const black = parseColor('#000000');
  const white = parseColor('#fff');
  assert.equal(contrast(black, white), 21);
  assert.equal(contrast(white, white), 1);
  // #767676 on white is the well-known 4.54:1 boundary grey.
  assert.equal(contrast(parseColor('#767676'), white).toFixed(2), '4.54');
  assert.deepEqual(
    composite(parseColor('rgba(0, 0, 0, 0.5)'), white),
    [127.5, 127.5, 127.5, 1]
  );
});

for (const [set, built] of Object.entries(sets)) {
  for (const theme of ['light', 'dark']) {
    for (const [label, min] of [
      ['text 4.5:1', TEXT],
      ['large text and UI boundaries 3:1', UI],
    ]) {
      test(`${set} ${theme} theme: ${label}`, () => {
        // Zeno's pairs, and the ones this brand adds for its own tokens.
        const checked = [...pairs, ...(brandPairs[set] ?? [])].filter(
          pair => pair.min === min
        );
        assert.ok(checked.length > 0);
        const results = checked.map(pair => ({
          pair,
          ratio: measure(built, theme, pair),
        }));
        const failures = results
          .filter(({ pair, ratio }) => ratio < pair.min)
          .map(
            ({ pair, ratio }) =>
              `  ${pair.fg} on ${pair.bg}${pair.over ? ` over ${pair.over}` : ''}: ` +
              `${ratio.toFixed(2)}:1, needs ${pair.min}:1 (${pair.why})`
          );
        const lowest = results.reduce((a, b) => (a.ratio < b.ratio ? a : b));
        console.log(
          `contrast ${set} ${theme} ${min}:1 - ${checked.length} pairs, ${failures.length} failures, ` +
            `lowest ${lowest.ratio.toFixed(2)}:1 (${lowest.pair.fg} on ${lowest.pair.bg})`
        );
        assert.equal(
          failures.length,
          0,
          `${failures.length} contrast failures in the ${set} ${theme} theme:\n${failures.join('\n')}`
        );
      });
    }
  }
}
