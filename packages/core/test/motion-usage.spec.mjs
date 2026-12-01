// @vitest-environment node
//
// Elements write their motion against the motion tokens, so that one change
// to the tokens (or reduced motion) reaches all of them:
//
// - no `transition: all`, which animates layout and anything added later;
// - no transition on a layout property (width, height, position, margin,
//   padding): fills scale with transform, panels expand with grid rows;
// - curves come from --zeno-motion-easing-*, never a literal cubic-bezier()
//   or an `ease` keyword, and by their current names, not the older aliases
//   the tokens keep for apps (ease-out, standard, spring...);
// - every loop pauses with --zeno-motion-loop under reduced motion;
// - no element switches motion off itself with a prefers-reduced-motion
//   rule: the tokens already turn moves into short fades, and also follow
//   data-motion="reduce", which a media query cannot see.

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const components = join(
  dirname(fileURLToPath(import.meta.url)),
  '../src/components/lit'
);

function sources(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return sources(path);
    }
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

const files = sources(components).map(path => ({
  name: path.slice(components.length + 1),
  text: readFileSync(path, 'utf8'),
}));

/** Every `transition…:` and `animation…:` declaration, with its file. */
function declarations() {
  return files.flatMap(({ name, text }) =>
    [...text.matchAll(/(?:transition|animation)[a-z-]*:\s*([^;`]*);/g)].map(
      match => ({ name, value: match[1].replace(/\s+/g, ' ') })
    )
  );
}

describe('motion in @usezeno/core', () => {
  it('reads every element', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  it('never transitions `all`', () => {
    const found = declarations()
      .filter(({ value }) => /(^|[\s,])all\b/.test(value))
      .map(({ name, value }) => `${name}: ${value}`);
    expect(found).toEqual([]);
  });

  it('never transitions layout: width, height, position, margin or padding', () => {
    const found = declarations()
      .filter(({ value }) =>
        /(^|[\s,])(width|height|max-width|max-height|min-width|min-height|top|left|right|bottom|inset|margin|padding)\b/.test(
          value
        )
      )
      .map(({ name, value }) => `${name}: ${value}`);
    expect(found).toEqual([]);
  });

  it('takes its curves from the easing tokens', () => {
    const found = declarations()
      .filter(({ value }) =>
        /cubic-bezier\(|(^|[\s,])ease(-in|-out|-in-out)?([\s,]|$)/.test(value)
      )
      .map(({ name, value }) => `${name}: ${value}`);
    expect(found).toEqual([]);
  });

  it('uses the current easing names, not the older aliases', () => {
    const older =
      /--zeno-motion-easing-(ease-in-out|ease-in|ease-out|ease|standard|spring|bounce)(?![\w-])/;
    const found = files
      .filter(({ text }) => older.test(text))
      .map(({ name, text }) => `${name}: ${text.match(older)[0]}`);
    expect(found).toEqual([]);
  });

  it('pauses every loop with --zeno-motion-loop', () => {
    const found = [];
    for (const { name, text } of files) {
      for (const rule of text.matchAll(/\{([^{}]*)\}/g)) {
        const body = rule[1];
        if (
          /animation:[^;]*\binfinite\b/.test(body) &&
          !body.includes('animation-play-state: var(--zeno-motion-loop)')
        ) {
          found.push(`${name}: ${body.trim().split('\n')[0]}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it('leaves reduced motion to the tokens', () => {
    const found = files
      .filter(({ text }) => /@media[^{]*prefers-reduced-motion/.test(text))
      .map(({ name }) => name);
    expect(found).toEqual([]);
  });
});
