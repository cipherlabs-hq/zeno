// Writes every part of the docs site that is derived from the source, so the
// site cannot drift from the code:
//
//   docs/releases.md           the changelog and what is waiting
//   src/generated/tokens.json  the token tables
//   src/generated/addressed.json  the Addressed theme's pop colours
//   src/generated/site.json    the version, and whether it is published
//   src/generated/examples.json  the files in examples/sign-up
//   static/ai/zeno.json        every page, class and token, for the connector
//   static/llms.txt, static/llms-full.txt  the same for AI coding tools
//
// It reads the token build, CHANGELOG.md and .changeset/. All of its output
// is ignored by git.

import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = resolve(fileURLToPath(new URL('..', import.meta.url)));
const root = resolve(app, '../..');
const REPO = 'https://github.com/cipherlabs-hq/zeno';

const problems = [];

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

// ---------------------------------------------------------------------------
// Tokens
// ---------------------------------------------------------------------------

const cssName = path =>
  `--zeno-${path
    .map(part => part.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`))
    .join('-')}`;

function flatten(tree, path = [], out = []) {
  for (const [key, value] of Object.entries(tree)) {
    if (
      value &&
      typeof value === 'object' &&
      'value' in value &&
      'type' in value
    ) {
      out.push({ path: [...path, key], type: value.type, value: value.value });
    } else if (value && typeof value === 'object') {
      flatten(value, [...path, key], out);
    }
  }
  return out;
}

async function readTokens() {
  const tokens = await readJson(join(root, 'packages/tokens/dist/tokens.json'));
  const css = await readFile(
    join(root, 'packages/tokens/dist/css/tokens.css'),
    'utf8'
  );
  const dark = new Map(
    flatten(tokens.dark).map(token => [token.path.join('.'), token.value])
  );
  const row = (token, themed) => {
    const variable = cssName(token.path);
    if (!css.includes(`${variable}:`)) {
      problems.push(`tokens: ${variable} is not in tokens.css`);
    }
    const name = token.path.join('.');
    return {
      name,
      variable,
      type: token.type,
      value: String(token.value),
      dark: themed ? String(dark.get(name) ?? '') : null,
    };
  };
  return {
    base: flatten(tokens.base).map(token => row(token, false)),
    theme: flatten(tokens.light).map(token => row(token, true)),
  };
}

/**
 * The Addressed theme's pop colours: each ramp, its theme tokens in light and
 * dark, and its place in the category series if it has one. Read from the brand's source
 * and its built theme, so the page shows what the package ships.
 */
async function readAddressedPop() {
  const tokensDir = join(root, 'packages/tokens');
  const base = await readJson(
    join(tokensDir, 'src/tokens/themes/addressed/base.json')
  );
  const source = await readJson(
    join(tokensDir, 'src/tokens/themes/addressed/light.json')
  );
  const built = await readJson(join(tokensDir, 'dist/themes/addressed.json'));
  const css = await readFile(
    join(tokensDir, 'dist/themes/addressed.css'),
    'utf8'
  );
  const variable = path => {
    const name = cssName(path);
    if (!css.includes(`${name}:`)) {
      problems.push(`addressed: ${name} is not in themes/addressed.css`);
    }
    return name;
  };
  const roles = group =>
    Object.keys(built.light.color[group[0]][group[1]]).map(role => ({
      role,
      variable: variable(['color', ...group, role]),
      light: built.light.color[group[0]][group[1]][role].value,
      dark: built.dark.color[group[0]][group[1]][role].value,
    }));
  // "{color.pop.peacock.subtle}" names the pop colour a place in the series
  // points at. A pop colour with no place is held outside the series.
  const place = new Map();
  for (const [index, group] of Object.entries(source.color.category)) {
    if (index.startsWith('$')) continue;
    const name = /^\{color\.pop\.(\w+)\./.exec(group.subtle.$value)?.[1];
    if (!name || !source.color.pop[name]) {
      problems.push(`addressed: color.category.${index} is not a pop colour`);
    } else {
      place.set(name, index);
    }
  }
  return Object.keys(source.color.pop)
    .filter(name => !name.startsWith('$'))
    .map(name => {
      if (!base.palette[name]) {
        problems.push(`addressed: color.pop.${name} has no palette.${name}`);
        return { index: null, name, steps: [], pop: [], category: [] };
      }
      const index = place.get(name);
      return {
        index: index ? Number(index) : null,
        name,
        steps: Object.entries(base.palette[name])
          .filter(([step]) => !step.startsWith('$'))
          .map(([step, token]) => ({
            step,
            variable: variable(['palette', name, step]),
            value: token.$value,
          })),
        pop: roles(['pop', name]),
        category: index ? roles(['category', index]) : [],
      };
    });
}

/**
 * The Addressed theme's own colours: every `color.*` token in light and dark,
 * and its brand ramp. The pop colours have their own reader, above.
 */
async function readAddressedTheme() {
  const tokensDir = join(root, 'packages/tokens');
  const base = await readJson(
    join(tokensDir, 'src/tokens/themes/addressed/base.json')
  );
  const built = await readJson(join(tokensDir, 'dist/themes/addressed.json'));
  const css = await readFile(
    join(tokensDir, 'dist/themes/addressed.css'),
    'utf8'
  );
  const dark = new Map(
    flatten(built.dark.color, ['color']).map(token => [
      token.path.join('.'),
      token.value,
    ])
  );
  const tokens = flatten(built.light.color, ['color'])
    .filter(token => !['pop', 'category'].includes(token.path[1]))
    .map(token => {
      const name = token.path.join('.');
      return {
        name,
        variable: cssName(token.path),
        light: String(token.value),
        dark: String(dark.get(name) ?? ''),
      };
    });
  const ramp = Object.entries(base.palette.bordeaux ?? {})
    .filter(([step]) => !step.startsWith('$'))
    .map(([step, token]) => ({
      step,
      variable: cssName(['palette', 'bordeaux', step]),
      value: token.$value,
    }));
  if (ramp.length === 0) problems.push('addressed: no palette.bordeaux');
  for (const { variable } of ramp) {
    if (!css.includes(`${variable}:`)) {
      problems.push(`addressed: ${variable} is not in themes/addressed.css`);
    }
  }
  return { tokens, ramp };
}

// ---------------------------------------------------------------------------
// Releases
// ---------------------------------------------------------------------------

const BUMPS = ['patch', 'minor', 'major'];

function nextVersion(version, bump) {
  const [major, minor, patch] = version.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

async function readPendingChangesets() {
  const dir = join(root, '.changeset');
  const pending = [];
  for (const file of (await readdir(dir)).sort()) {
    if (!file.endsWith('.md') || file === 'README.md') continue;
    const text = await readFile(join(dir, file), 'utf8');
    const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
    if (!match) continue;
    const bumps = [...match[1].matchAll(/:\s*(patch|minor|major)\s*$/gm)].map(
      found => found[1]
    );
    pending.push({
      bump: BUMPS[Math.max(...bumps.map(bump => BUMPS.indexOf(bump)))],
      text: match[2].trim(),
    });
  }
  return pending;
}

async function releasesPage(version) {
  const changelog = await readFile(join(root, 'CHANGELOG.md'), 'utf8');
  const firstEntry = changelog.search(/^## /m);
  const released = firstEntry === -1 ? '' : changelog.slice(firstEntry).trim();
  const pending = await readPendingChangesets();

  const lines = [
    '---',
    'title: Releases',
    'description: Every version of Zeno, with its date and what changed.',
    'slug: /releases',
    'custom_edit_url: null',
    'format: md',
    '---',
    '',
    '<!-- Generated by scripts/generate.mjs from CHANGELOG.md and .changeset/. Do not edit. -->',
    '',
    '# Releases',
    '',
    'Every `@usezeno/*` package is released together and shares one version number. This page is built from the changelog in the repository, so it lists exactly what was published. For what a version number promises, see [Versioning and support](/versioning).',
    '',
  ];
  if (!released) {
    lines.push(
      ':::note[Nothing is published yet]',
      '',
      'No version of Zeno is on npm. The packages cannot be installed until the first release below is published.',
      '',
      ':::',
      ''
    );
  }
  if (pending.length > 0) {
    const bump =
      BUMPS[Math.max(...pending.map(entry => BUMPS.indexOf(entry.bump)))];
    lines.push(
      `## Next: ${nextVersion(version, bump)}`,
      '',
      'Not released. These changes are merged and waiting for the next release.',
      ''
    );
    for (const entry of pending) {
      const [first, ...rest] = entry.text.split('\n');
      lines.push(`- ${first}`, ...rest.map(line => `  ${line}`));
    }
    lines.push('');
  }
  if (released) {
    // "## 0.1.0 (2026-11-12)" reads better as a heading with a dash.
    lines.push(
      released.replace(/^## (\S+) \((\d{4}-\d{2}-\d{2})\)$/gm, '## $1 — $2'),
      ''
    );
  } else if (pending.length === 0) {
    lines.push('There are no releases and no changes waiting.', '');
  }
  return {
    page: lines.join('\n'),
    pending: pending.length,
    hasReleases: Boolean(released),
  };
}

// ---------------------------------------------------------------------------
// Examples, and the documentation as plain Markdown for AI coding tools
// ---------------------------------------------------------------------------

const SITE = 'https://usezeno.dev';

/** The commands of src/connect.json, as the Connect component shows them. */
async function readConnect() {
  const { clients } = await readJson(join(app, 'src/connect.json'));
  return clients
    .map(
      ({ label, how, language, code }) =>
        `**${label}.** ${how}\n\n\`\`\`${language}\n${code}\n\`\`\``
    )
    .join('\n\n');
}

