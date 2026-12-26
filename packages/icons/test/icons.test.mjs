// Checks the drawings and the generated code. Run after `build`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const names = readdirSync(resolve(root, 'svg'))
  .filter(f => f.endsWith('.svg'))
  .map(f => f.slice(0, -4));
const source = name =>
  readFileSync(resolve(root, 'svg', `${name}.svg`), 'utf8').trim();
const ROOT =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">';

test('names are kebab-case', () => {
  for (const name of names)
    assert.match(name, /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, name);
});

test('every drawing shares the root: 24 grid, 1.5 round stroke, currentColor', () => {
  for (const name of names) assert.ok(source(name).startsWith(ROOT), name);
});

test('drawings use only plain shapes and never set their own stroke width or colour', () => {
  for (const name of names) {
    const inner = source(name).slice(ROOT.length, -'</svg>'.length);
    const tags = [...inner.matchAll(/<([a-z]+)/g)].map(m => m[1]);
    for (const tag of tags)
      assert.ok(['path', 'circle', 'g'].includes(tag), `${name}: <${tag}>`);
    assert.doesNotMatch(
      inner,
      /stroke-width|style=|#[0-9a-f]{3,6}|<text|<image|href=/i,
      name
    );
    for (const m of inner.matchAll(/fill="([^"]+)"/g))
      assert.ok(
        ['none', 'currentColor'].includes(m[1]),
        `${name}: fill ${m[1]}`
      );
    for (const m of inner.matchAll(/stroke="([^"]+)"/g))
      assert.equal(m[1], 'none', `${name}: stroke ${m[1]}`);
  }
});

test('coordinates stay on the 24px artboard', () => {
  for (const name of names) {
    for (const m of source(name).matchAll(/ d="([^"]+)"/g)) {
      // Absolute M/L/H/V moves and the absolute end points of arcs and curves.
      for (const n of m[1].match(/-?\d*\.?\d+/g) ?? []) {
        assert.ok(Math.abs(Number(n)) <= 24, `${name}: ${n}`);
      }
    }
  }
});

test('the generated modules are up to date', () => {
  execFileSync(process.execPath, [
    resolve(root, 'scripts/build-icons.mjs'),
    '--check',
  ]);
});

test('the lucide map points only at real icons, and every icon but the new ones replaces something', async () => {
  const { LUCIDE_TO_ZENO } = await import('../dist/lucide-map.js');
  const targets = new Set(Object.values(LUCIDE_TO_ZENO).map(v => v.icon));
  for (const t of targets) assert.ok(names.includes(t), t);
  const NEW = new Set([
    'address-label',
    'file',
    'file-text',
    'video',
    'music',
    // Dental
    'aligner',
    'aligner-case',
    'dental-scan',
    'smile',
    'teeth-crowded',
    'teeth-spaced',
    'tooth',
    'tooth-check',
    'toothbrush',
  ]);
  for (const name of names)
    if (!NEW.has(name))
      assert.ok(targets.has(name), `${name} has no lucide entry`);
});

test('svgFor builds a labelled or a hidden svg', async () => {
  const { svgFor, iconNames } = await import('../dist/index.js');
  assert.deepEqual([...iconNames].sort(), [...names].sort());
  const hidden = svgFor('envelope', { size: 16 });
  assert.match(hidden, /width="16"/);
  assert.match(hidden, /aria-hidden="true"/);
  const labelled = svgFor('assist', {
    label: 'Draft with "Stamp"',
    active: true,
  });
  assert.match(
    labelled,
    /role="img" aria-label="Draft with &quot;Stamp&quot;"/
  );
  assert.match(labelled, /class="a" fill="var\(--zeno-icon-accent/);
});

test('the sprite has one symbol per icon', () => {
  const sprite = readFileSync(resolve(root, 'dist/sprite.svg'), 'utf8');
  for (const name of names) assert.ok(sprite.includes(`id="zi-${name}"`), name);
});

test('React components render inline svg', async () => {
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server').catch(
    () => ({})
  );
  const { EnvelopeIcon, Icon } = await import('../dist/react.js');
  assert.equal(typeof EnvelopeIcon.render, 'function');
  if (!renderToStaticMarkup) return;
  const out = renderToStaticMarkup(
    React.createElement(Icon, { name: 'pin', size: 16 })
  );
  assert.match(out, /^<svg[^>]+data-icon="pin"/);
});
