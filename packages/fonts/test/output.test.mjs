// Checks the built stylesheets: every url() names a file that was copied,
// only woff2 ships, Newsreader is Latin only and its italic is on its own.

import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url);
const read = name => readFile(new URL(name, dist), 'utf8');
const SHEETS = [
  'fonts.css',
  'ibm-plex-sans.css',
  'ibm-plex-serif.css',
  'newsreader.css',
  'newsreader-italic.css',
];

test('every url() in every stylesheet points at a copied woff2', async () => {
  for (const sheet of SHEETS) {
    const css = await read(sheet);
    const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map(match => match[1]);
    assert.ok(urls.length > 0, `${sheet} names no files`);
    for (const url of urls) {
      assert.match(url, /^\.\/files\/[^/]+\.woff2$/, `${sheet}: ${url}`);
      await access(new URL(url, dist));
    }
  }
});

test('only the files the stylesheets name are shipped', async () => {
  const named = new Set();
  for (const sheet of SHEETS) {
    for (const match of (await read(sheet)).matchAll(/\.\/files\/([^)]+)/g)) {
      named.add(match[1]);
    }
  }
  const shipped = await readdir(new URL('files/', dist));
  assert.deepEqual(shipped.sort(), [...named].sort());
});

test('Newsreader is Latin only, and its italic loads on its own', async () => {
  const roman = await read('newsreader.css');
  const italic = await read('newsreader-italic.css');
  assert.doesNotMatch(roman + italic, /latin-ext|cyrillic|vietnamese/);
  assert.doesNotMatch(roman, /font-style: italic/);
  assert.match(italic, /font-style: italic/);
  assert.doesNotMatch(await read('fonts.css'), /Newsreader/);
});

test('family names match the font tokens', async () => {
  assert.match(await read('fonts.css'), /font-family: 'Jost';/);
  assert.match(await read('fonts.css'), /font-family: 'IBM Plex Mono';/);
  assert.doesNotMatch(await read('fonts.css'), /IBM Plex Sans/);
  assert.match(
    await read('ibm-plex-sans.css'),
    /font-family: 'IBM Plex Sans';/
  );
  assert.match(await read('newsreader.css'), /font-family: 'Newsreader';/);
});

test('each family ships its licence', async () => {
  const licences = await readdir(new URL('ofl/', dist));
  assert.deepEqual(licences.sort(), [
    'ibm-plex-mono.txt',
    'ibm-plex-sans.txt',
    'ibm-plex-serif.txt',
    'jost.txt',
    'newsreader.txt',
  ]);
});