async function readExamples() {
  const dir = join(app, 'examples/sign-up');
  const examples = {};
  for (const file of (await readdir(dir)).sort()) {
    examples[file] = (await readFile(join(dir, file), 'utf8')).trim();
  }
  return examples;
}

/** Reads one `key: value` line of front matter, with or without quotes. */
const frontMatter = (head, key) =>
  new RegExp(`^${key}: (.*)$`, 'm')
    .exec(head)?.[1]
    .replace(/^'(.*)'$/, '$1')
    .replaceAll("''", "'");

/** A page of the site as Markdown: live examples become code blocks. */
function toMarkdown(body, examples, connect) {
  // Code blocks can hold imports and tags of their own, so set them aside.
  const blocks = [];
  const hold = block => `\uE000${blocks.push(block) - 1}\uE000`;
  const fence = (language, code) =>
    hold(`\`\`\`${language}\n${code.trim()}\n\`\`\``);
  return body
    .replace(/^```[\s\S]*?^```$/gm, hold)
    .replace(/<Live\b[\s\S]*?html=\{`([\s\S]*?)`\}[\s\S]*?\/>/g, (_, html) =>
      fence('html', html)
    )
    .replace(/<Live html=\{examples\['([^']+)'\]\} \/>/g, (_, file) =>
      fence('html', examples[file])
    )
    .replace(
      /<CodeBlock language="(\w+)"[^>]*>\s*\{examples\['([^']+)'\]\}\s*<\/CodeBlock>/g,
      (_, language, file) => `**${file}**\n\n${fence(language, examples[file])}`
    )
    .replace(/^<Connect \/>$/gm, () => hold(connect))
    .replace(/^import .*$/gm, '')
    .replace(/^export const [\s\S]*?^};$/gm, '')
    .replace(/^\s*<\/?[A-Z][^>]*>\s*$/gm, '')
    .replace(/\]\((?:\.\.?\/)*([\w/-]+)\.mdx?(#[\w-]+)?\)/g, `](${SITE}/$1$2)`)
    .replace(/\]\(\//g, `](${SITE}/`)
    .replace(/\uE000(\d+)\uE000/g, (_, index) => blocks[Number(index)])
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Pages about the project, not about using it.
const NOT_FOR_TOOLS = ['releases.md', 'building.md', 'contributing.md'];

async function readPages(examples, connect) {
  const docs = join(app, 'docs');
  const pages = [];
  for (const file of (await readdir(docs, { recursive: true })).sort()) {
    if (!/\.mdx?$/.test(file) || NOT_FOR_TOOLS.includes(basename(file))) {
      continue;
    }
    const text = await readFile(join(docs, file), 'utf8');
    const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
    const slug = head && frontMatter(head, 'slug');
    const title = head && frontMatter(head, 'title');
    const description = head && frontMatter(head, 'description');
    if (!slug || !title || !description) {
      problems.push(
        `${relative(app, join(docs, file))}: no title, description or slug`
      );
      continue;
    }
    pages.push({
      slug: slug.slice(1),
      title,
      description,
      url: `${SITE}${slug}`,
      markdown: toMarkdown(body, examples, connect),
    });
  }
  return pages;
}

/** Every class the stylesheet has, so that a made-up one can be caught. */
async function readClasses() {
  const css = await readFile(
    join(root, 'packages/styles/dist/css/zeno.css'),
    'utf8'
  );
  return [
    ...new Set([...css.matchAll(/\.(zeno-[a-z-]+)/g)].map(match => match[1])),
  ].sort();
}

const RULES = `- Write native HTML and add one Zeno class to each part. There are no components to import.
- Choose the look with data attributes, such as data-variant="outline". Never invent a class or an attribute: use the ones on the part's page.
- States come from the element: disabled, checked, aria-invalid, aria-pressed, aria-busy. There is no class for a state.
- Give every control a label, every icon-only button an aria-label, and link a hint or an error with aria-describedby.
- Use the --zeno-* tokens for your own CSS, by role (--zeno-color-text-secondary), never a hex colour.
- For a dialog, menu, tabs or a custom select, use React Aria with the Zeno classes. Do not write the behaviour by hand.
- Load @usezeno/tokens/css, then @usezeno/styles/css.`;

function llmsPages(pages, version) {
  const intro = `# Zeno

> An open-source design system: design tokens, fonts, icons and one stylesheet for native HTML. Version ${version}, before 1.0, so a minor release can change names.

## Rules

${RULES}
`;
  const list = pages
    .map(page => `- [${page.title}](${page.url}): ${page.description}`)
    .join('\n');
  return {
    short: `${intro}
## Pages

${list}

## Optional

- [Everything in one file](${SITE}/llms-full.txt): the text of every page above.
- [The connector](${SITE}/connect): an MCP server at ${SITE}/mcp that looks parts up and checks markup.
`,
    full: `${intro}\n${pages
      .map(page => `<!-- ${page.url} -->\n\n${page.markdown}`)
      .join('\n\n')}\n`,
  };
}

// ---------------------------------------------------------------------------

async function main() {
  const tokens = await readTokens();
  const addressed = {
    pop: await readAddressedPop(),
    theme: await readAddressedTheme(),
  };
  const version = (await readJson(join(root, 'packages/styles/package.json')))
    .version;
  const releases = await releasesPage(version);
  const examples = await readExamples();
  const pages = await readPages(examples, await readConnect());
  const classes = await readClasses();
  const llms = llmsPages(pages, version);

  if (problems.length > 0) {
    for (const problem of problems) console.error(`  - ${problem}`);
    throw new Error(`${problems.length} problem(s). Nothing was written.`);
  }

  const dataDir = join(app, 'src/generated');
  await rm(dataDir, { recursive: true, force: true });
  await mkdir(dataDir, { recursive: true });

  const write = (path, value) =>
    writeFile(
      path,
      typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`
    );
  await write(join(dataDir, 'tokens.json'), tokens);
  await write(join(dataDir, 'addressed.json'), addressed);

  await write(join(dataDir, 'site.json'), {
    version,
    published: releases.hasReleases,
    repository: REPO,
  });
  await write(join(app, 'docs/releases.md'), releases.page);
  await write(join(dataDir, 'examples.json'), examples);

  const aiDir = join(app, 'static/ai');
  await mkdir(aiDir, { recursive: true });
  await write(
    join(aiDir, 'zeno.json'),
    JSON.stringify({
      version,
      rules: RULES,
      pages,
      classes,
      tokens: [...tokens.base, ...tokens.theme].map(
        ({ variable, value, dark }) => ({ variable, value, dark })
      ),
    })
  );
  await write(join(app, 'static/llms.txt'), llms.short);
  await write(join(app, 'static/llms-full.txt'), llms.full);

  console.log(
    `Docs: ${tokens.base.length + tokens.theme.length} tokens, ` +
      `${releases.pending} change(s) waiting for release.`
  );
}

await main();
