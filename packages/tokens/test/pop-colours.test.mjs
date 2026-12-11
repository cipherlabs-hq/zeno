// The Addressed pop colours: nine palette families, `color.pop.<name>` to use
// one by name and `color.category.1` to `.9` to use them in a fixed order.
// Checks that every output carries them, that the order holds, and that no
// control or status colour ever points at one. Their contrast is checked with
// the other pairs, in contrast.test.mjs.

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { generateNativeTokens } from '../native/index.mjs';
import { POP } from './contrast-pairs.mjs';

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

test('each pop colour is a ramp with the same steps as rose', () => {
  assert.equal(POP.length, 9);
  for (const name of POP) {
    assert.deepEqual(steps(name), steps('rose'), name);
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
      POP.map((_, index) => String(index + 1)),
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
  // berry, plum, peacock and marigold are the default four, in that order.
  assert.deepEqual(POP.slice(0, 4), ['berry', 'plum', 'peacock', 'marigold']);
  for (const theme of ['light', 'dark']) {
    POP.forEach((name, index) => {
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
    ...POP.map((_, index) => `category-${index + 1}`),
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
  assert.doesNotMatch(zenoCss, /--zeno-palette-(berry|airmail)/);
});

test('no control or status colour points at a pop colour', () => {
  const pop = new RegExp(
    `\\{palette\\.(${POP.join('|')})\\.|\\{color\\.(pop|category)\\.`
  );
  for (const theme of ['light', 'dark']) {
    for (const [group, tokens] of Object.entries(source[theme].color)) {
      if (group.startsWith('$') || group === 'pop' || group === 'category') {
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

test('the Swift and Kotlin files carry them', () => {
  const { model, swift, kotlin } = generateNativeTokens({ brand: 'addressed' });
  const colours = new Map(model.semantic.map(c => [c.name, c]));
  const upper = name => name.charAt(0).toUpperCase() + name.slice(1);
  POP.forEach((name, index) => {
    for (const role of ROLES) {
      const pop = colours.get(`pop${upper(name)}${upper(role)}`);
      const category = colours.get(`category${index + 1}${upper(role)}`);
      assert.ok(pop, `pop ${name} ${role}`);
      assert.deepEqual(category.light, pop.light);
      assert.deepEqual(category.dark, pop.dark);
      assert.ok(swift.includes(`let ${pop.name}: SwiftUI.Color`));
      assert.ok(kotlin.includes(`val ${category.name}: Color,`));
    }
    assert.ok(
      model.palette.some(p => p.name === `${name}600`),
      name
    );
  });
  assert.ok(swift.includes('static let airmailBlue600 = '));
  assert.ok(kotlin.includes('val airmailRed600 = Color(0xFFC82F33)'));
  // Zeno's own theme has none.
  const zeno = generateNativeTokens();
  assert.ok(!zeno.model.semantic.some(c => /^(pop|category)/.test(c.name)));
});
