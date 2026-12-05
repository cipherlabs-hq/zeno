// Compiles the stylesheet: src/zeno.scss to dist/css/zeno.css, and each
// src/parts/<part>.scss to dist/css/<part>.css, with an empty .d.ts beside
// each so that importing one from TypeScript typechecks.
//
// The output is plain CSS that reads the --zeno-* custom properties when the
// page is drawn. Sass is only how it is written.

import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format } from 'prettier';
import { compile } from 'sass';

const root = dirname(fileURLToPath(import.meta.url));
const out = resolve(root, 'dist/css');

const parts = (await readdir(resolve(root, 'src/parts')))
  .filter(file => file.endsWith('.scss'))
  .map(file => basename(file, '.scss'))
  .sort();

const sheets = [
  { name: 'zeno', source: 'src/zeno.scss', what: 'every part' },
  ...parts.map(name => ({
    name,
    source: `src/parts/${name}.scss`,
    what: `the ${name} part`,
  })),
];

await mkdir(out, { recursive: true });

for (const sheet of sheets) {
  const { css } = compile(resolve(root, sheet.source), { style: 'expanded' });
  const banner = `/*
 * @usezeno/styles: ${sheet.what}.
 * Compiled from ${sheet.source}; do not edit.
 * Needs the tokens: load @usezeno/tokens/css first.
 */
`;
  await writeFile(
    resolve(out, `${sheet.name}.css`),
    await format(banner + css, { parser: 'css' })
  );
  await writeFile(resolve(out, `${sheet.name}.css.d.ts`), 'export {};\n');
}

console.log(`Wrote dist/css: zeno.css and ${parts.length} parts`);
