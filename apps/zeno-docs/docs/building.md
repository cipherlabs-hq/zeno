---
title: Building
description: Build and test the Zeno packages from the repository.
slug: /building
---

# Building

You need Node.js 22.12 or newer and pnpm 10.

```bash
pnpm install
pnpm --filter @usezeno/styles exec playwright install chromium firefox webkit   # once: the browsers the tests run in
pnpm build       # build every package, in dependency order
pnpm test        # run every package's tests
pnpm typecheck   # type-check every package
pnpm lint        # ESLint, no warnings allowed
```

To work on one package, run its script through pnpm's filter:

```bash
pnpm --filter @usezeno/styles test
pnpm --filter @usezeno/docs start
```

The packages are `tokens`, `fonts`, `icons` and `styles`. `pnpm build`
handles the order for you.

## Tests

- **Tokens:** the build output, the contrast of a list of colour pairs in
  both themes, the registers, the Tailwind mapping and the native token
  files, with Node's test runner.
- **Icons:** the generated files and the React components, with Node's test
  runner.
- **Stylesheet:** Vitest starts headless Chromium, Firefox and WebKit through
  Playwright. Every part is drawn on native HTML, checked with axe-core in
  the light and the dark theme, and compared with a reference screenshot.
  Other tests check that the spellings of a state look the same, and render
  React Aria's components with Zeno's classes. A test in Node reads the
  compiled CSS and fails on a rule outside the `zeno` layer, a token that
  does not exist or a colour literal.

The reference screenshots are Linux ones, drawn by CI, because text is drawn
differently on each operating system. On a Mac or on Windows the screenshot
tests are skipped and everything else runs.

## This site

The site is a Docusaurus app in `apps/zeno-docs`. Before it starts or builds,
`apps/zeno-docs/scripts/generate.mjs` writes the token tables and the
Releases page from the code and the changelog, so those cannot drift. None
of that output is committed.

```bash
pnpm docs:build   # build the packages, generate, and write apps/zeno-docs/build
pnpm docs:dev     # generate and serve with live reload (run pnpm build once first)
```

The stylesheet pages are hand-written, in `apps/zeno-docs/docs/styles/`.
Their live examples are native HTML drawn by the built stylesheet.
