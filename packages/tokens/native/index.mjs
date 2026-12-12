// Zeno tokens for native apps: one Swift file for SwiftUI and one Kotlin file
// for Jetpack Compose, with the same values the web reads from `--zeno-*`.
//
// Sources, all inside this package and all resolved values:
//   dist/tokens.json                      base tokens (spacing, radius, type,
//                                         sizes, borders, opacity, motion) and
//                                         Zeno's own light and dark colours
//   dist/themes/<brand>.json              a brand's light and dark colours
//   src/tokens/themes/<brand>/base.json   a brand's palette steps and its
//                                         theme-independent overrides
//   dist/css/registers.css                the app register's type sizes
//
// Left out on purpose: shadows (native apps use platform shadows), z-index
// and breakpoints (web layout), motion.travel and motion.loop (CSS
// reduced-motion plumbing; apps read the system's Reduce Motion setting),
// size.measure (a `ch` length), and the older easing aliases (ease, easeIn,
// easeOut, easeInOut, standard, spring, bounce).
//
// build-native.mjs writes the files in dist/native with these functions.
// cli.mjs is the same thing as a command, for an app that keeps its own copy.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The name of Zeno's own theme, the one with no brand applied. */
export const ZENO_THEME = 'zeno';

export const DEFAULT_TYPE_NAME = 'Zeno';
export const DEFAULT_KOTLIN_PACKAGE = 'zeno.tokens';

/** Web-only easing names: aliases of the named curves, kept for older stylesheets. */
const EASING_ALIASES = new Set([
  'ease',
  'easeIn',
  'easeOut',
  'easeInOut',
  'standard',
  'spring',
  'bounce',
]);

const ROOT_FONT_PX = 16;

// ---------------------------------------------------------------------------
// Reading

const readJson = file => JSON.parse(readFileSync(file, 'utf8'));

/** Flattens a built token tree into [{ path: ['a', 'b'], type, value }]. */
export function flatten(tree, prefix = []) {
  if (
    tree &&
    typeof tree === 'object' &&
    'value' in tree &&
    !Array.isArray(tree)
  ) {
    return [{ path: prefix, type: tree.type, value: tree.value }];
  }
  return Object.entries(tree ?? {})
    .filter(([key]) => !key.startsWith('$'))
    .flatMap(([key, node]) => flatten(node, [...prefix, key]));
}

/** A brand's palette steps as [{ path: ['palette', family, step], value }]. */
export function brandPalette(brandBase) {
  return Object.entries(brandBase.palette ?? {})
    .filter(([family]) => !family.startsWith('$'))
    .flatMap(([family, steps]) =>
      Object.entries(steps)
        .filter(([step]) => !step.startsWith('$'))
        .map(([step, token]) => ({
          path: ['palette', family, step],
          value: token.$value,
        }))
    );
}

/**
 * The `--zeno-font-size-*` the app register sets, in px. A size that points
 * at another one (`var(--zeno-font-size-body)`) takes that one's value.
 * registers.css is generated and has one `[data-register='app']` block with
 * them; this throws if that changes shape.
 */
export function appRegisterSizes(css) {
  const block = /\[data-register='app'\]\s*\{([^}]*)\}/.exec(css);
  if (!block) {
    throw new Error("registers.css has no [data-register='app'] block");
  }
  const sizes = {};
  const pending = [];
  for (const [, name, value] of block[1].matchAll(
    /--zeno-font-size-([\w-]+):\s*([^;]+);/g
  )) {
    const rem = /^([\d.]+)rem$/.exec(value.trim());
    const ref = /^var\(--zeno-font-size-([\w-]+)\)$/.exec(value.trim());
    if (rem) sizes[name] = Number(rem[1]) * ROOT_FONT_PX;
    else if (ref) pending.push([name, ref[1]]);
  }
  for (const [name, target] of pending) {
    if (target in sizes) sizes[name] = sizes[target];
  }
  if (Object.keys(sizes).length === 0) {
    throw new Error('registers.css sets no app font sizes');
  }
  return sizes;
}

// ---------------------------------------------------------------------------
// Values

/** "#rrggbb", "#rgb" or "rgba(r, g, b, a)" to { r, g, b, a }: 0-255 channels, 0-1 alpha. */
export function parseColor(value) {
  const text = String(value).trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3) digits = [...digits].map(d => d + d).join('');
    const n = parseInt(digits, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const rgba =
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(
      text
    );
  if (rgba) {
    return {
      r: +rgba[1],
      g: +rgba[2],
      b: +rgba[3],
      a: rgba[4] === undefined ? 1 : +rgba[4],
    };
  }
  throw new Error(`Not a colour: ${value}`);
}

