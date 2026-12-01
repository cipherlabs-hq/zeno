// The type registers: the app register is dense but keeps 44px targets on
// touch, and the editorial register takes the paper colour with no texture
// of its own (the grain is the zeno-paper-grain element).

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const css = await readFile(
  new URL('../dist/css/registers.css', import.meta.url),
  'utf8'
);
const tokens = await readFile(
  new URL('../dist/css/tokens.css', import.meta.url),
  'utf8'
);

/** The body of the first rule whose prelude is `selector`, from `from`. */
function block(source, selector, from = 0) {
  const start = source.indexOf(`${selector} {`, from);
  assert.notEqual(start, -1, `no rule for ${selector}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') depth -= 1;
    if (depth === 0) return source.slice(open + 1, i);
  }
  throw new Error(`unterminated rule for ${selector}`);
}

const value = (body, name) =>
  new RegExp(`${name}:\\s*([^;]+);`).exec(body)?.[1].trim();

const APP = ":is(:root, *)[data-register='app']";
const EDITORIAL = ":is(:root, *)[data-register='editorial']";

test('the app register is dense: 32px controls, 28px compact', () => {
  const app = block(css, APP);
  assert.equal(value(app, '--zeno-size-control-md'), '32px');
  assert.equal(value(app, '--zeno-size-control-sm'), '28px');
  assert.equal(value(app, '--zeno-size-control-xs'), '24px');
  assert.equal(value(app, '--zeno-size-control-lg'), '36px');
});

test('on a coarse pointer every app control is at least 44px', () => {
  const touch = block(block(css, '@media (pointer: coarse)'), APP);
  for (const step of ['xs', 'sm', 'md']) {
    assert.equal(
      value(touch, `--zeno-size-control-${step}`),
      'var(--zeno-size-target-touch)'
    );
  }
  assert.equal(value(touch, '--zeno-size-control-lg'), '48px');
  assert.equal(value(tokens, '--zeno-size-target-touch'), '44px');
});

test('the editorial register takes the paper colour and draws no texture', () => {
  const editorial = block(css, EDITORIAL);
  assert.equal(
    value(editorial, 'background-color'),
    'var(--zeno-color-background-paper)'
  );
  assert.doesNotMatch(css, /background-image|data:image|paper-texture/);
  assert.doesNotMatch(tokens, /--zeno-paper-texture/);
});

test('every property the registers read is declared by the tokens', () => {
  const declared = new Set(
    [...(tokens + css).matchAll(/(--zeno-[a-z0-9-]+)\s*:/g)].map(m => m[1])
  );
  const used = [...css.matchAll(/var\((--zeno-[a-z0-9-]+)\)/g)].map(m => m[1]);
  assert.deepEqual([...new Set(used.filter(name => !declared.has(name)))], []);
});
