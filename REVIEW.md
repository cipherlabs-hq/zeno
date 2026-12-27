# What a review looks for

For review agents and people.

## In this order

1. **Correctness.** A state that works in one spelling (`:disabled`) but not in the others
   (`aria-disabled`, React Aria's `data-disabled`). A rule outside the `zeno` layer. A token that
   changes in light but not in dark, or in CSS but not in Swift and Kotlin.
2. **Breaks for people who use it.** A class, data attribute, token, icon name or import path renamed
   or removed without a changeset that says "Breaking" and how to move.
3. **Security** ([`docs/threat-model.md`](./docs/threat-model.md)). Changes to workflows, release
   scripts or package `scripts`; a new dependency; anything private in a public repository.
4. **Scope** ([`docs/PRODUCT.md`](./docs/PRODUCT.md)). Behaviour code, or a component, in a package.
5. **Look** ([`docs/DESIGN.md`](./docs/DESIGN.md)). Labels that wrap, borders where space would do,
   sideways scroll at 390 px, one theme forgotten. New reference screenshots: open them.
6. **Honest words.** A claim about accessibility, browsers or production use that no test supports.
7. **Evidence.** The pull request says what was looked at and what was not. A package change has a
   changeset; a changed part has its page updated. A bug fix has a test that fails without it.

## Leave alone

- Generated files: `pnpm-lock.yaml`, `packages/icons/src/generated/`, `CHANGELOG.md` and the packages'
  changelogs.
- Formatting and lint. CI runs those.
- Naming and style preferences. Praise.
- What the threat model lists as accepted, and the gaps the accessibility page already states.
- Problems that were there before the change, unless the change makes them worse.

## How to report

Only what you checked against the code: the file and line, what breaks, and how to fix it. At most
three minor points. If there is nothing to fix, say that.