const hex2 = n => n.toString(16).toUpperCase().padStart(2, '0');
const rgbHex = ({ r, g, b }) => `0x${hex2(r)}${hex2(g)}${hex2(b)}`;
const argbHex = ({ r, g, b, a }) =>
  `0x${hex2(Math.round(a * 255))}${hex2(r)}${hex2(g)}${hex2(b)}`;
const cssHex = ({ r, g, b, a }) =>
  `#${hex2(r)}${hex2(g)}${hex2(b)}`.toLowerCase() +
  (a < 1 ? ` at ${Math.round(a * 100)}%` : '');

/** A dimension ("1rem", "12px", "0") in px. */
export function px(value) {
  if (typeof value === 'number') return value;
  const m = /^(-?[\d.]+)(rem|px|em)?$/.exec(String(value).trim());
  if (!m) throw new Error(`Not a dimension: ${value}`);
  const n = Number(m[1]);
  return m[2] === 'rem' ? n * ROOT_FONT_PX : n;
}

/** A letter-spacing value ("0.08em", "0") in em. */
export function em(value) {
  const m = /^(-?[\d.]+)(em)?$/.exec(String(value).trim());
  if (!m) throw new Error(`Not an em value: ${value}`);
  return Number(m[1]);
}

/** A duration ("240ms", "0.3s") in milliseconds. */
export function ms(value) {
  const m = /^([\d.]+)(ms|s)$/.exec(String(value).trim());
  if (!m) throw new Error(`Not a duration: ${value}`);
  return Number(m[1]) * (m[2] === 's' ? 1000 : 1);
}

const RESERVED = new Set([
  'in',
  'is',
  'as',
  'do',
  'if',
  'for',
  'fun',
  'val',
  'var',
  'let',
  'try',
]);

