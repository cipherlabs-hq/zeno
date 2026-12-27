---
name: verify
description: Use before saying any Zeno change works, and before marking a PR ready - serves the documentation site, looks at the change from 390 to 1440 px in light and dark, then runs the matching tests. Covers tokens, the stylesheet, fonts, icons and the site.
---

# Verify a change

Tests passing is not the check. Look at the thing you changed, then run the tests.

## 1. Serve it

```bash
pnpm install
pnpm build                  # the site reads the packages' dist, so build first
pnpm docs:dev --no-open     # http://localhost:3000
```

If port 3000 is taken, find out whose server it is. Don't look at another checkout's site by mistake;
add `--port 3001` instead.

After a change in `packages/`, run `pnpm build` again and reload. Stop the server when you finish.

## 2. Look at it

Each part has a page under `/styles` (`/styles/button`, `/styles/field`). Tokens are at `/tokens`,
icons at `/icons`, brand themes on their own pages.

Take 390, 768, 1024 and 1440 px, each in light and dark, and look at every picture:

```bash
pnpm --filter @usezeno/styles exec playwright screenshot \
  --viewport-size=390,900 --color-scheme=dark --full-page --wait-for-timeout=1500 \
  http://localhost:3000/styles/button /tmp/button-390-dark.png
```

The first run on a machine needs
`pnpm --filter @usezeno/styles exec playwright install chromium firefox webkit`.

- No sideways scroll. Labels on buttons, chips, tabs and navigation stay on one line.
- Then use it in a browser: hover, press, Tab to it, disabled, invalid, open. A state must look the
  same in native HTML and in the React Aria example on the page.
- Try a long label, an empty value and a narrow container.
- Changed a token? Look at several parts and at each brand theme, not only the part you had in mind.
- Changed the site's shell? Check the footer credit in both themes ([`docs/DESIGN.md`](../../../docs/DESIGN.md)).

## 3. Run the tests for what you touched

| Touched                              | Run                                                                                                |
| ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `packages/tokens`                    | `pnpm --filter @usezeno/tokens test`, then the stylesheet's tests                                  |
| `packages/styles`                    | `pnpm --filter @usezeno/styles test` (Chromium, Firefox and WebKit, with axe-core)                 |
| `packages/icons`, `packages/fonts`   | `pnpm --filter @usezeno/icons test`, `pnpm --filter @usezeno/fonts test`                           |
| `apps/zeno-docs`                     | `pnpm docs:build` (also checks the built pages against `_headers`)                                 |
| `exports`, `files` or a build script | `pnpm release:check --keep <empty dir>`, then `node scripts/try-install.mjs --tarballs <that dir>` |

These read built output, so run `pnpm build` first. Before the PR is ready, run the whole list in
[CONTRIBUTING.md](../../../CONTRIBUTING.md).

**Screenshot tests are skipped on a Mac and on Windows.** The references are Linux ones, drawn by CI.
A local pass says nothing about them. If CI fails on one, open its `stylesheet-screenshots` artifact,
look at each picture, and commit the new reference only if the change was meant.

## 4. Report

Say what you looked at, at which widths and themes, what you ran, and what you did not check. No
screen reader is part of these checks, so never write that a part is accessible or conforms to a
standard. Merging to `main` deploys the site and can publish to npm: leave the merge to a maintainer.
