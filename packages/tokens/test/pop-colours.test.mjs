// The Addressed pop colours: six palette families, `color.pop.<name>` to use
// one by name, and `color.category.1` to `.4` to use four of them in a fixed
// order. Two more are held outside the series, and three were retired.
// Checks that every output carries them, that the order holds, and that no
// control or status colour ever points at one. Their contrast is checked with
// the other pairs, in contrast.test.mjs.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { generateNativeTokens } from '../native/index.mjs';
import { HELD, POP, RETIRED, SERIES } from './contrast-pairs.mjs';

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

const ROLES = ['wash', 'subtle', 'border', 'solid', 'onSolid', 'text'];
const kebab = name => name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const steps = family =>
  Object.keys(source.base.palette[family]).filter(key => !key.startsWith('$'));

test('each pop colour is a ramp with the same steps as the brand ramp', () => {
  assert.equal(POP.length, 6);
  for (const name of POP) {
    assert.deepEqual(steps(name), steps('bordeaux'), name);
    for (const step of steps(name)) {
      assert.match(
        source.base.palette[name][step].$value,
        /^#[0-9a-f]{6}$/,
        `palette.${name}.${step}`
      );
    }
  }
});

test('light and dark give every pop colour and category the same six tokens', () => {
  for (const theme of ['light', 'dark']) {
    assert.deepEqual(Object.keys(built[theme].color.pop), POP, theme);
    assert.deepEqual(
      Object.keys(built[theme].color.category),
      SERIES.map((_, index) => String(index + 1)),
      theme
    );
    for (const group of [
      ...Object.values(built[theme].color.pop),
      ...Object.values(built[theme].color.category),
    ]) {
      assert.deepEqual(Object.keys(group), ROLES, theme);
    }
  }
});

test('the category series is the pop colours in their fixed order', () => {
  assert.deepEqual(SERIES, ['peacock', 'plum', 'wisteria', 'airmailBlue']);
  // Held colours are pop colours, and never part of the series.
  assert.deepEqual(HELD, ['marigold', 'fern']);
  for (const theme of ['light', 'dark']) {
    assert.doesNotMatch(
      JSON.stringify(source[theme].color.category),
      new RegExp(`color\\.pop\\.(${HELD.join('|')})\\.`),
      theme
    );
    SERIES.forEach((name, index) => {
      for (const role of ROLES) {
        assert.equal(
          source[theme].color.category[index + 1][role].$value,
          `{color.pop.${name}.${role}}`,
          `${theme} color.category.${index + 1}.${role}`
        );
        assert.equal(
          built[theme].color.category[index + 1][role].value,
          built[theme].color.pop[name][role].value
        );
      }
    });
  }
});

test('the brand stylesheet declares every pop variable, in light and in dark', () => {
  const groups = [
    ...POP.map(name => `pop-${kebab(name)}`),
    ...SERIES.map((_, index) => `category-${index + 1}`),
  ];
  for (const group of groups) {
    for (const role of ROLES) {
      const name = `--zeno-color-${group}-${kebab(role)}:`;
      // The light rule and the forced-light rule, the system-dark rule and
      // the forced-dark rule.
      assert.equal(css.split(name).length - 1, 4, name);
    }
  }
  for (const name of POP) {
    for (const step of steps(name)) {
      const declaration = `--zeno-palette-${kebab(name)}-${step}: ${source.base.palette[name][step].$value};`;
      assert.equal(css.split(declaration).length - 1, 1, declaration);
    }
  }
  const declared = new Set(
    [...(zenoCss + css).matchAll(/(--zeno-[a-z0-9-]+)\s*:/g)].map(m => m[1])
  );
  const used = [...css.matchAll(/var\((--zeno-[a-z0-9-]+)\)/g)].map(m => m[1]);
  assert.deepEqual([...new Set(used.filter(name => !declared.has(name)))], []);
});

test("Zeno's own tokens do not have them: they belong to the brand", () => {
  assert.doesNotMatch(zenoCss, /--zeno-color-(pop|category)-/);
  assert.doesNotMatch(zenoCss, /--zeno-palette-(peacock|airmail)/);
});