/** Token path segments to one lowerCamelCase identifier: 2xl becomes xl2, dusty-blue becomes dustyBlue. */
export function ident(segments) {
  const parts = segments.flatMap(s => String(s).split('-'));
  const words = parts.map(p => {
    const m = /^(\d+)([a-z]+)$/i.exec(p);
    return m ? m[2] + m[1] : p;
  });
  const joined = words
    .map((w, i) =>
      i === 0
        ? w.charAt(0).toLowerCase() + w.slice(1)
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join('');
  if (/^\d/.test(joined)) return `_${joined}`;
  // A keyword in Swift or Kotlin (motion.easing.in) is written in backticks,
  // which both languages read.
  return RESERVED.has(joined) ? `\`${joined}\`` : joined;
}

/**
 * A name inside a brand's colour group. `color.category.1.subtle` cannot be
 * `1Subtle`, so a name that starts with a digit takes the group's first
 * letter: `c1Subtle`.
 */
const groupIdent = (group, segments) => {
  const name = ident(segments);
  return name.startsWith('_')
    ? group.charAt(0).toLowerCase() + name.slice(1)
    : name;
};

/** Spacing step "0-5" becomes "s0_5", "4" becomes "s4". */
const spacingIdent = step => `s${String(step).replace('-', '_')}`;

const num = n => {
  const s = String(Math.round(n * 1000) / 1000);
  return s.includes('.') ? s : `${s}.0`;
};

const capitalize = text => text.charAt(0).toUpperCase() + text.slice(1);

// ---------------------------------------------------------------------------
// The model both emitters read

const EXTRA_NAME = /^[a-z][a-zA-Z0-9]*(?:[.-][a-zA-Z0-9]+)*$/;

/**
 * `extraColors` as [{ name, css, light, dark }]. Each key is a dotted,
 * kebab-case name ("monogram.sage-bg") that becomes one identifier
 * (monogramSageBg); each value has a light and a dark colour.
 */
function extraColorList(extraColors) {
  if (extraColors == null) return [];
  if (typeof extraColors !== 'object' || Array.isArray(extraColors)) {
    throw new Error(
      'extraColors must be an object: { "group.name": { light, dark } }'
    );
  }
  return Object.entries(extraColors).map(([key, pair]) => {
    if (!EXTRA_NAME.test(key)) {
      throw new Error(
        `extraColors: "${key}" is not a name like "monogram.sage-bg"`
      );
    }
    if (!pair || typeof pair !== 'object' || !pair.light || !pair.dark) {
      throw new Error(`extraColors: "${key}" needs a light and a dark colour`);
    }
    try {
      return {
        name: ident(key.split('.')),
        css: key,
        light: parseColor(pair.light),
        dark: parseColor(pair.dark),
      };
    } catch (error) {
      throw new Error(`extraColors: "${key}": ${error.message}`, {
        cause: error,
      });
    }
  });
}

/**
 * The value a brand's base.json gives a base token, or the Zeno value. A
 * brand value that points at another token ("{font.family.serif}") follows
 * it into the brand's base.json, then into Zeno's base tokens.
 */
function brandValue(base, brandBase, path, fallback, depth = 0) {
  const node = path.reduce((at, key) => at?.[key], brandBase);
  if (!node || typeof node !== 'object' || !('$value' in node)) {
    return fallback;
  }
  const value = node.$value;
  const reference =
    typeof value === 'string' ? /^\{([^{}]+)\}$/.exec(value) : null;
  if (!reference) return value;
  if (depth > 8) throw new Error(`${path.join('.')}: reference loop`);
  const target = reference[1].split('.');
  const zeno = target.reduce((at, key) => at?.[key], base);
  if (zeno === undefined && !target.reduce((at, k) => at?.[k], brandBase)) {
    throw new Error(`${path.join('.')} points at ${value}, which is not set`);
  }
  return brandValue(base, brandBase, target, zeno?.value, depth + 1);
}

/**
 * Builds the model from already-loaded sources. `theme` is { light, dark }
 * with a `color` tree each: the brand's theme file, or tokens.json itself for
 * Zeno's own theme. `brandBase` is the brand's base.json, or undefined.
 */
export function nativeTokenModel({
  tokens,
  theme = tokens,
  brand,
  brandBase,
  registersCss,
  version,
  extraColors,
}) {
  const base = tokens.base;
  const label = brand ?? ZENO_THEME;
  const override = token =>
    brandBase
      ? brandValue(base, brandBase, token.path, token.value)
      : token.value;
  const baseTokens = (...path) =>
    flatten(
      path.reduce((at, key) => at?.[key], base),
      path
    ).map(token => ({ ...token, value: override(token) }));
  const tail = (token, from) => token.path.slice(from);

  // A colour group Zeno does not have (the Addressed `color.pop` and
  // `color.category`) is the brand's own. Each becomes a type of its own
  // beside `Colors`, which keeps Zeno's shape in every theme: a JVM method
  // takes at most 255 argument slots, and one type with every colour of a
  // brand would pass that.
  const ownGroups = Object.keys(theme.light.color).filter(
    group => !group.startsWith('$') && !(group in tokens.light.color)
  );
  const themed = (group, name) => {
    const [light, dark] = ['light', 'dark'].map(mode =>
      flatten(theme[mode].color)
        .filter(t =>
          group ? t.path[0] === group : !ownGroups.includes(t.path[0])
        )
        .map(t => ({
          name: name(t.path),
          css: `color.${t.path.join('.')}`,
          rgba: parseColor(t.value),
        }))
    );
    if (light.map(c => c.name).join() !== dark.map(c => c.name).join()) {
      throw new Error(
        `${label}: light and dark define different colour tokens`
      );
    }
    return light.map((l, i) => ({
      name: l.name,
      css: l.css,
      light: l.rgba,
      dark: dark[i].rgba,
    }));
  };
  const semantic = themed(null, ident);
  const groups = ownGroups.map(group => {
    const type = capitalize(ident([group]));
    if (!TYPE_NAME.test(type) || RESERVED_TYPES.has(type)) {
      throw new Error(
        `${label}: color.${group} cannot be a type named ${type} in the native files`
      );
    }
    return {
      name: ident([group]),
      type,
      css: `color.${group}`,
      colors: themed(group, path => groupIdent(group, path.slice(1))),
    };
  });

  const extra = extraColorList(extraColors);
  const seen = new Set(semantic.map(c => c.name));
  for (const color of extra) {
    if (seen.has(color.name)) {
      throw new Error(
        `extraColors: "${color.css}" becomes ${color.name}, which is already a colour`
      );
    }
    seen.add(color.name);
  }

  // A brand theme carries its own palette families; Zeno's theme carries Zeno's.
  const paletteSteps = brandBase
    ? brandPalette(brandBase)
    : flatten(base.palette, ['palette']);
  const palette = paletteSteps.map(t => ({
    name: ident(t.path.slice(1)),
    css: t.path.join('.'),
    rgba: parseColor(t.value),
  }));

  const dimension = (path, from) =>
    baseTokens(...path).map(t => ({
      name: ident(tail(t, from)),
      px: px(t.value),
    }));

  const spacing = baseTokens('spacing').map(t => ({
    name: spacingIdent(t.path.at(-1)),
    step: t.path.at(-1),
    px: px(t.value),
  }));
  const radii = dimension(['radius'], 1);
  const fontSize = dimension(['font', 'size'], 2);
  const fontSizeApp = Object.entries(appRegisterSizes(registersCss)).map(
    ([name, value]) => ({ name: ident([name]), px: value })
  );
  const fontWeight = baseTokens('font', 'weight').map(t => ({
    name: ident(tail(t, 2)),
    weight: t.value,
  }));
  const lineHeight = baseTokens('font', 'lineHeight').map(t => ({
    name: ident(tail(t, 2)),
    ratio: t.value,
  }));
  const letterSpacing = baseTokens('font', 'letterSpacing').map(t => ({
    name: ident(tail(t, 2)),
    em: em(t.value),
  }));
  const fontFamily = baseTokens('font', 'family').map(t => ({
    name: ident(tail(t, 2)),
    stack: t.value,
  }));

  const size = baseTokens('size')
    .filter(t => t.path[1] !== 'measure')
    .map(t => ({ name: ident(tail(t, 1)), px: px(t.value) }));
  const controlHeight = dimension(['control', 'height'], 2);
  const borderWidth = dimension(['border', 'width'], 2);
  const focusRing = dimension(['focus', 'ring'], 2);
  const opacity = baseTokens('opacity').map(t => ({
    name: ident(tail(t, 1)),
    value: t.value,
  }));

  const duration = baseTokens('motion', 'duration').map(t => ({
    name: ident(tail(t, 2)),
    ms: ms(t.value),
  }));
  duration.push({
    name: 'reduced',
    ms: ms(baseTokens('motion', 'reduced', 'duration')[0].value),
  });
  const stagger = baseTokens('motion', 'stagger').map(t => ({
    name: ident(tail(t, 2)),
    ms: ms(t.value),
  }));
  const easing = baseTokens('motion', 'easing')
    .filter(t => !EASING_ALIASES.has(t.path.at(-1)))
    .map(t => ({ name: ident(tail(t, 2)), curve: t.value }));

  return {
    version,
    brand: brand ?? null,
    semantic,
    groups,
    extra,
    palette,
    spacing,
    radii,
    fontSize,
    fontSizeApp,
    fontWeight,
    lineHeight,
    letterSpacing,
    fontFamily,
    size,
    controlHeight,
    borderWidth,
    focusRing,
    opacity,
    duration,
    stagger,
    easing,
  };
}

// ---------------------------------------------------------------------------
// Shared wording

const TYPE_NAME = /^[A-Z][A-Za-z0-9]*$/;

/** The types both files already have: a brand's colour group cannot take one. */
const RESERVED_TYPES = new Set([
  'Colors',
  'Light',
  'Dark',
  'Color',
  'Palette',
  'Spacing',
  'Radius',
  'FontSize',
  'FontWeight',
  'Weight',
  'LineHeight',
  'LetterSpacing',
  'FontFamily',
  'Size',
  'ControlHeight',
  'BorderWidth',
  'FocusRing',
  'Opacity',
  'Motion',
]);

/** The most argument slots a JVM method can have, `this` included. */
export const JVM_MAX_SLOTS = 255;

/**
 * The slots the widest method of a Kotlin data class of `count` colours
 * takes. A Compose `Color` is a `long` on the JVM: two slots. The widest
 * method is the synthetic `copy$default`: the instance, every colour, one
 * `int` of flags per 32 colours, and one more object.
 */
export const kotlinColorSlots = count =>
  1 + 2 * count + Math.ceil(count / 32) + 1;

/**
 * Stops before writing a Kotlin class the JVM cannot load. kotlinc compiles
 * such a class without a word; it fails when the application loads it.
 */
function checkKotlinColors(typeName, count, hint) {
  const slots = kotlinColorSlots(count);
  if (slots > JVM_MAX_SLOTS) {
    throw new Error(
      `Kotlin: ${typeName} would have ${count} colours, which is ${slots} argument slots. ` +
        `A JVM method takes at most ${JVM_MAX_SLOTS}, so the class could not be loaded. ${hint}`
    );
  }
}
const KOTLIN_PACKAGE = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;

function typeNameOf(value, option) {
  const name = value ?? DEFAULT_TYPE_NAME;
  if (!TYPE_NAME.test(name)) {
    throw new Error(`${option}: "${name}" is not a type name like "Zeno"`);
  }
  return name;
}

const sourceOf = m =>
  m.brand ? `the ${capitalize(m.brand)} brand theme` : "Zeno's own theme";

const summaryOf = m =>
  m.brand
    ? `The ${capitalize(m.brand)} brand on Zeno's tokens: the same values the web reads from \`--zeno-*\`.`
    : "Zeno's tokens: the same values the web reads from `--zeno-*`.";

const groupOf = (m, group) =>
  `The ${capitalize(m.brand ?? ZENO_THEME)} theme's own \`${group.css}.*\` colours`;

const coloursOf = m =>
  m.extra.length > 0
    ? "The semantic colours (`color.*`) and the application's extra colours"
    : 'The semantic colours (`color.*`)';

const radiiOf = m =>
  m.brand
    ? "Corner radii (`radius.*`) with the brand's overrides."
    : 'Corner radii (`radius.*`).';

/** A header option (a string or lines) as `//` comment lines, or the default. */
function headerOf(header, fallback) {
  const lines =
    header == null
      ? fallback
      : (Array.isArray(header) ? header : String(header).split('\n')).map(
          line => String(line).trimEnd()
        );
  return lines.map(line => (line === '' ? '//' : `// ${line}`)).join('\n');
}

// ---------------------------------------------------------------------------
// Swift

const swiftRGBA = c =>
  c.a < 1 ? `rgba(${rgbHex(c)}, ${num(c.a)})` : `rgb(${rgbHex(c)})`;

const WEIGHTS_SWIFT = {
  400: '.regular',
  500: '.medium',
  600: '.semibold',
  700: '.bold',
};
const WEIGHTS_KOTLIN = { 400: 'W400', 500: 'W500', 600: 'W600', 700: 'W700' };

/** The Swift file for a model. Options: `typeName`, `header`. */
export function renderSwift(m, options = {}) {
  const type = typeNameOf(options.typeName, 'typeName');
  const all = [...m.semantic, ...m.extra];
  const comment = headerOf(options.header, [
    `Zeno design tokens for SwiftUI. Generated by @usezeno/tokens ${m.version} (${sourceOf(m)}).`,
    'Do not edit: change the token in Zeno, then generate this file again.',
  ]);
  const header = `${comment}

import SwiftUI
import UIKit

/// ${summaryOf(m)}
enum ${type} {
    static let version = "${m.version}"

    /// A colour that follows the light or dark appearance, like the web's \`data-theme\`.
    static func dynamic(light: SwiftUI.Color, dark: SwiftUI.Color) -> SwiftUI.Color {
        let l = UIColor(light), d = UIColor(dark)
        return SwiftUI.Color(UIColor { $0.userInterfaceStyle == .dark ? d : l })
    }

    fileprivate static func rgb(_ hex: UInt32) -> SwiftUI.Color { rgba(hex, 1) }

    fileprivate static func rgba(_ hex: UInt32, _ alpha: Double) -> SwiftUI.Color {
        SwiftUI.Color(
            UIColor(red: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                    blue: CGFloat(hex & 0xFF) / 255, alpha: CGFloat(alpha)))
    }
`;

  const colorsStruct = `
    /// ${coloursOf(m)}, one theme at a time.
    /// \`${type}.light\`, \`${type}.dark\`, or \`${type}.color\` for the one that follows the appearance.
    struct Colors: Sendable {
${all.map(c => `        /// ${c.css}\n        let ${c.name}: SwiftUI.Color`).join('\n')}
    }

    static let light = Colors(
${all.map(c => `        ${c.name}: ${swiftRGBA(c.light)}`).join(',\n')}
    )

    static let dark = Colors(
${all.map(c => `        ${c.name}: ${swiftRGBA(c.dark)}`).join(',\n')}
    )

    /// Every semantic colour following the appearance (light or dark).
    static let color = Colors(
${all.map(c => `        ${c.name}: dynamic(light: light.${c.name}, dark: dark.${c.name})`).join(',\n')}
    )
${m.groups
  .map(
    g => `
    /// ${groupOf(m, g)}, one theme at a time.
    /// \`${type}.${g.name}Light\`, \`${type}.${g.name}Dark\`, or \`${type}.${g.name}\` for the one that follows the appearance.
    struct ${g.type}: Sendable {
${g.colors.map(c => `        /// ${c.css}\n        let ${c.name}: SwiftUI.Color`).join('\n')}
    }

    static let ${g.name}Light = ${g.type}(
${g.colors.map(c => `        ${c.name}: ${swiftRGBA(c.light)}`).join(',\n')}
    )

    static let ${g.name}Dark = ${g.type}(
${g.colors.map(c => `        ${c.name}: ${swiftRGBA(c.dark)}`).join(',\n')}
    )

    /// Every \`${g.css}.*\` colour following the appearance (light or dark).
    static let ${g.name} = ${g.type}(
${g.colors.map(c => `        ${c.name}: dynamic(light: ${g.name}Light.${c.name}, dark: ${g.name}Dark.${c.name})`).join(',\n')}
    )
`
  )
  .join('')}`;

  const palette = `
    /// Palette steps (\`palette.*\`): fixed values, the same in light and dark. Prefer \`${type}.color\`;
    /// a step is for something printed, like a stamp, that keeps its colour on a dark screen.
    enum Palette {
${m.palette.map(p => `        /// ${cssHex(p.rgba)}\n        static let ${p.name} = ${swiftRGBA(p.rgba)}`).join('\n')}
    }
`;

  const simple = (title, name, items, valueType, pick) => `
    /// ${title}
    enum ${name} {
${items.map(i => `        static let ${i.name}: ${valueType} = ${pick(i)}`).join('\n')}
    }
`;

  const body = [
    simple(
      'Spacing (`spacing.*`), a 4 pt grid: the step name times 4 is the size in points.',
      'Spacing',
      m.spacing,
      'CGFloat',
      i => num(i.px)
    ),
    simple(
      `${radiiOf(m)} \`full\` is a capsule.`,
      'Radius',
      m.radii,
      'CGFloat',
      i => num(i.px)
    ),
    `
    /// Type sizes (\`font.size.*\`) in points at the default text size; scale them with Dynamic
    /// Type. \`App\` holds the sizes of the dense app register (\`data-register="app"\`).
    enum FontSize {
${m.fontSize.map(i => `        static let ${i.name}: CGFloat = ${num(i.px)}`).join('\n')}

        enum App {
${m.fontSizeApp.map(i => `            static let ${i.name}: CGFloat = ${num(i.px)}`).join('\n')}
        }
    }
`,
    `
    /// Font weights (\`font.weight.*\`).
    enum FontWeight {
${m.fontWeight.map(i => `        static let ${i.name}: Font.Weight = ${WEIGHTS_SWIFT[i.weight] ?? `Font.Weight(${i.weight})`}`).join('\n')}
    }
`,
    simple(
      'Line heights (`font.lineHeight.*`) as multiples of the font size.',
      'LineHeight',
      m.lineHeight,
      'CGFloat',
      i => num(i.ratio)
    ),
    simple(
      'Letter spacing (`font.letterSpacing.*`) in em: multiply by the font size for `.tracking`.',
      'LetterSpacing',
      m.letterSpacing,
      'CGFloat',
      i => num(i.em)
    ),
    `
    /// Font stacks (\`font.family.*\`), as the web names them, most preferred first. Use the
    /// faces the app bundles, or the system face.
    enum FontFamily {
${m.fontFamily.map(i => `        static let ${i.name}: [String] = [${i.stack.map(s => JSON.stringify(s)).join(', ')}]`).join('\n')}
    }
`,
    simple(
      'Sizes (`size.*`): controls, icons, avatars and the smallest touch target.',
      'Size',
      m.size,
      'CGFloat',
      i => num(i.px)
    ),
    simple(
      'Control heights (`control.height.*`) by size name.',
      'ControlHeight',
      m.controlHeight,
      'CGFloat',
      i => num(i.px)
    ),
    simple(
      'Border widths (`border.width.*`).',
      'BorderWidth',
      m.borderWidth,
      'CGFloat',
      i => num(i.px)
    ),
    simple(
      "The focus ring's geometry (`focus.ring.*`); its colour is `color.focusRing`.",
      'FocusRing',
      m.focusRing,
      'CGFloat',
      i => num(i.px)
    ),
    simple('Opacity (`opacity.*`).', 'Opacity', m.opacity, 'Double', i =>
      num(i.value)
    ),
    `
    /// Motion (\`motion.*\`): durations in seconds and the named curves.
    enum Motion {
        enum Duration {
${m.duration.map(i => `            static let ${i.name}: TimeInterval = ${num(i.ms / 1000)}`).join('\n')}
        }

        enum Stagger {
${m.stagger.map(i => `            static let ${i.name}: TimeInterval = ${num(i.ms / 1000)}`).join('\n')}
        }

        enum Easing {
${m.easing
  .map(
    i =>
      `            static let ${i.name} = UnitCurve.bezier(startControlPoint: UnitPoint(x: ${num(i.curve[0])}, y: ${num(i.curve[1])}), endControlPoint: UnitPoint(x: ${num(i.curve[2])}, y: ${num(i.curve[3])}))`
  )
  .join('\n')}
        }
    }
`,
  ].join('');

  return `${header}${colorsStruct}${palette}${body}}\n`;
}

