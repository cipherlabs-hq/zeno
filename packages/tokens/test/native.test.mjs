// The native token files: the Swift and Kotlin output has the expected shape,
// every colour of a theme is there in light and in dark, an application can
// add its own colours, and --check tells a stale file from a current one.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  appRegisterSizes,
  generateNativeTokens,
  ident,
  JVM_MAX_SLOTS,
  kotlinColorSlots,
  listNativeThemes,
  parseColor,
  renderKotlin,
  renderSwift,
  writeNativeTokens,
} from '../native/index.mjs';

const file = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(file(path), 'utf8'));

const pkg = json('../package.json');
const tokens = json('../dist/tokens.json');
const brands = readdirSync(file('../src/tokens/themes'), {
  withFileTypes: true,
})
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();

const scratch = mkdtempSync(join(tmpdir(), 'zeno-native-'));
after(() => rmSync(scratch, { recursive: true, force: true }));

/** Every colour token of a theme tree as [dotted name, value]. */
function colours(tree, prefix = []) {
  if ('value' in tree) return [[prefix.join('.'), tree.value]];
  return Object.entries(tree).flatMap(([key, node]) =>
    colours(node, [...prefix, key])
  );
}

const themeOf = brand =>
  brand === 'zeno' ? tokens : json(`../dist/themes/${brand}.json`);

const hex = ({ r, g, b }) =>
  [r, g, b].map(n => n.toString(16).toUpperCase().padStart(2, '0')).join('');
const alpha = ({ a }) =>
  Math.round(a * 255)
    .toString(16)
    .toUpperCase()
    .padStart(2, '0');

/** The text between `start` and the first line that is `end`. */
function section(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, `no "${start}"`);
  const to = source.indexOf(end, from);
  assert.notEqual(to, -1, `"${start}" is not closed`);
  return source.slice(from, to);
}

const balanced = source =>
  ['{}', '()', '[]'].every(
    ([open, close]) => source.split(open).length === source.split(close).length
  );

test('the themes are Zeno, then every brand in src/tokens/themes', () => {
  assert.deepEqual(listNativeThemes(), ['zeno', ...brands]);
  assert.ok(brands.includes('addressed'));
});

test('the build writes a Swift and a Kotlin file for every theme', () => {
  for (const theme of listNativeThemes()) {
    const built = generateNativeTokens({ brand: theme });
    for (const [kind, name] of [
      ['swift', 'ZenoTokens.swift'],
      ['kotlin', 'ZenoTokens.kt'],
    ]) {
      assert.equal(
        readFileSync(file(`../dist/native/${theme}/${name}`), 'utf8'),
        built[kind],
        `dist/native/${theme}/${name} is not what the generator writes`
      );
    }
  }
});

test('every package export for a native file is built', () => {
  assert.equal(pkg.exports['./native/*'], './dist/native/*');
  assert.equal(pkg.exports['./native'].default, './native/index.mjs');
  assert.equal(pkg.bin['zeno-tokens-native'], './native/cli.mjs');
  assert.ok(pkg.files.includes('native'));
});

