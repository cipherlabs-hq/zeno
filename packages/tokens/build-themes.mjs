// Builds the brand themes and the type registers that sit on top of the Zeno
// tokens. Runs after build.mjs.
//
//   dist/themes/<brand>.css   overrides applied by data-brand="<brand>"
//   dist/themes/<brand>.json  the brand's full resolved light and dark colours
//   dist/css/registers.css    data-register="app" and data-register="editorial"
//
// A brand lives in src/tokens/themes/<brand>/: base.json (palette steps and
// theme-independent overrides such as radius), light.json and dark.json
// (colour and shadow overrides). A brand with no dark.json is light only: its
// stylesheet sets every colour and shadow token to its light value and
// color-scheme: light, so the operating system's dark setting and
// data-theme="dark" on <html> do not reach the branded element. A brand may add palette families, and the
// decorative colour groups in BRAND_COLOR_GROUPS, which the Zeno stylesheet
// never reads. Every other token it sets must already exist in Zeno: the
// build stops otherwise, so a brand can never invent a name a part reads.

import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';

const root = dirname(fileURLToPath(import.meta.url));
const PREFIX = 'zeno';
const THEMES = ['light', 'dark'];

// Groups under `color` that a brand may add and Zeno does not define:
// colours for decoration and sorting (tags, avatars, chart series, the tint
// of an area, a colour for numbers, a supporting tint), not for controls or
// status. No Zeno part reads them, so a page without the brand
// loses nothing. Light and dark must define the same names.
const BRAND_COLOR_GROUPS = ['pop', 'category', 'figure', 'support', 'group'];
const isBrandColor = path =>
  BRAND_COLOR_GROUPS.some(group => path.startsWith(`color.${group}.`));

const readJson = async path => JSON.parse(await readFile(path, 'utf8'));

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isToken(node) {
  return isObject(node) && '$value' in node;
}

/** Every token path in a token tree, as dotted strings. */
function tokenPaths(tree, prefix = []) {
  return Object.entries(tree).flatMap(([key, node]) => {
    if (key.startsWith('$') || !isObject(node)) return [];
    const path = [...prefix, key];
    return isToken(node) ? [path.join('.')] : tokenPaths(node, path);
  });
}

/** Merges `override` into `target`; the override's tokens replace whole tokens. */
function merge(target, override) {
  for (const [key, node] of Object.entries(override)) {
    if (isToken(node) || !isObject(node) || !isObject(target[key])) {
      target[key] = structuredClone(node);
    } else {
      merge(target[key], node);
    }
  }
  return target;
}

async function zenoTree(theme) {
  const dir = resolve(root, 'src/tokens/base');
  const tree = {};
  for (const file of (await readdir(dir)).sort()) {
    merge(tree, await readJson(resolve(dir, file)));
  }
  return merge(
    tree,
    await readJson(resolve(root, `src/tokens/theme/${theme}.json`))
  );
}

async function resolveTree(tokens) {
  const sd = new StyleDictionary({
    tokens,
    log: { warnings: 'error', verbosity: 'default' },
    platforms: { css: { prefix: PREFIX, transforms: ['name/kebab'] } },
  });
  const { allTokens } = await sd.getPlatformTokens('css');
  return new Map(
    allTokens.map(token => [
      token.path.join('.'),
      {
        path: token.path,
        type: token.$type,
        value: token.$value,
        original: token.original.$value,
      },
    ])
  );
}