// ---------------------------------------------------------------------------
// Kotlin

const kotlinColor = c => `Color(${argbHex(c)})`;

/** The Kotlin file for a model. Options: `typeName`, `packageName`, `header`. */
export function renderKotlin(m, options = {}) {
  const type = typeNameOf(options.typeName, 'typeName');
  const packageName = options.packageName ?? DEFAULT_KOTLIN_PACKAGE;
  if (!KOTLIN_PACKAGE.test(packageName)) {
    throw new Error(`"${packageName}" is not a Kotlin package name`);
  }
  const all = [...m.semantic, ...m.extra];
  checkKotlinColors(
    `${type}.Colors`,
    all.length,
    m.extra.length > 0
      ? `Pass fewer extraColors (${m.extra.length} now), or keep them in a type of your own.`
      : 'Move a colour group into a type of its own.'
  );
  for (const g of m.groups) {
    checkKotlinColors(
      `${type}.${g.type}`,
      g.colors.length,
      `Split ${g.css} into smaller groups.`
    );
  }
  const comment = headerOf(options.header, [
    `Zeno design tokens for Jetpack Compose. Generated by @usezeno/tokens ${m.version} (${sourceOf(m)}).`,
    'Do not edit: change the token in Zeno, then generate this file again.',
  ]);
  const header = `${comment}

@file:Suppress("unused", "MagicNumber", "MaxLineLength")

package ${packageName}

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

/** ${summaryOf(m)} */
object ${type} {
    const val VERSION = "${m.version}"

    /**
     * ${coloursOf(m)}, one theme at a time:
     * [Light] and [Dark]. Pick one for the current theme.
     */
    @Immutable
    data class Colors(
${all.map(c => `        /** ${c.css} */\n        val ${c.name}: Color,`).join('\n')}
    )

    val Light = Colors(
${all.map(c => `        ${c.name} = ${kotlinColor(c.light)},`).join('\n')}
    )

    val Dark = Colors(
${all.map(c => `        ${c.name} = ${kotlinColor(c.dark)},`).join('\n')}
    )
${m.groups
  .map(
    g => `
    /**
     * ${groupOf(m, g)}, one theme at a time:
     * [${g.type}Light] and [${g.type}Dark]. Pick one for the current theme.
     */
    @Immutable
    data class ${g.type}(
${g.colors.map(c => `        /** ${c.css} */\n        val ${c.name}: Color,`).join('\n')}
    )

    val ${g.type}Light = ${g.type}(
${g.colors.map(c => `        ${c.name} = ${kotlinColor(c.light)},`).join('\n')}
    )

    val ${g.type}Dark = ${g.type}(
${g.colors.map(c => `        ${c.name} = ${kotlinColor(c.dark)},`).join('\n')}
    )
`
  )
  .join('')}
    /**
     * Palette steps (\`palette.*\`): fixed values, the same in light and dark. Prefer the semantic
     * colours; a step is for something printed, like a stamp, that keeps its colour on a dark screen.
     */
    object Palette {
${m.palette.map(p => `        /** ${cssHex(p.rgba)} */\n        val ${p.name} = ${kotlinColor(p.rgba)}`).join('\n')}
    }
`;

  const obj = (doc, name, items, pick) => `
    /** ${doc} */
    object ${name} {
${items.map(i => `        ${pick(i)}`).join('\n')}
    }
`;

  const body = [
    obj(
      'Spacing (`spacing.*`), a 4 dp grid: the step name times 4 is the size in dp.',
      'Spacing',
      m.spacing,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    obj(
      `${radiiOf(m)} \`full\` is a pill.`,
      'Radius',
      m.radii,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    `
    /**
     * Type sizes (\`font.size.*\`) in sp, so they scale with the system font size. [App] holds the
     * sizes of the dense app register (\`data-register="app"\`).
     */
    object FontSize {
${m.fontSize.map(i => `        val ${i.name} = ${num(i.px)}.sp`).join('\n')}

        object App {
${m.fontSizeApp.map(i => `            val ${i.name} = ${num(i.px)}.sp`).join('\n')}
        }
    }
`,
    obj(
      'Font weights (`font.weight.*`).',
      'Weight',
      m.fontWeight,
      i =>
        `val ${i.name} = ${WEIGHTS_KOTLIN[i.weight] ? `FontWeight.${WEIGHTS_KOTLIN[i.weight]}` : `FontWeight(${i.weight})`}`
    ),
    obj(
      'Line heights (`font.lineHeight.*`) as multiples of the font size.',
      'LineHeight',
      m.lineHeight,
      i => `const val ${i.name} = ${num(i.ratio)}f`
    ),
    obj(
      'Letter spacing (`font.letterSpacing.*`) in em.',
      'LetterSpacing',
      m.letterSpacing,
      i => `val ${i.name} = (${num(i.em)}).em`
    ),
    obj(
      'Font stacks (`font.family.*`), as the web names them, most preferred first. Use the faces the app bundles, or the system face.',
      'FontFamily',
      m.fontFamily,
      i =>
        `val ${i.name} = listOf(${i.stack.map(s => JSON.stringify(s)).join(', ')})`
    ),
    obj(
      'Sizes (`size.*`): controls, icons, avatars and the smallest touch target.',
      'Size',
      m.size,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    obj(
      'Control heights (`control.height.*`) by size name.',
      'ControlHeight',
      m.controlHeight,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    obj(
      'Border widths (`border.width.*`).',
      'BorderWidth',
      m.borderWidth,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    obj(
      "The focus ring's geometry (`focus.ring.*`); its colour is `Colors.focusRing`.",
      'FocusRing',
      m.focusRing,
      i => `val ${i.name} = ${num(i.px)}.dp`
    ),
    obj(
      'Opacity (`opacity.*`).',
      'Opacity',
      m.opacity,
      i => `const val ${i.name} = ${num(i.value)}f`
    ),
    `
    /** Motion (\`motion.*\`): durations in milliseconds and the named curves. */
    object Motion {
        object Duration {
${m.duration.map(i => `            const val ${i.name} = ${Math.round(i.ms)}`).join('\n')}
        }

        object Stagger {
${m.stagger.map(i => `            const val ${i.name} = ${Math.round(i.ms)}`).join('\n')}
        }

        object Easing {
${m.easing.map(i => `            val ${i.name} = CubicBezierEasing(${i.curve.map(n => `${num(n)}f`).join(', ')})`).join('\n')}
        }
    }
`,
  ].join('');

  return `${header}${body}}\n`;
}

// ---------------------------------------------------------------------------
// From this package's own built files

/** The themes that can be generated: "zeno", then every brand theme. */
export function listNativeThemes() {
  const brands = readdirSync(resolve(packageRoot, 'src/tokens/themes'), {
    withFileTypes: true,
  })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
  return [ZENO_THEME, ...brands];
}

/** Reads this package's built tokens for a theme and builds the model. */
export function loadNativeTokenModel({ brand, extraColors } = {}) {
  const name = brand == null || brand === ZENO_THEME ? null : brand;
  if (name && !listNativeThemes().includes(name)) {
    throw new Error(
      `No brand theme "${name}". Themes: ${listNativeThemes().join(', ')}`
    );
  }
  const read = file => {
    try {
      return readFileSync(resolve(packageRoot, file), 'utf8');
    } catch (error) {
      throw new Error(
        `@usezeno/tokens: ${file} is missing. Build the package first.`,
        { cause: error }
      );
    }
  };
  return nativeTokenModel({
    tokens: JSON.parse(read('dist/tokens.json')),
    theme: name ? JSON.parse(read(`dist/themes/${name}.json`)) : undefined,
    brand: name ?? undefined,
    brandBase: name
      ? JSON.parse(read(`src/tokens/themes/${name}/base.json`))
      : undefined,
    registersCss: read('dist/css/registers.css'),
    version: readJson(resolve(packageRoot, 'package.json')).version,
    extraColors,
  });
}

const headerFor = (header, kind) =>
  header && typeof header === 'object' && !Array.isArray(header)
    ? header[kind]
    : header;

/**
 * The Swift and Kotlin sources for a theme, as strings. Options: `brand`,
 * `extraColors`, `typeName`, `swiftTypeName`, `kotlinTypeName`,
 * `kotlinPackage`, `header`.
 */
export function generateNativeTokens(options = {}) {
  const model = loadNativeTokenModel(options);
  return {
    model,
    swift: renderSwift(model, {
      typeName: options.swiftTypeName ?? options.typeName,
      header: headerFor(options.header, 'swift'),
    }),
    kotlin: renderKotlin(model, {
      typeName: options.kotlinTypeName ?? options.typeName,
      packageName: options.kotlinPackage,
      header: headerFor(options.header, 'kotlin'),
    }),
  };
}

/**
 * Writes the files named by `swiftPath` and `kotlinPath` (either may be left
 * out). With `check: true` nothing is written, and `stale` lists the files
 * whose content on disk differs from what would be generated.
 */
export function writeNativeTokens(options = {}) {
  const { swiftPath, kotlinPath, check = false } = options;
  if (!swiftPath && !kotlinPath) {
    throw new Error('Give swiftPath, kotlinPath or both');
  }
  const out = generateNativeTokens(options);
  const result = { ...out, written: [], unchanged: [], stale: [] };
  for (const [kind, file] of [
    ['swift', swiftPath],
    ['kotlin', kotlinPath],
  ]) {
    if (!file) continue;
    const path = resolve(file);
    let current = null;
    try {
      current = readFileSync(path, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (current === out[kind]) {
      result.unchanged.push(path);
    } else if (check) {
      result.stale.push(path);
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, out[kind]);
      result.written.push(path);
    }
  }
  return result;
}
