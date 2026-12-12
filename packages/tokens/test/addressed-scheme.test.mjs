// The Addressed scheme: bordeaux for everything that can be pressed, champagne
// gold for numbers, dusty rose as a supporting tint only, and a tint for each
// of the app's four areas. Checks the rules a value alone cannot show, and
// that every output carries the brand's own roles. Their contrast is checked
// with the other pairs, in contrast.test.mjs.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { generateNativeTokens } from '../native/index.mjs';
import { AREAS } from './contrast-pairs.mjs';

const text = path => readFile(new URL(path, import.meta.url), 'utf8');
const json = async path => JSON.parse(await text(path));

const source = {
  base: await json('../src/tokens/themes/addressed/base.json'),
  light: await json('../src/tokens/themes/addressed/light.json'),
  dark: await json('../src/tokens/themes/addressed/dark.json'),
};
const built = await json('../dist/themes/addressed.json');
const css = await text('../dist/themes/addressed.css');
const zenoCss = await text('../dist/css/tokens.css');
const value = (theme, path) =>
  path.split('.').reduce((node, key) => node[key], built[theme].color).value;

test('bordeaux is the action colour: accent, focus ring, links and selection', () => {
  const wine = source.base.palette.bordeaux['600'].$value;
  assert.equal(wine, '#6e1f2e');
  for (const path of [
    'accent.solid',
    'accent.text',
    'focus.ring',
    'link.default',
  ]) {
    assert.equal(value('light', path), wine, path);
    assert.equal(value('dark', path), '#e0a2ac', path);
  }
  assert.equal(value('light', 'accent.solidHover'), '#5b1826');
  assert.equal(value('dark', 'accent.solidHover'), '#ebbcc3');
  assert.equal(value('light', 'accent.onSolid'), '#ffffff');
  assert.equal(value('dark', 'accent.onSolid'), '#1e0d12');
  assert.equal(value('light', 'background.selected'), '#f4e6e3');
  assert.equal(value('dark', 'background.selected'), '#3a2228');
});

test('the grounds and the ink are the scheme’s', () => {
  const expected = {
    'background.page': ['#f7f2ea', '#140d10'],
    'background.surface': ['#ffffff', '#1c1317'],
    'background.subtle': ['#fbf7f1', '#241a1e'],
    'text.primary': ['#221418', '#f4eae2'],
    'text.secondary': ['#6a5a5e', '#d2c3bc'],
    'figure.text': ['#8c6a2e', '#e1c48a'],
  };
  for (const [path, [light, dark]] of Object.entries(expected)) {
    assert.equal(value('light', path), light, path);
    assert.equal(value('dark', path), dark, path);
  }
  // The third ink is too faint to read on the light grounds (3.07:1 on the
  // page), so there it is only the disabled colour; grey text is the second.
  assert.equal(value('light', 'text.disabled'), '#978789');
  assert.equal(
    value('light', 'text.tertiary'),
    value('light', 'text.secondary')
  );
  assert.equal(value('dark', 'text.tertiary'), '#9e8f8a');
});