for (const theme of ['zeno', ...brands]) {
  const { swift, kotlin, model } = generateNativeTokens({ brand: theme });
  // Zeno's own colour groups are in `Colors`. A group only the brand has
  // (`color.pop`) is a type of its own, checked further down.
  const own = name => !(name.split('.')[0] in tokens.light.color);
  const everyLight = colours(themeOf(theme).light.color);
  const light = everyLight.filter(([name]) => !own(name));
  const dark = new Map(colours(themeOf(theme).dark.color));

  test(`${theme}: the Swift file has the expected shape`, () => {
    assert.match(swift, /^\/\/ Zeno design tokens for SwiftUI\./);
    assert.match(swift, /\nimport SwiftUI\nimport UIKit\n/);
    assert.match(swift, /\nenum Zeno \{\n/);
    assert.ok(swift.includes(`static let version = "${pkg.version}"`));
    for (const name of [
      'struct Colors: Sendable',
      'static let light = Colors(',
      'static let dark = Colors(',
      'static let color = Colors(',
      'enum Palette',
      'enum Spacing',
      'enum Radius',
      'enum FontSize',
      'enum App',
      'enum FontWeight',
      'enum LineHeight',
      'enum LetterSpacing',
      'enum FontFamily',
      'enum Size',
      'enum ControlHeight',
      'enum BorderWidth',
      'enum FocusRing',
      'enum Opacity',
      'enum Motion',
      'enum Duration',
      'enum Stagger',
      'enum Easing',
    ]) {
      assert.ok(swift.includes(`    ${name}`), `no ${name}`);
    }
    assert.ok(balanced(swift), 'unbalanced brackets');
    assert.ok(swift.endsWith('}\n'));
    assert.ok(swift.includes('static let s4: CGFloat = 16.0'));
    assert.ok(swift.includes('static let md: TimeInterval = 0.24'));
    assert.ok(swift.includes('static let `in` = UnitCurve.bezier('));
  });

  test(`${theme}: the Kotlin file has the expected shape`, () => {
    assert.match(kotlin, /^\/\/ Zeno design tokens for Jetpack Compose\./);
    assert.match(kotlin, /\npackage zeno\.tokens\n/);
    assert.match(kotlin, /\nobject Zeno \{\n/);
    assert.ok(kotlin.includes(`const val VERSION = "${pkg.version}"`));
    assert.ok(
      kotlin.indexOf('@file:Suppress') < kotlin.indexOf('\npackage '),
      'the file annotation comes before the package'
    );
    for (const name of [
      'data class Colors(',
      'val Light = Colors(',
      'val Dark = Colors(',
      'object Palette',
      'object Spacing',
      'object Radius',
      'object FontSize',
      'object App',
      'object Weight',
      'object LineHeight',
      'object LetterSpacing',
      'object FontFamily',
      'object Size',
      'object ControlHeight',
      'object BorderWidth',
      'object FocusRing',
      'object Opacity',
      'object Motion',
      'object Duration',
      'object Stagger',
      'object Easing',
    ]) {
      assert.ok(kotlin.includes(`    ${name}`), `no ${name}`);
    }
    assert.ok(balanced(kotlin), 'unbalanced brackets');
    assert.ok(kotlin.endsWith('}\n'));
    assert.ok(kotlin.includes('val s4 = 16.0.dp'));
    assert.ok(kotlin.includes('const val md = 240'));
    assert.ok(kotlin.includes('val `in` = CubicBezierEasing('));
  });

  test(`${theme}: every colour token is there, in light and in dark`, () => {
    assert.ok(light.length > 50);
    assert.equal(model.semantic.length, light.length);
    assert.equal(
      model.semantic.length +
        model.groups.reduce((n, group) => n + group.colors.length, 0),
      everyLight.length
    );
    assert.equal(dark.size, everyLight.length);

    const swiftLight = section(swift, 'static let light = Colors(', '\n    )');
    const swiftDark = section(swift, 'static let dark = Colors(', '\n    )');
    const swiftBoth = section(swift, 'static let color = Colors(', '\n    )');
    const kotlinLight = section(kotlin, 'val Light = Colors(', '\n    )');
    const kotlinDark = section(kotlin, 'val Dark = Colors(', '\n    )');

    for (const [name, lightValue] of light) {
      const id = ident(name.split('.'));
      const l = parseColor(lightValue);
      const d = parseColor(dark.get(name));
      const swiftValue = c =>
        c.a < 1 ? `rgba(0x${hex(c)}, ` : `rgb(0x${hex(c)})`;

      assert.ok(swift.includes(`/// color.${name}\n`), `Swift: ${name}`);
      assert.ok(swift.includes(`let ${id}: SwiftUI.Color\n`), `Swift: ${id}`);
      assert.ok(swiftLight.includes(`        ${id}: ${swiftValue(l)}`), id);
      assert.ok(swiftDark.includes(`        ${id}: ${swiftValue(d)}`), id);
      assert.ok(
        swiftBoth.includes(
          `        ${id}: dynamic(light: light.${id}, dark: dark.${id})`
        ),
        id
      );

      assert.ok(kotlin.includes(`/** color.${name} */\n`), `Kotlin: ${name}`);
      assert.ok(kotlin.includes(`val ${id}: Color,\n`), `Kotlin: ${id}`);
      assert.ok(
        kotlinLight.includes(`        ${id} = Color(0x${alpha(l)}${hex(l)}),`),
        id
      );
      assert.ok(
        kotlinDark.includes(`        ${id} = Color(0x${alpha(d)}${hex(d)}),`),
        id
      );
    }
  });

  test(`${theme}: a colour group of the brand's own is a type beside Colors`, () => {
    const groups = [
      ...new Set(
        everyLight
          .filter(([name]) => own(name))
          .map(([name]) => name.split('.')[0])
      ),
    ];
    assert.deepEqual(
      model.groups.map(group => group.name),
      groups
    );
    if (theme === 'zeno') assert.deepEqual(groups, []);
    for (const group of model.groups) {
      const { name, type } = group;
      const swiftType = section(swift, `struct ${type}: Sendable {`, '\n    }');
      const swiftLight = section(
        swift,
        `static let ${name}Light = ${type}(`,
        '\n    )'
      );
      const swiftDark = section(
        swift,
        `static let ${name}Dark = ${type}(`,
        '\n    )'
      );
      const swiftBoth = section(
        swift,
        `static let ${name} = ${type}(`,
        '\n    )'
      );
      const kotlinType = section(kotlin, `data class ${type}(`, '\n    )');
      const kotlinLight = section(
        kotlin,
        `val ${type}Light = ${type}(`,
        '\n    )'
      );
      const kotlinDark = section(
        kotlin,
        `val ${type}Dark = ${type}(`,
        '\n    )'
      );
      const colors = section(kotlin, 'data class Colors(', '\n    )');

      const tokensOf = everyLight.filter(([token]) =>
        token.startsWith(`${name}.`)
      );
      assert.equal(group.colors.length, tokensOf.length);
      tokensOf.forEach(([token, lightValue], index) => {
        const id = group.colors[index].name;
        assert.match(id, /^[a-z][A-Za-z0-9]*$/, token);
        const l = parseColor(lightValue);
        const d = parseColor(dark.get(token));
        assert.ok(
          swiftType.includes(
            `/// color.${token}\n        let ${id}: SwiftUI.Color`
          ),
          token
        );
        assert.ok(swiftLight.includes(`        ${id}: rgb(0x${hex(l)})`), id);
        assert.ok(swiftDark.includes(`        ${id}: rgb(0x${hex(d)})`), id);
        assert.ok(
          swiftBoth.includes(
            `        ${id}: dynamic(light: ${name}Light.${id}, dark: ${name}Dark.${id})`
          ),
          id
        );
        assert.ok(
          kotlinType.includes(
            `/** color.${token} */\n        val ${id}: Color,`
          ),
          token
        );
        assert.ok(
          kotlinLight.includes(
            `        ${id} = Color(0x${alpha(l)}${hex(l)}),`
          ),
          id
        );
        assert.ok(
          kotlinDark.includes(`        ${id} = Color(0x${alpha(d)}${hex(d)}),`),
          id
        );
        // Not in Colors as well: that is what made 0.4.0's class too wide.
        assert.ok(!colors.includes(`color.${token} `), token);
      });
    }
  });

  test(`${theme}: the JVM can load every Kotlin type`, () => {
    // A JVM method takes at most 255 argument slots: a Color (a long) or a
    // Double is two, anything else one, and \`this\` one more. kotlinc
    // compiles a wider class without a word, and the application then fails
    // with ClassFormatError when it loads it. Zeno 0.4.0 shipped one.
    const classes = [
      ...kotlin.matchAll(/data class (\w+)\(\n([\s\S]*?)\n {4}\)/g),
    ];
    assert.ok(classes.length >= 1 + model.groups.length);
    for (const [, name, body] of classes) {
      const params = [...body.matchAll(/^\s+val \w+: (\w+),$/gm)].map(
        m => m[1]
      );
      assert.ok(params.length > 0, name);
      const wide = params.filter(type =>
        ['Color', 'Long', 'Double'].includes(type)
      ).length;
      const constructor = 1 + params.length + wide;
      // The synthetic copy$default is the widest method: the instance, every
      // parameter, an int of flags per 32 of them, and one more object.
      const widest = constructor + Math.ceil(params.length / 32) + 1;
      assert.ok(
        constructor <= 200,
        `${theme}: ${name} has ${params.length} parameters, ${constructor} constructor slots; keep it at 200 or fewer`
      );
      assert.ok(
        widest <= JVM_MAX_SLOTS,
        `${theme}: ${name} needs ${widest} slots`
      );
      if (params.every(type => type === 'Color')) {
        assert.equal(widest, kotlinColorSlots(params.length), name);
      }
    }
    // Nothing else in the file takes a long list of arguments.
    for (const [, name, args] of kotlin.matchAll(/fun (\w+)\(([^)]*)\)/g)) {
      assert.ok(args.split(',').length < 20, name);
    }
  });

  // A brand with no dark.json is light only, and its dark colours are its
  // light ones.
  const lightOnly =
    theme !== 'zeno' &&
    !existsSync(
      new URL(`../src/tokens/themes/${theme}/dark.json`, import.meta.url)
    );
  test(`${theme}: light and dark are ${lightOnly ? 'the same, light only' : 'different themes'}`, () => {
    const page = model.semantic.find(c => c.name === 'backgroundPage');
    if (lightOnly) assert.deepEqual(page.light, page.dark);
    else assert.notDeepEqual(page.light, page.dark);
  });
}

test('a brand theme carries its palette and its overrides', () => {
  const base = json('../src/tokens/themes/addressed/base.json');
  const zeno = generateNativeTokens();
  const brand = generateNativeTokens({ brand: 'addressed' });

  assert.ok(brand.swift.includes('the Addressed brand theme'));
  assert.ok(zeno.swift.includes("Zeno's own theme"));

  // The brand's palette families, not Zeno's.
  assert.ok(brand.model.palette.some(p => p.name === 'bordeaux600'));
  assert.ok(!brand.model.palette.some(p => p.name === 'gray500'));
  assert.ok(zeno.model.palette.some(p => p.name === 'gray500'));
  assert.equal(
    brand.model.palette.length,
    Object.entries(base.palette)
      .filter(([family]) => !family.startsWith('$'))
      .flatMap(([, steps]) =>
        Object.keys(steps).filter(step => !step.startsWith('$'))
      ).length
  );

  // base.json overrides: radius and the serif.
  const radius = (model, name) => model.radii.find(r => r.name === name).px;
  assert.equal(radius(zeno.model, 'lg'), 8);
  assert.equal(radius(brand.model, 'lg'), parseInt(base.radius.lg.$value, 10));
  const serif = model => model.fontFamily.find(f => f.name === 'serif').stack;
  // The Addressed serif points at its one face, and the model follows it.
  assert.equal(base.font.family.serif.$value, '{font.family.sans}');
  assert.deepEqual(serif(brand.model), base.font.family.sans.$value);
  assert.deepEqual(serif(zeno.model), tokens.base.font.family.serif.value);
});

test('the app register sizes come from registers.css', () => {
  const css = readFileSync(file('../dist/css/registers.css'), 'utf8');
  const sizes = appRegisterSizes(css);
  assert.equal(sizes.md, 13);
  assert.equal(sizes.body, 13);
  // lead points at body, display at heading.
  assert.equal(sizes.lead, sizes.body);
  assert.equal(sizes.display, sizes.heading);
  const { swift, kotlin } = generateNativeTokens();
  assert.ok(swift.includes('            static let md: CGFloat = 13.0'));
  assert.ok(kotlin.includes('            val md = 13.0.sp'));
  assert.throws(() => appRegisterSizes(':root {}'), /no \[data-register/);
});

test('web-only tokens are left out', () => {
  const { swift, kotlin, model } = generateNativeTokens();
  for (const source of [swift, kotlin]) {
    assert.doesNotMatch(source, /shadow|zIndex|breakpoint|measure/i);
    assert.doesNotMatch(source, /travel|loop/i);
  }
  const easings = model.easing.map(e => e.name);
  for (const alias of [
    'ease',
    'easeIn',
    'easeOut',
    'easeInOut',
    'standard',
    'spring',
    'bounce',
  ]) {
    assert.ok(!easings.includes(alias), alias);
  }
  assert.ok(easings.includes('outStrong'));
});

test('the type names, the Kotlin package and the header can be set', () => {
  const { swift, kotlin } = generateNativeTokens({
    swiftTypeName: 'Tokens',
    kotlinTypeName: 'DesignTokens',
    kotlinPackage: 'com.example.ui.theme',
    header: { swift: ['Line one.', '', 'Line three.'], kotlin: 'Kotlin top.' },
  });
  assert.ok(swift.startsWith('// Line one.\n//\n// Line three.\n\nimport '));
  assert.match(swift, /\nenum Tokens \{\n/);
  assert.ok(swift.includes('`Tokens.light`, `Tokens.dark`, or `Tokens.color`'));
  assert.ok(kotlin.startsWith('// Kotlin top.\n\n@file:Suppress'));
  assert.match(kotlin, /\npackage com\.example\.ui\.theme\n/);
  assert.match(kotlin, /\nobject DesignTokens \{\n/);

  const both = generateNativeTokens({ typeName: 'Brand' });
  assert.match(both.swift, /\nenum Brand \{\n/);
  assert.match(both.kotlin, /\nobject Brand \{\n/);

  assert.throws(() => generateNativeTokens({ typeName: 'not a name' }));
  assert.throws(() => generateNativeTokens({ kotlinPackage: 'com..example' }));
  assert.throws(() => generateNativeTokens({ brand: 'nobody' }), /No brand/);
});

test('extraColors adds an application’s own colours after Zeno’s', () => {
  const extraColors = {
    'monogram.sage-bg': { light: '#e3ebdf', dark: '#2a3528' },
    'monogram.sage-ink': { light: '#3e5b3a', dark: 'rgba(200, 220, 190, 0.5)' },
  };
  const plain = generateNativeTokens({ brand: 'addressed' });
  const { swift, kotlin, model } = generateNativeTokens({
    brand: 'addressed',
    extraColors,
  });

  assert.deepEqual(
    model.extra.map(c => c.name),
    ['monogramSageBg', 'monogramSageInk']
  );
  assert.equal(model.semantic.length, plain.model.semantic.length);

  assert.ok(swift.includes('/// monogram.sage-bg\n'));
  assert.ok(swift.includes('let monogramSageBg: SwiftUI.Color\n'));
  assert.ok(swift.includes('        monogramSageBg: rgb(0xE3EBDF)'));
  assert.ok(swift.includes('        monogramSageBg: rgb(0x2A3528)'));
  assert.ok(swift.includes('        monogramSageInk: rgba(0xC8DCBE, 0.5)'));
  assert.ok(
    swift.includes(
      'monogramSageBg: dynamic(light: light.monogramSageBg, dark: dark.monogramSageBg)'
    )
  );
  assert.ok(kotlin.includes('/** monogram.sage-bg */\n'));
  assert.ok(kotlin.includes('val monogramSageBg: Color,\n'));
  assert.ok(kotlin.includes('monogramSageBg = Color(0xFFE3EBDF),'));
  assert.ok(kotlin.includes('monogramSageBg = Color(0xFF2A3528),'));
  assert.ok(kotlin.includes('monogramSageInk = Color(0x80C8DCBE),'));

  // They come after the last Zeno colour, and nothing else changes.
  const last = model.semantic.at(-1).name;
  assert.ok(
    swift.indexOf(`let ${last}:`) < swift.indexOf('let monogramSageBg:')
  );
  // (Swift separates arguments with commas, so the last one differs.)
  const rest = source =>
    source
      .split('\n')
      .filter(line => !/monogram|The semantic colours/.test(line))
      .map(line => line.replace(/,$/, ''))
      .join('\n');
  assert.equal(rest(swift), rest(plain.swift));
  assert.equal(rest(kotlin), rest(plain.kotlin));
});

test('the generator refuses a Kotlin type the JVM could not load', () => {
  assert.equal(JVM_MAX_SLOTS, 255);
  // 124 colours is the most one data class can hold; 125 is one too many.
  assert.ok(kotlinColorSlots(124) <= JVM_MAX_SLOTS);
  assert.ok(kotlinColorSlots(125) > JVM_MAX_SLOTS);

  const { model } = generateNativeTokens({ brand: 'addressed' });
  const colour = index => ({
    name: `extra${index}`,
    css: `extra.${index}`,
    light: { r: 0, g: 0, b: 0, a: 1 },
    dark: { r: 255, g: 255, b: 255, a: 1 },
  });
  const many = count => Array.from({ length: count }, (_, i) => colour(i));

  const room = 124 - model.semantic.length;
  assert.ok(room > 0);
  assert.doesNotThrow(() => renderKotlin({ ...model, extra: many(room) }));
  assert.throws(
    () => renderKotlin({ ...model, extra: many(room + 1) }),
    /Zeno\.Colors would have 125 colours.*at most 255.*could not be loaded.*extraColors/s
  );
  const wide = { ...model.groups[0], colors: many(125) };
  assert.throws(
    () => renderKotlin({ ...model, groups: [wide] }),
    /Zeno\.Pop would have 125 colours.*Split color\.pop/s
  );
  // Swift has no such limit, and says nothing.
  assert.doesNotThrow(() => renderSwift({ ...model, groups: [wide] }));
});

// The real thing, where a Kotlin compiler is installed: compile each
// generated file against stand-ins for the Compose types and load every
// class. Without \`kotlinc\` and \`java\` on the PATH this is skipped, and the
// slot count above is the guard.
const has = command =>
  spawnSync(command, ['-version'], { stdio: 'ignore' }).status === 0;
const canCompileKotlin = has('kotlinc') && has('java');

test(
  'kotlinc compiles every Kotlin file and the JVM loads every class in it',
  {
    skip: canCompileKotlin ? false : 'kotlinc and java are not both installed',
  },
  () => {
    const fixtures = readdirSync(file('./fixtures'))
      .filter(name => name.endsWith('.kt'))
      .map(name => file(`./fixtures/${name}`));
    for (const theme of ['zeno', ...brands]) {
      const source = join(scratch, `${theme}-ZenoTokens.kt`);
      const jar = join(scratch, `${theme}.jar`);
      writeFileSync(source, generateNativeTokens({ brand: theme }).kotlin);
      const compiled = spawnSync(
        'kotlinc',
        [...fixtures, source, '-include-runtime', '-nowarn', '-d', jar],
        { encoding: 'utf8' }
      );
      assert.equal(compiled.status, 0, `${theme}: ${compiled.stderr}`);
      const loaded = spawnSync(
        'java',
        ['-cp', jar, 'LoadTokensKt', 'zeno.tokens.Zeno'],
        { encoding: 'utf8' }
      );
      assert.equal(loaded.status, 0, `${theme}: ${loaded.stderr}`);
      assert.match(loaded.stdout, /loaded zeno\.tokens\.Zeno and \d+ types/);
    }
  }
);

test('extraColors refuses bad input', () => {
  const bad = extraColors => () => generateNativeTokens({ extraColors });
  assert.throws(bad({ 'Not A Name': { light: '#fff', dark: '#000' } }));
  assert.throws(bad({ 'tint.one': { light: '#fff' } }), /light and a dark/);
  assert.throws(bad({ 'tint.one': { light: 'red', dark: '#000' } }), /tint/);
  assert.throws(bad([{ light: '#fff', dark: '#000' }]), /object/);
  // color.text.primary is already textPrimary.
  assert.throws(
    bad({ 'text.primary': { light: '#fff', dark: '#000' } }),
    /already a colour/
  );
});

test('writeNativeTokens writes, then reports unchanged, then stale', () => {
  const swiftPath = join(scratch, 'api/ios/Tokens.swift');
  const kotlinPath = join(scratch, 'api/android/Tokens.kt');
  const options = { brand: 'addressed', swiftPath, kotlinPath };

  // check before anything exists: both are stale, nothing is written.
  const missing = writeNativeTokens({ ...options, check: true });
  assert.deepEqual(missing.stale, [swiftPath, kotlinPath]);
  assert.throws(() => readFileSync(swiftPath));

  const first = writeNativeTokens(options);
  assert.deepEqual(first.written, [swiftPath, kotlinPath]);
  assert.equal(readFileSync(swiftPath, 'utf8'), first.swift);
  assert.equal(readFileSync(kotlinPath, 'utf8'), first.kotlin);

  const again = writeNativeTokens({ ...options, check: true });
  assert.deepEqual(again.stale, []);
  assert.deepEqual(again.unchanged, [swiftPath, kotlinPath]);

  writeFileSync(kotlinPath, first.kotlin + '// edited by hand\n');
  const edited = writeNativeTokens({ ...options, check: true });
  assert.deepEqual(edited.stale, [kotlinPath]);
  assert.ok(readFileSync(kotlinPath, 'utf8').endsWith('// edited by hand\n'));

  // Other options make a current file stale too.
  const renamed = writeNativeTokens({
    ...options,
    kotlinPackage: 'com.example',
    check: true,
  });
  assert.deepEqual(renamed.stale, [kotlinPath]);

  assert.throws(() => writeNativeTokens({ brand: 'addressed' }), /swiftPath/);
});

test('the command writes files, and --check fails when one is stale', () => {
  const cli = file('../native/cli.mjs');
  const swiftPath = join(scratch, 'cli/Tokens.swift');
  const kotlinPath = join(scratch, 'cli/Tokens.kt');
  const extra = join(scratch, 'extra.json');
  writeFileSync(
    extra,
    JSON.stringify({ 'tint.one': { light: '#ffffff', dark: '#000000' } })
  );
  const args = [
    cli,
    '--brand',
    'addressed',
    '--swift',
    swiftPath,
    '--kotlin',
    kotlinPath,
    '--kotlin-package',
    'com.example.ui',
    '--type-name',
    'Tokens',
    '--extra-colors',
    extra,
  ];
  const run = more =>
    spawnSync(process.execPath, [...args, ...more], { encoding: 'utf8' });

  const before = run(['--check']);
  assert.equal(before.status, 1);
  assert.match(before.stderr, /stale/);
  assert.throws(() => readFileSync(swiftPath));

  const wrote = run([]);
  assert.equal(wrote.status, 0, wrote.stderr);
  const kotlin = readFileSync(kotlinPath, 'utf8');
  assert.match(kotlin, /\npackage com\.example\.ui\n/);
  assert.match(kotlin, /\nobject Tokens \{\n/);
  assert.ok(kotlin.includes('tintOne = Color(0xFFFFFFFF),'));
  assert.ok(readFileSync(swiftPath, 'utf8').includes('tintOne: rgb(0x000000)'));

  assert.equal(run(['--check']).status, 0);

  writeFileSync(swiftPath, 'stale\n');
  const stale = run(['--check']);
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /Tokens\.swift/);
  assert.doesNotMatch(stale.stderr, /Tokens\.kt/);
  assert.equal(readFileSync(swiftPath, 'utf8'), 'stale\n');

  // Usage errors are exit code 2, so CI can tell them from a stale file.
  assert.equal(spawnSync(process.execPath, [cli]).status, 2);
  assert.equal(spawnSync(process.execPath, [cli, '--nope']).status, 2);
  assert.match(
    execFileSync(process.execPath, [cli, '--help'], { encoding: 'utf8' }),
    /--check/
  );
});
