---
title: Contributing
description: How to build Zeno, make a change and get it released.
slug: /contributing
---

# Contributing

Zeno is developed in one repository,
[github.com/cipherlabs-hq/zeno](https://github.com/cipherlabs-hq/zeno). Bug
reports and pull requests are welcome. For anything larger than a fix, open an
issue first so the change can be agreed before you write it.

## Set up

You need Node.js 22.12 or newer and pnpm 10. [Building](./building.md) has the
commands for building and testing.

## Make a change

1. A part of the stylesheet is one file, `packages/styles/src/parts/<part>.scss`,
   written with the mixins in `packages/styles/src/helpers/`. Read every
   colour and size from a `--zeno-*` token: no Sass variable for a token, and
   no colour of your own. Tokens are in `packages/tokens/src/tokens/`.
2. Add the part to the fixtures in
   `packages/styles/test/browser/fixtures.ts`. The tests then check it with
   axe-core and take its screenshots. If you changed how a part looks, CI
   fails on the screenshot and keeps what it drew: download the
   `stylesheet-screenshots` artifact, look at it, and commit the new
   reference pictures if the change was meant.
3. If you changed what a part does or takes, update its page in
   `apps/zeno-docs/docs/styles/`.
4. Describe the change for the changelog:

   ```bash
   pnpm changeset
   ```

   Choose `patch` for a fix and `minor` for anything new or breaking while
   Zeno is below 1.0. Write one or two plain sentences for the people who use
   the packages.

5. Run the checks that CI runs:

   ```bash
   pnpm build
   pnpm test
   pnpm typecheck
   pnpm lint
   pnpm format:check
   pnpm docs:build
   ```

## How a release happens

Merged changesets collect in a "Version packages" pull request. Merging that
pull request publishes every package with the same new version and adds the
entry to the [Releases](/releases) page. See
[Versioning and support](./versioning.mdx) for what a version promises.

## Security

Do not report a security issue in a public issue or pull request. See
[Report a security issue](./versioning.mdx#report-a-security-issue).
