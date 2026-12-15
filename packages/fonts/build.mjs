// Copies the Jost, IBM Plex and Newsreader files Zeno self-hosts out of
// Fontsource and writes the stylesheets that load them.
//
//   dist/fonts.css               Jost (variable) and IBM Plex Mono 400/500: the default faces
//   dist/ibm-plex-sans.css       IBM Plex Sans (variable), the default sans up to 0.6
//   dist/ibm-plex-serif.css      Plex Serif 300, 400 and 400 italic
//   dist/newsreader.css          Newsreader, roman, opsz + wght axes, Latin only
//   dist/newsreader-italic.css   Newsreader italic, Latin only, on its own
//   dist/files/*.woff2           only the files those stylesheets name
//   dist/ofl/*.txt               the SIL Open Font License (OFL) of each family
//
// The @font-face rules are Fontsource's own, picked by subset and weight. Only
// woff2 is kept: every browser Zeno supports reads it. The URLs are relative,
// so any bundler that handles CSS url() (Vite, webpack, Parcel) copies the
// files into the app's own build: the fonts are served from the app, never
// from a third-party CDN.

import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const out = resolve(root, 'dist');

const pkgDir = name => dirname(require.resolve(`${name}/package.json`));

/**
 * One output stylesheet. Each source is a Fontsource stylesheet and the
 * comment names (`ibm-plex-sans-latin-wght-normal`) of the rules to keep.
 */
const OUTPUTS = [
  {
    file: 'fonts.css',
    urlPrefix: './files/',
    summary:
      'Jost (variable weight 100 to 900, roman and italic) and IBM Plex Mono 400 and 500, Latin and Latin Extended. The default faces.',
    family: { 'Jost Variable': 'Jost' },
    sources: [
      {
        pkg: '@fontsource-variable/jost',
        css: ['wght.css', 'wght-italic.css'],
        keep: [
          'jost-latin-wght-normal',
          'jost-latin-ext-wght-normal',
          'jost-latin-wght-italic',
          'jost-latin-ext-wght-italic',
        ],
      },
      {
        pkg: '@fontsource/ibm-plex-mono',
        css: ['400.css', '500.css'],
        keep: [
          'ibm-plex-mono-latin-400-normal',
          'ibm-plex-mono-latin-ext-400-normal',
          'ibm-plex-mono-latin-500-normal',
          'ibm-plex-mono-latin-ext-500-normal',
        ],
      },
    ],
  },
  {
    file: 'ibm-plex-sans.css',
    urlPrefix: './files/',
    summary:
      'IBM Plex Sans (variable weight 100 to 700, roman and italic), Latin and Latin Extended. The default sans up to Zeno 0.6; load it if your theme still names it.',
    family: { 'IBM Plex Sans Variable': 'IBM Plex Sans' },
    sources: [
      {
        pkg: '@fontsource-variable/ibm-plex-sans',
        css: ['wght.css', 'wght-italic.css'],
        keep: [
          'ibm-plex-sans-latin-wght-normal',
          'ibm-plex-sans-latin-ext-wght-normal',
          'ibm-plex-sans-latin-wght-italic',
          'ibm-plex-sans-latin-ext-wght-italic',
        ],
      },
    ],
  },
  {
    file: 'ibm-plex-serif.css',
    urlPrefix: './files/',
    summary:
      'IBM Plex Serif 300, 400 and 400 italic, Latin and Latin Extended.',
    sources: [
      {
        pkg: '@fontsource/ibm-plex-serif',
        css: ['300.css', '400.css', '400-italic.css'],
        keep: [
          'ibm-plex-serif-latin-300-normal',
          'ibm-plex-serif-latin-ext-300-normal',
          'ibm-plex-serif-latin-400-normal',
          'ibm-plex-serif-latin-ext-400-normal',
          'ibm-plex-serif-latin-400-italic',
          'ibm-plex-serif-latin-ext-400-italic',
        ],
      },
    ],
  },
  {
    file: 'newsreader.css',
    urlPrefix: './files/',
    summary:
      'Newsreader roman (weight 200 to 800, optical size 6 to 72), Latin only.',
    family: { 'Newsreader Variable': 'Newsreader' },
    sources: [
      {
        pkg: '@fontsource-variable/newsreader',
        css: ['opsz.css'],
        keep: ['newsreader-latin-opsz-normal'],
      },
    ],
  },
  {
    file: 'newsreader-italic.css',
    urlPrefix: './files/',
    summary:
      'Newsreader italic (weight 200 to 800, optical size 6 to 72), Latin only. Load it only on pages that set names or one-word emphasis in italic.',
    family: { 'Newsreader Variable': 'Newsreader' },
    sources: [
      {
        pkg: '@fontsource-variable/newsreader',
        css: ['opsz-italic.css'],
        keep: ['newsreader-latin-opsz-italic'],
      },
    ],
  },
];

