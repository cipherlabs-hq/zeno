# Contributing to Zeno

Bug reports and pull requests are welcome. For anything larger than a fix,
open an issue first so the change can be agreed before you write it.

The full guide is the Contributing page of the site. Its source is
[`apps/zeno-docs/docs/contributing.md`](./apps/zeno-docs/docs/contributing.md).
The short version:

1. You need Node.js 22.12 or newer and pnpm 10.

   ```bash
   pnpm install
   pnpm build
   ```

2. The stylesheet is in `packages/styles/src/`: one SCSS file per part in
   `parts/`, written with the mixins in `helpers/`. Tokens are in
   `packages/tokens/src/tokens/`. Every colour and size in the stylesheet is
   read from a token.
3. Add or update the part in `packages/styles/test/browser/fixtures.ts`, and
   a test in `packages/styles/test/browser/` when it does something new.
4. If the change affects what a part takes or does, update its page in
   `apps/zeno-docs/docs/styles/`.
5. Add a changeset with `pnpm changeset`: `patch` for a fix, `minor` for
   anything new or breaking while Zeno is below 1.0.
6. Run what CI runs:

   ```bash
   pnpm format:check
   pnpm lint
   pnpm build
   pnpm typecheck
   pnpm test
   pnpm release:check
   pnpm docs:build
   ```

   The browser tests need the browsers once:
   `pnpm --filter @usezeno/styles exec playwright install chromium firefox webkit`.

Commits and pull requests are in plain English and say what changed and why.

Security problems are not reported in public. See [SECURITY.md](./SECURITY.md).

How a release is made is in [docs/releasing.md](./docs/releasing.md).