test('the retired colours and the series past four are gone from every output', () => {
  const { swift, kotlin } = generateNativeTokens({ brand: 'addressed' });
  for (const name of RETIRED) {
    assert.equal(source.base.palette[name], undefined, name);
    for (const theme of ['light', 'dark']) {
      assert.equal(built[theme].color.pop[name], undefined, name);
    }
    assert.ok(!css.includes(`-${kebab(name)}-`), `CSS: ${name}`);
    assert.ok(!swift.includes(` ${name}`), `Swift: ${name}`);
    assert.ok(!kotlin.includes(` ${name}`), `Kotlin: ${name}`);
  }
  for (const index of [5, 6, 7, 8, 9]) {
    assert.ok(!css.includes(`--zeno-color-category-${index}-`), `${index}`);
    assert.ok(!swift.includes(` c${index}`), `Swift: c${index}`);
    assert.ok(!kotlin.includes(` c${index}`), `Kotlin: c${index}`);
  }
});

test('no control or status colour points at a pop colour', () => {
  const pop = new RegExp(
    `\\{palette\\.(${POP.join('|')})\\.|\\{color\\.(pop|category)\\.`
  );
  for (const theme of ['light', 'dark']) {
    for (const [group, tokens] of Object.entries(source[theme].color)) {
      // The brand's own decorative groups are not controls or status.
      if (
        group.startsWith('$') ||
        ['pop', 'category', 'figure', 'support', 'group'].includes(group)
      ) {
        continue;
      }
      assert.doesNotMatch(
        JSON.stringify(tokens),
        pop,
        `${theme} color.${group} uses a pop colour`
      );
    }
  }
});

test('the Swift and Kotlin files carry them, in types of their own', () => {
  const { model, swift, kotlin } = generateNativeTokens({ brand: 'addressed' });
  const [pop, category] = model.groups;
  assert.deepEqual(
    model.groups.slice(0, 2).map(group => [group.name, group.type]),
    [
      ['pop', 'Pop'],
      ['category', 'Category'],
    ]
  );
  // Zeno.Colors is Zeno's own list again, as it was before the pop colours.
  assert.ok(!model.semantic.some(c => /^(pop|category)/.test(c.name)));
  assert.equal(
    model.semantic.length,
    generateNativeTokens().model.semantic.length
  );

  const named = group => new Map(group.colors.map(c => [c.name, c]));
  const upper = name => name.charAt(0).toUpperCase() + name.slice(1);
  // 6 colours and 4 places in the series, 6 tokens each.
  assert.equal(pop.colors.length, 36);
  assert.equal(category.colors.length, 24);
  POP.forEach(name => {
    const index = SERIES.indexOf(name);
    for (const role of ROLES) {
      // Zeno.PopLight.peacockSubtle and Zeno.CategoryLight.c1Subtle.
      const byName = named(pop).get(`${name}${upper(role)}`);
      assert.ok(byName, `pop ${name} ${role}`);
      assert.equal(byName.css, `color.pop.${name}.${role}`);
      if (index === -1) continue;
      const inOrder = named(category).get(`c${index + 1}${upper(role)}`);
      assert.ok(inOrder, `category ${index + 1} ${role}`);
      assert.equal(inOrder.css, `color.category.${index + 1}.${role}`);
      assert.deepEqual(inOrder.light, byName.light);
      assert.deepEqual(inOrder.dark, byName.dark);
    }
    assert.ok(
      model.palette.some(p => p.name === `${name}600`),
      name
    );
  });
  for (const name of [
    'struct Pop: Sendable {',
    'static let popLight = Pop(',
    'static let popDark = Pop(',
    'static let pop = Pop(',
    'struct Category: Sendable {',
    'static let categoryLight = Category(',
    'static let categoryDark = Category(',
    'static let category = Category(',
    'static let airmailBlue600 = ',
  ]) {
    assert.ok(swift.includes(name), `Swift: ${name}`);
  }
  for (const name of [
    'data class Pop(',
    'val PopLight = Pop(',
    'val PopDark = Pop(',
    'data class Category(',
    'val CategoryLight = Category(',
    'val CategoryDark = Category(',
    'val airmailBlue600 = Color(0xFF2971C6)',
  ]) {
    assert.ok(kotlin.includes(name), `Kotlin: ${name}`);
  }
  // Zeno's own theme has none.
  const zeno = generateNativeTokens();
  assert.deepEqual(zeno.model.groups, []);
  assert.doesNotMatch(zeno.kotlin, /class (Pop|Category)\(/);
  assert.doesNotMatch(zeno.swift, /struct (Pop|Category)\b/);
});