const LICENSES = [
  ['@fontsource-variable/jost', 'jost'],
  ['@fontsource-variable/ibm-plex-sans', 'ibm-plex-sans'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono'],
  ['@fontsource/ibm-plex-serif', 'ibm-plex-serif'],
  ['@fontsource-variable/newsreader', 'newsreader'],
];

/** The @font-face rules of a Fontsource stylesheet, by their comment name. */
function rules(css) {
  const found = new Map();
  for (const match of css.matchAll(
    /\/\* ([a-z0-9-]+) \*\/\s*(@font-face \{[^}]*\})/g
  )) {
    found.set(match[1], match[2]);
  }
  return found;
}

await rm(out, { recursive: true, force: true });
await mkdir(resolve(out, 'files'), { recursive: true });
await mkdir(resolve(out, 'ofl'), { recursive: true });

let total = 0;
for (const output of OUTPUTS) {
  const blocks = [];
  for (const source of output.sources) {
    const dir = pkgDir(source.pkg);
    const available = new Map();
    for (const name of source.css) {
      for (const [key, rule] of rules(
        await readFile(resolve(dir, name), 'utf8')
      )) {
        available.set(key, rule);
      }
    }
    for (const key of source.keep) {
      let rule = available.get(key);
      if (!rule) throw new Error(`${source.pkg}: no @font-face named ${key}`);
      const files = [...rule.matchAll(/url\(\.\/files\/([^)]+\.woff2)\)/g)].map(
        m => m[1]
      );
      if (files.length !== 1)
        throw new Error(`${key}: expected one woff2, found ${files.length}`);
      await copyFile(
        resolve(dir, 'files', files[0]),
        resolve(out, 'files', files[0])
      );
      // woff2 only, and the URL relative to the stylesheet being written.
      rule = rule
        .replace(/src: [^;]+;/, match =>
          match
            .split(/,\s*(?=url\()/)
            .filter(part => part.includes('.woff2'))
            .join(', ')
            .replace(/;?$/, ';')
        )
        .replaceAll('url(./files/', `url(${output.urlPrefix}`);
      for (const [from, to] of Object.entries(output.family ?? {})) {
        rule = rule.replace(`font-family: '${from}';`, `font-family: '${to}';`);
      }
      blocks.push(`/* ${key} */\n${rule}`);
      total++;
    }
  }
  const header = `/**
 * ${output.summary}
 * Generated by build-fonts.mjs from Fontsource. Do not edit.
 * The fonts are under the SIL Open Font License 1.1: see ofl/.
 */
`;
  const path = resolve(out, output.file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${header}\n${blocks.join('\n\n')}\n`);
  await writeFile(`${path}.d.ts`, 'export {};\n');
}

for (const [pkg, name] of LICENSES) {
  await copyFile(
    resolve(pkgDir(pkg), 'LICENSE'),
    resolve(out, 'ofl', `${name}.txt`)
  );
}

console.log(
  `@usezeno/fonts: ${total} font faces in ${OUTPUTS.length} stylesheets`
);