function kebab(segment) {
  return segment.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

function cssName(path) {
  return [PREFIX, ...path.map(kebab)].join('-');
}

// The same rules as build.mjs: a pure reference stays a var(), so a brand
// palette step can be overridden again further down the page.
function cssValue({ type, value, original }) {
  const reference =
    typeof original === 'string' && /^\{[^{}]+\}$/.test(original)
      ? original.slice(1, -1).split('.')
      : undefined;
  if (reference) return `var(--${cssName(reference)})`;
  if (type === 'fontFamily') {
    return value
      .map(name => (/^[A-Za-z-]+$/.test(name) ? name : `'${name}'`))
      .join(', ');
  }
  if (type === 'cubicBezier') return `cubic-bezier(${value.join(', ')})`;
  return String(value);
}

function declarations(tokens, indent) {
  return tokens
    .map(token => `${indent}--${cssName(token.path)}: ${cssValue(token)};`)
    .join('\n');
}

function nest(tokens) {
  const tree = {};
  for (const token of tokens) {
    let node = tree;
    token.path.slice(0, -1).forEach(key => {
      node[key] ??= {};
      node = node[key];
    });
    node[token.path.at(-1)] = { type: token.type, value: token.value };
  }
  return tree;
}

function lightOnlyCss(brand, base, colours) {
  const b = `[data-brand='${brand}']`;
  return `/**
 * Zeno brand theme "${brand}". Generated by build-themes.mjs from
 * src/tokens/themes/${brand}. Do not edit.
 *
 * Load it after @usezeno/tokens/css, then set data-brand="${brand}" on <html>
 * or on any element. The brand is light only: every colour and shadow token
 * is set to its light value here, so the operating system's dark setting and
 * data-theme="dark" on <html> do not reach the branded element.
 */

:is(:root, *)${b} {
  color-scheme: light;
${declarations(base, '  ')}
${declarations(colours, '  ')}
}
`;
}

async function buildBrand(brand) {
  const dir = resolve(root, 'src/tokens/themes', brand);
  const brandBase = await readJson(resolve(dir, 'base.json'));
  const zenoLight = await zenoTree('light');
  const known = new Set(tokenPaths(zenoLight));

  // New palette families are allowed; anything else must already exist.
  for (const family of Object.keys(brandBase.palette ?? {})) {
    if (family.startsWith('$')) continue;
    if (zenoLight.palette?.[family]) {
      throw new Error(
        `${brand}: palette.${family} already exists in Zeno. Give the brand's family its own name.`
      );
    }
  }
  const lightOnly = await access(resolve(dir, 'dark.json')).then(
    () => false,
    () => true
  );
  const overrides = {};
  for (const theme of THEMES) {
    overrides[theme] = await readJson(
      resolve(dir, `${lightOnly ? 'light' : theme}.json`)
    );
    const zeno = new Set(tokenPaths(await zenoTree(theme)));
    const unknown = [
      ...tokenPaths(overrides[theme]),
      ...tokenPaths({ ...brandBase, palette: {} }),
    ].filter(
      path => !isBrandColor(path) && (!zeno.has(path) || !known.has(path))
    );
    if (unknown.length > 0) {
      throw new Error(
        `${brand} (${theme}) sets tokens Zeno does not define: ${unknown.join(', ')}`
      );
    }
  }
  const own = theme => tokenPaths(overrides[theme]).filter(isBrandColor);
  if (own('light').join() !== own('dark').join()) {
    const [light, dark] = [new Set(own('light')), new Set(own('dark'))];
    const uneven = [...light.symmetricDifference(dark)];
    throw new Error(
      `${brand}: light and dark must define the same ${BRAND_COLOR_GROUPS.map(group => `color.${group}`).join(' and ')} tokens, in the same order` +
        (uneven.length > 0 ? `. Only in one: ${uneven.join(', ')}` : '')
    );
  }

  const resolved = {};
  for (const theme of THEMES) {
    const tree = merge(
      merge(await zenoTree(lightOnly ? 'light' : theme), brandBase),
      overrides[theme]
    );
    resolved[theme] = await resolveTree(tree);
  }

  const pick = (theme, paths) => paths.map(path => resolved[theme].get(path));
  const basePaths = tokenPaths(brandBase);
  const themePaths = {
    light: tokenPaths(overrides.light),
    dark: tokenPaths(overrides.dark),
  };
  const base = pick('light', basePaths);
  const light = pick('light', themePaths.light);
  const dark = pick('dark', themePaths.dark);

  const b = `[data-brand='${brand}']`;
  const css = lightOnly
    ? lightOnlyCss(
        brand,
        base,
        [...resolved.light.values()].filter(token =>
          ['color', 'shadow'].includes(token.path[0])
        )
      )
    : `/**
 * Zeno brand theme "${brand}". Generated by build-themes.mjs from
 * src/tokens/themes/${brand}. Do not edit.
 *
 * Load it after @usezeno/tokens/css, then set data-brand="${brand}" on <html>
 * or on any element. It follows the same light and dark rules as the Zeno
 * tokens: the operating system decides, data-theme="light" or "dark" on
 * <html>, on the branded element or inside it forces one. When both <html>
 * and the branded element set data-theme, the branded element's wins.
 */

:is(:root, *)${b} {
${declarations(base, '  ')}
${declarations(light, '  ')}
}

@media (prefers-color-scheme: dark) {
  :is(:root, *)${b}:not([data-theme], [data-theme] *) {
    color-scheme: dark;
${declarations(dark, '    ')}
  }
}

/* data-theme on the branded element itself wins over one on an ancestor. */
:is(${b}[data-theme='dark'], [data-theme='dark'] ${b}:not([data-theme='light']), ${b} [data-theme='dark']) {
  color-scheme: dark;
${declarations(dark, '  ')}
}

:is(${b}[data-theme='light'], [data-theme='light'] ${b}:not([data-theme='dark']), ${b} [data-theme='light']) {
  color-scheme: light;
${declarations(light, '  ')}
}
`;

  const full = theme =>
    nest(
      [...resolved[theme].values()].filter(token =>
        ['color', 'shadow'].includes(token.path[0])
      )
    );
  const out = resolve(root, 'dist/themes');
  await mkdir(out, { recursive: true });
  await writeFile(resolve(out, `${brand}.css`), css);
  await writeFile(resolve(out, `${brand}.css.d.ts`), 'export {};\n');
  await writeFile(
    resolve(out, `${brand}.json`),
    JSON.stringify({ light: full('light'), dark: full('dark') }, null, 2) + '\n'
  );
  return base.length + light.length + dark.length;
}

// The two registers. They change type, not colour, so they work under any
// brand and either theme.
//
// The custom properties are unlayered, so they beat tokens.css when a
// register sits on <html>. Every rule that styles an element is in the
// `base` cascade layer, so any unlayered rule of the app and every utility
// class wins over it: Tailwind's utilities are in a later layer than `base`,
// and a page without layers puts all its own CSS after it.
const REGISTERS = `/**
 * Zeno type registers. Generated by build-themes.mjs. Do not edit.
 *
 * data-register="app": the dense instrument, at Linear's density. The sans
 * only (the display slot points at it): a 13px body on a 19.5px
 * line at -0.01em, 12px details on a 16px line (--zeno-font-size-detail),
 * weights of 400, 510 and 590 on the sans's variable axis (Jost's, by default), tabular numerals so
 * counts, prices and dates line up, 28px rows in navigation, 36px table rows
 * under 32px headers (--zeno-size-row-*), and 28px controls, 24px compact,
 * with 14px checkboxes and radios and a 32x18px switch (half the control
 * height).
 * Surfaces are flat: cards lose their shadow for a 1px hairline
 * (--zeno-color-border-hairline), and table rows divide with hairlines.
 * Hierarchy comes from colour (--zeno-color-text-primary, -secondary,
 * -tertiary), not from more sizes or weights.
 * On a coarse pointer (touch) every control is at least 44px tall and text
 * fields use at least 16px type, which keeps iOS Safari from zooming in, so
 * density never costs a tap target or a readable field.
 *
 * data-register="editorial": guest-facing and marketing pages. Headings use
 * the display slot (the brand's serif) at normal tracking, running text keeps
 * a 65ch measure, and the page takes the paper colour. The register draws no
 * texture; a page that wants a grain lays its own over the paper.
 *
 * Cascade: the --zeno-* variables are unlayered. Every rule that styles an
 * element (font, size, measure, paper colour) is in the \`base\` layer, so a
 * class of the app's own, a Tailwind utility (max-w-*, font-*) or any
 * unlayered rule beats it. With Tailwind v4 these rules join its \`base\`
 * layer, before \`components\` and \`utilities\`.
 */

:is(:root, *)[data-register='app'] {
  --zeno-font-family-display: var(--zeno-font-family-sans);
  --zeno-font-size-2xs: 0.6875rem;
  --zeno-font-size-xs: 0.75rem;
  --zeno-font-size-sm: 0.75rem;
  --zeno-font-size-md: 0.8125rem;
  --zeno-font-size-lg: 0.875rem;
  --zeno-font-size-xl: 1rem;
  --zeno-font-size-2xl: 1.125rem;
  --zeno-font-size-3xl: 1.25rem;
  /* The app's type scale: body 13, details 12, one heading 16. */
  --zeno-font-size-body: 0.8125rem;
  --zeno-font-size-detail: 0.75rem;
  --zeno-font-size-heading: 1rem;
  --zeno-font-size-lead: var(--zeno-font-size-body);
  --zeno-font-size-display: var(--zeno-font-size-heading);
  --zeno-font-line-height-detail: 1rem;
  --zeno-font-weight-regular: 400;
  --zeno-font-weight-medium: 510;
  --zeno-font-weight-semibold: 590;
  --zeno-font-letter-spacing-body: -0.01em;
  --zeno-font-numeric: tabular-nums lining-nums;
  --zeno-control-height-xs: 20px;
  --zeno-control-height-sm: 24px;
  --zeno-control-height-md: 28px;
  --zeno-control-height-lg: 32px;
  --zeno-control-height-xl: 36px;
  --zeno-size-row-nav: 28px;
  --zeno-size-row-table: 36px;
  --zeno-size-row-table-header: 32px;
  /* Flat: hairlines instead of shadows on cards, tables and lists. */
  --zeno-shadow-surface: none;
  --zeno-color-border-surface: var(--zeno-color-border-hairline);
  --zeno-color-border-divider: var(--zeno-color-border-hairline);
}

/* Touch: dense, but never below a 44px target, and no field iOS zooms into. */
@media (pointer: coarse) {
  :is(:root, *)[data-register='app'] {
    --zeno-control-height-xs: var(--zeno-size-target-touch);
    --zeno-control-height-sm: var(--zeno-size-target-touch);
    --zeno-control-height-md: var(--zeno-size-target-touch);
    --zeno-control-height-lg: var(--zeno-size-target-touch);
    --zeno-control-height-xl: 48px;
    --zeno-size-row-nav: var(--zeno-size-target-touch);
    --zeno-font-size-field-min: 1rem;
  }
}

:is(:root, *)[data-register='editorial'] {
  /* The editorial type scale: display, lead, body and one small size. */
  --zeno-font-size-display: clamp(2.25rem, 1.5rem + 3vw, 3.5rem);
  --zeno-font-size-lead: 1.25rem;
  --zeno-font-size-body: 1.0625rem;
  --zeno-font-size-detail: 0.875rem;
  --zeno-font-size-heading: 1.5rem;
  --zeno-font-family-display: var(--zeno-font-family-serif);
  --zeno-font-letter-spacing-body: 0;
  --zeno-font-numeric: proportional-nums lining-nums;
}

@layer base {
  :where([data-register='app']) {
    font-family: var(--zeno-font-family-sans);
    font-size: var(--zeno-font-size-md);
    line-height: var(--zeno-font-line-height-normal);
    letter-spacing: var(--zeno-font-letter-spacing-body);
    font-variant-numeric: var(--zeno-font-numeric);
  }

  :where([data-register='app']) :where(h1, h2, h3) {
    font-family: var(--zeno-font-family-display);
    letter-spacing: var(--zeno-font-letter-spacing-display);
  }

  :where([data-register='app']) :where(code, kbd, samp) {
    letter-spacing: 0;
  }

  :where([data-register='editorial']) {
    font-family: var(--zeno-font-family-sans);
    font-variant-numeric: var(--zeno-font-numeric);
    line-height: var(--zeno-font-line-height-relaxed);
    background-color: var(--zeno-color-background-paper);
    color: var(--zeno-color-text-primary);
  }

  :where([data-register='editorial']) :where(h1, h2, h3) {
    font-family: var(--zeno-font-family-display);
    font-weight: var(--zeno-font-weight-regular);
    font-optical-sizing: auto;
    letter-spacing: 0;
    line-height: 1.05;
    text-wrap: balance;
  }

  :where([data-register='editorial']) :where(p, li, blockquote, figcaption) {
    max-width: var(--zeno-size-measure-prose);
    text-wrap: pretty;
  }
}
`;

const brands = (
  await readdir(resolve(root, 'src/tokens/themes'), { withFileTypes: true })
)
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
const counts = [];
for (const brand of brands) {
  counts.push(`${brand} (${await buildBrand(brand)} overrides)`);
}
await mkdir(resolve(root, 'dist/css'), { recursive: true });
await writeFile(resolve(root, 'dist/css/registers.css'), REGISTERS);
await writeFile(resolve(root, 'dist/css/registers.css.d.ts'), 'export {};\n');
console.log(
  `@usezeno/tokens: brands ${counts.join(', ')}; registers app, editorial`
);