test('dusty rose is a supporting tint, and gold is for numbers: neither is ever an action', () => {
  // The old rose ramp is gone; three steps stay, as theme tokens.
  assert.equal(source.base.palette.rose, undefined);
  assert.doesNotMatch(css, /--zeno-palette-rose-/);
  for (const theme of ['light', 'dark']) {
    assert.deepEqual(Object.keys(built[theme].color.support.rose), [
      '100',
      '300',
      '500',
    ]);
    for (const [group, tokens] of Object.entries(source[theme].color)) {
      if (
        group.startsWith('$') ||
        ['figure', 'support', 'group'].includes(group)
      ) {
        continue;
      }
      assert.doesNotMatch(
        JSON.stringify(tokens),
        /\{color\.(figure|support|group)\./,
        `${theme} color.${group} reads a supporting colour`
      );
    }
    // By value too: no control colour is the gold or a rose step.
    const quiet = [
      value(theme, 'figure.text'),
      ...Object.values(built[theme].color.support.rose).map(t => t.value),
    ];
    for (const path of [
      'accent.solid',
      'accent.solidHover',
      'accent.solidActive',
      'accent.border',
      'accent.text',
      'focus.ring',
      'link.default',
      'link.hover',
      'link.active',
      'link.visited',
    ]) {
      // Night's rose 500 sits near the night action on purpose, never on it.
      assert.ok(!quiet.includes(value(theme, path)), `${theme} ${path}`);
    }
  }
});

test('each of the four areas has a fill and an icon, in light and in dark', () => {
  assert.deepEqual(AREAS, ['guests', 'send', 'site', 'day']);
  for (const theme of ['light', 'dark']) {
    assert.deepEqual(Object.keys(built[theme].color.group), AREAS, theme);
    for (const area of AREAS) {
      assert.deepEqual(Object.keys(built[theme].color.group[area]), [
        'fill',
        'icon',
      ]);
    }
    // The send tile is the rose tint.
    assert.equal(
      value(theme, 'group.send.fill'),
      value(theme, 'support.rose.100')
    );
  }
  assert.equal(
    value('light', 'group.guests.icon'),
    value('light', 'figure.text')
  );
});

test('the brand stylesheet declares the new roles in light and in dark, and Zeno has none', () => {
  const names = [
    '--zeno-color-figure-text',
    '--zeno-color-support-rose-100',
    '--zeno-color-support-rose-300',
    '--zeno-color-support-rose-500',
    ...AREAS.flatMap(area => [
      `--zeno-color-group-${area}-fill`,
      `--zeno-color-group-${area}-icon`,
    ]),
  ];
  for (const name of names) {
    assert.equal(css.split(`${name}:`).length - 1, 4, name);
    assert.ok(!zenoCss.includes(`${name}:`), name);
  }
  assert.match(css, /--zeno-palette-bordeaux-600: #6e1f2e;/);
  assert.doesNotMatch(zenoCss, /bordeaux/);
});

test('one face: Futura PT, then Jost, and no serif', () => {
  assert.match(
    css,
    /--zeno-font-family-sans: futura-pt, Jost, system-ui, sans-serif;/
  );
  assert.match(
    css,
    /--zeno-font-family-serif: var\(--zeno-font-family-sans\);/
  );
  assert.doesNotMatch(css, /Newsreader|Plex/);
  const { model } = generateNativeTokens({ brand: 'addressed' });
  const family = name => model.fontFamily.find(f => f.name === name).stack;
  assert.deepEqual(family('sans'), [
    'futura-pt',
    'Jost',
    'system-ui',
    'sans-serif',
  ]);
  assert.deepEqual(family('serif'), family('sans'));
});

test('the Swift and Kotlin files carry the new roles in types of their own', () => {
  const { model, swift, kotlin } = generateNativeTokens({ brand: 'addressed' });
  assert.deepEqual(
    model.groups
      .map(group => [group.type, group.colors.map(c => c.name)])
      .slice(2),
    [
      ['Figure', ['text']],
      ['Support', ['rose100', 'rose300', 'rose500']],
      ['Group', AREAS.flatMap(area => [`${area}Fill`, `${area}Icon`])],
    ]
  );
  // Colors keeps Zeno's own names.
  assert.equal(
    model.semantic.length,
    generateNativeTokens().model.semantic.length
  );
  for (const name of [
    'static let figure = Figure(',
    'static let supportLight = Support(',
    'static let groupDark = Group(',
    'static let bordeaux600 = ',
  ]) {
    assert.ok(swift.includes(name), `Swift: ${name}`);
  }
  for (const name of [
    'val FigureLight = Figure(',
    'val SupportDark = Support(',
    'val GroupLight = Group(',
    'val bordeaux600 = Color(0xFF6E1F2E)',
  ]) {
    assert.ok(kotlin.includes(name), `Kotlin: ${name}`);
  }
  assert.ok(!kotlin.includes(' rose600'));
});
