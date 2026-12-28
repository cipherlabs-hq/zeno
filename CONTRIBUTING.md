# Contributing to Zeno

Bug reports and pull requests are welcome. For anything larger than a fix,
open an issue first so the change can be agreed before you write it.

## Your first change

You do not need to know Zeno. Pick an issue labelled
[good first issue](https://github.com/cipherlabs-hq/zeno/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22good%20first%20issue%22)
and say on it that you are taking it. Each one names the files to change and
how to tell that it is done.

These help without any code:

- Try a part with a screen reader, voice control or a magnifier, and tell us
  what happened. Nobody has tested Zeno with one yet.
- Read a page of the documentation and say where you got lost.

```bash
git clone https://github.com/<you>/zeno.git   # your fork
cd zeno
pnpm install && pnpm build
pnpm docs:dev                                 # http://localhost:3000
```

Open the pull request early, as a draft, if you want a second opinion. The
checks on a first pull request may wait for a maintainer to start them. A
maintainer reads every change and merges it. Zeno is kept by a small company,
so an answer can take some days.

## The short version

The full guide is the Contributing page of the site. Its source is
[`apps/zeno-docs/docs/contributing.md`](./apps/zeno-docs/docs/contributing.md).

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
