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

New here? Start with an issue labelled
[good first issue](https://github.com/cipherlabs-hq/zeno/issues?q=is%3Aissue%20state%3Aopen%20label%3A%22good%20first%20issue%22).
Each one names the files to change and how to tell that it is done.

## Set up

You need Node.js 22.12 or newer and pnpm 10. [Building](./building.md) has the
commands for building and testing.

## When an app needs something

Zeno grows from the applications built on it. Before an app draws a control
of its own, go down this list and stop at the first line that fits:

1. **Zeno has the part.** Use its class. A page that styles its own
   `<select>` or button is a bug in that app.
2. **Only the look differs.** Colours, radii, type and shadows belong in a
   [brand theme](./tokens.mdx#brand-themes). Set the size of one control with
   the part's custom properties, such as `--zeno-input-height`.
3. **The part is wrong, or lacks a state or a variant.** Change it here, so
   that every app gets the fix. The app may carry a small override until the
   release, with a comment that names the version that removes it.
4. **It is a new part or icon.** Add it here when it is general: a second
   app could use it as it is, without knowing what the first app is about.
5. **It belongs to one product.** Keep it in that app, built from Zeno's
   tokens. When a second app needs it, move it here.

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
