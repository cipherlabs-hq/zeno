// The Tailwind v4 mapping: every Zeno variable it reads exists, the colours
// stay overridable at runtime (@theme, not inline), and the display font
// follows the register (@theme inline).

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { INLINE, THEMED } from '../tailwind-mapping.mjs';

const read = file =>
  readFile(new URL(`../dist/css/${file}`, import.meta.url), 'utf8');
const [tailwind, tokens, registers] = await Promise.all([
  read('tailwind.css'),
  read('tokens.css'),
  read('registers.css'),
]);
const pkg = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8')
);

/** The body of the first `@theme` or `@theme inline` block. */
function themeBlock(prelude) {
  const start = tailwind.indexOf(`${prelude} {`);
  assert.notEqual(start, -1, prelude);
  return tailwind.slice(start, tailwind.indexOf('\n}', start));
}

test('every Zeno variable the mapping reads is declared', () => {
  const declared = new Set(
    [...(tokens + registers).matchAll(/(--zeno-[a-z0-9-]+)\s*:/g)].map(
      m => m[1]
    )
  );
  const read = [...tailwind.matchAll(/var\((--zeno-[a-z0-9-]+)\)/g)].map(
    m => m[1]
  );
  assert.ok(read.length > 50);
  assert.deepEqual([...new Set(read.filter(name => !declared.has(name)))], []);
});

test('colours, radii, shadows and motion are in @theme, so runtime overrides work', () => {
  const theme = themeBlock('@theme');
  for (const [, entries] of THEMED) {
    for (const [name, zeno] of entries) {
      assert.ok(theme.includes(`${name}: var(--zeno-${zeno});`), name);
    }
  }
  assert.match(theme, /--color-primary: var\(--zeno-color-accent-solid\);/);
});

test('the display font is @theme inline, so it follows the register', () => {
  const inline = themeBlock('@theme inline');
  for (const [name, zeno] of INLINE) {
    assert.ok(inline.includes(`${name}: var(--zeno-${zeno});`), name);
  }
  assert.doesNotMatch(themeBlock('@theme'), /--font-display/);
});

test('each Tailwind variable is mapped once', () => {
  const names = [...tailwind.matchAll(/^\s+(--[a-z0-9-]+):/gm)].map(m => m[1]);
  assert.equal(new Set(names).size, names.length);
});

test('the package exports it', () => {
  assert.deepEqual(pkg.exports['./tailwind.css'], {
    types: './dist/css/tailwind.css.d.ts',
    default: './dist/css/tailwind.css',
  });
});
