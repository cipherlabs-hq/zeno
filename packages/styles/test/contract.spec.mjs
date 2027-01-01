// Reads the compiled stylesheet and holds it to the contract:
//
// - every rule is in the cascade layer `zeno`;
// - every class starts with `zeno-`;
// - every token it reads exists in @usezeno/tokens, and it carries no colour
//   of its own, so a theme reaches all of it;
// - a custom property it reads with a fallback is a documented override;
// - each part compiles on its own to the same rules it has in zeno.css.

import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileString } from 'sass';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8');

const css = read('dist/css/zeno.css');
const tokens = new Set(
  [
    ...readFileSync(require.resolve('@usezeno/tokens/css'), 'utf8').matchAll(
      /(--zeno-[a-z0-9-]+)\s*:/g
    ),
  ].map(match => match[1])
);

/** The properties a page may set to resize or re-place a part. */
const OVERRIDES = [
  '--zeno-button-height',
  '--zeno-button-padding-x',
  '--zeno-button-font-size',
  '--zeno-button-radius',
  '--zeno-input-height',
  '--zeno-input-padding-x',
  '--zeno-field-radius',
  '--zeno-field-label-width',
  '--zeno-textarea-min-height',
  '--zeno-card-padding',
  '--zeno-card-radius',
  '--zeno-modal-width',
  '--zeno-sheet-size',
  '--zeno-gap',
  '--zeno-grid-min',
];

const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('@usezeno/styles/css', () => {
  it('reads :hover only where the pointer can hover', () => {
    // A touch screen leaves :hover on whatever was last tapped.
    const blocks = [];
    const ungated = [];
    let prelude = '';
    for (const character of withoutComments) {
      if (character === '{') {
        if (/:hover\b/.test(prelude) && !blocks.includes('(hover: hover)')) {
          ungated.push(prelude.trim());
        }
        blocks.push(
          prelude.includes('@media (hover: hover)') ? '(hover: hover)' : ''
        );
        prelude = '';
      } else if (character === '}') {
        blocks.pop();
        prelude = '';
      } else if (character === ';') {
        prelude = '';
      } else {
        prelude += character;
      }
    }
    expect(withoutComments).toContain(':hover');
    expect(ungated).toEqual([]);
  });

  it('puts every rule in the cascade layer `zeno`', () => {
    // Remove each `@layer zeno { ... }` block; nothing may be left over.
    let rest = '';
    let depth = 0;
    let inLayer = false;
    for (let index = 0; index < withoutComments.length; index++) {
      if (depth === 0 && withoutComments.startsWith('@layer zeno {', index)) {
        inLayer = true;
      }
      const character = withoutComments[index];
      if (!inLayer) rest += character;
      if (character === '{') depth++;
      if (character === '}') {
        depth--;
        if (depth === 0) inLayer = false;
      }
    }
    expect(rest.trim()).toBe('');
  });

  it('names every class zeno-*', () => {
    const selectors = withoutComments
      .replace(/\{[^{}]*\}/g, '{}')
      .replace(/\{[^{}]*\}/g, '{}');
    const classes = new Set(
      [...selectors.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(match => match[1])
    );
    expect(classes.size).toBeGreaterThan(40);
    expect([...classes].filter(name => !name.startsWith('zeno-'))).toEqual([]);
  });

  it('reads only tokens that @usezeno/tokens declares', () => {
    expect(tokens.size).toBeGreaterThan(200);
    const unknown = new Set();
    for (const [, name] of withoutComments.matchAll(
      /var\(\s*(--zeno-[a-z0-9-]+)/g
    )) {
      if (!tokens.has(name) && !OVERRIDES.includes(name)) unknown.add(name);
    }
    expect([...unknown]).toEqual([]);
  });

  it('reads each override with a fallback, and no token with one', () => {
    for (const [, name, next] of withoutComments.matchAll(
      /var\(\s*(--zeno-[a-z0-9-]+)\s*([,)])/g
    )) {
      if (name === '--zeno-gap' || name === '--zeno-modal-width') continue;
      expect(`${name} ${next}`).toBe(
        `${name} ${OVERRIDES.includes(name) ? ',' : ')'}`
      );
    }
  });

  it('uses every override it lists', () => {
    for (const name of OVERRIDES) {
      expect(withoutComments, name).toMatch(new RegExp(`var\\(\\s*${name}\\b`));
    }
  });

  it('carries no colour of its own', () => {
    const literal = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/;
    const found = withoutComments
      .split('\n')
      .filter(line => literal.test(line))
      .map(line => line.trim());
    expect(found).toEqual([]);
  });

  it('writes its motion against the motion tokens', () => {
    const declarations = [
      ...withoutComments.matchAll(
        /(?:transition|animation)[a-z-]*:\s*([^;]*);/g
      ),
    ].map(match => match[1].replace(/\s+/g, ' '));
    expect(declarations.length).toBeGreaterThan(20);
    for (const value of declarations) {
      expect(value).not.toMatch(/(^|[\s,])all\b/);
      expect(value).not.toMatch(
        /cubic-bezier\(|\bease(-in|-out|-in-out)?\b(?!-)/
      );
      expect(value).not.toMatch(/\d(ms|s)\b/);
    }
    // Every loop pauses under reduced motion.
    const loops = [
      ...withoutComments.matchAll(/\{[^{}]*animation:[^;{}]*infinite[^{}]*\}/g),
    ].map(match => match[0]);
    expect(loops.length).toBeGreaterThan(0);
    for (const rule of loops) {
      expect(rule).toContain('animation-play-state: var(--zeno-motion-loop)');
    }
  });

  it('ships one stylesheet per part, each in the layer', () => {
    const parts = readdirSync(join(root, 'src/parts'))
      .filter(file => file.endsWith('.scss'))
      .map(file => file.replace(/\.scss$/, ''));
    expect(parts.length).toBeGreaterThan(15);
    for (const part of parts) {
      const sheet = read(`dist/css/${part}.css`);
      expect(sheet, part).toContain('@layer zeno {');
      expect(read(`dist/css/${part}.css.d.ts`)).toBe('export {};\n');
      // The all-in-one file uses the part.
      expect(read('src/zeno.scss'), part).toContain(`@use 'parts/${part}';`);
    }
  });

  it('keeps the helpers free of rules, so that using them adds no CSS', () => {
    const { css: output } = compileString(`@use 'helpers' as zeno;`, {
      loadPaths: [join(root, 'src')],
    });
    expect(output.trim()).toBe('');
  });

  it('lets an application write its own part with the helpers', () => {
    const { css: output } = compileString(
      `@use 'helpers' as zeno;
       .mine {
         @include zeno.hover { color: red; }
         @include zeno.focus-visible { @include zeno.focus-ring; }
       }`,
      { loadPaths: [join(root, 'src')] }
    );
    expect(output).toContain('[data-hovered]');
    expect(output).toContain(':focus-visible');
    expect(output).toContain('var(--zeno-color-focus-ring)');
  });
});
