import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  contrast,
  exactTheme,
  parseHex,
  passes,
  readableTheme,
  themeCss,
  GROUNDS,
} from '../src/lib/brand-theme.ts';
import tokens from '../src/generated/tokens.json' with { type: 'json' };

test('reads a colour as people type it', () => {
  assert.equal(parseHex(' #1E90ff'), '#1e90ff');
  assert.equal(parseHex('0af'), '#00aaff');
  assert.equal(parseHex('red'), null);
});

test('measures contrast as WCAG does', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#767676', '#ffffff').toFixed(2), '4.54');
});

test('uses the grounds of the theme that ships', () => {
  for (const [name, value] of Object.entries(GROUNDS.light)) {
    const token = tokens.theme.find(
      ({ name: found }) => found === `color.background.${name}`
    );
    assert.equal(value, token.value);
    assert.equal(GROUNDS.dark[name], token.dark);
  }
});

test('finds a readable shade for any colour, in both themes', () => {
  const steps = [0, 51, 102, 153, 204, 255];
  const hex = channel => channel.toString(16).padStart(2, '0');
  for (const r of steps) {
    for (const g of steps) {
      for (const b of steps) {
        const brand = `#${hex(r)}${hex(g)}${hex(b)}`;
        for (const mode of ['light', 'dark']) {
          assert.ok(passes(readableTheme(brand, mode)), `${brand} ${mode}`);
        }
      }
    }
  }
});

test('leaves a colour that already reads alone, and flags one that does not', () => {
  assert.equal(
    readableTheme('#1a4fa3', 'light').tokens['accent-solid'],
    '#1a4fa3'
  );
  const yellow = exactTheme('#ffd400', 'light');
  assert.equal(passes(yellow), false);
});

test('writes only tokens that exist', () => {
  const names = new Set(tokens.theme.map(({ variable }) => variable));
  const theme = readableTheme('#0f766e', 'light');
  const css = themeCss(theme, readableTheme('#0f766e', 'dark'));
  for (const [variable] of css.matchAll(/--zeno-[a-z-]+/g)) {
    assert.ok(names.has(variable), variable);
  }
});
