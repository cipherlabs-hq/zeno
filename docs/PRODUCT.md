# Product principles

What Zeno is and how to decide what belongs in it. How it looks is [DESIGN.md](./DESIGN.md).

## What it is

Four things: design tokens, fonts, icons, and a stylesheet that gives native HTML the Zeno look. It
has no components and no behaviour code. The README has the status and the packages.

It is built for React applications, with [React Aria](https://react-aria.adobe.com/) for behaviour.
The stylesheet is plain CSS and works on any HTML.

**Our own applications come first.** Zeno is open to everyone, but when an application Cipher Labs builds
and an outside user need different things, the application wins.

**Not for production until 1.0.** The README's warning stays until then.

## Principles

1. **The look, not the behaviour.** Focus handling, keyboard support and announcements belong to
   the browser or to React Aria. 0.3 removed 53 custom elements, partly because a small project could
   not keep that work up ([the plan](./zeno-0.3-plan.md)). Don't bring it back a piece at a time.
2. **Native HTML first.** One class names the part, data attributes choose the look, and states are
   read from the element, never from a class.
3. **Tokens are the source.** Every colour and size in the stylesheet reads a `--zeno-*` property, live
   in the page. CSS, Swift and Kotlin come from the same JSON files.
4. **The application wins.** Everything is in the `zeno` cascade layer, so an application's own rule
   beats Zeno's without a specificity contest.
5. **Add when an application needs it.** Parts dropped in 0.3 return for a real use, not to fill a
   list.
6. **Say what was checked.** Automated tests only, no screen reader, no claim of conformance. Never
   write more than that ([accessibility](../apps/zeno-docs/docs/accessibility.mdx)).
7. **A break is announced.** Before 1.0 a minor release can break names. The changeset says what
   changed, for the people who use the packages, and how to move.

## Before adding something

- Which application needs it, and what does it do today?
- Can native HTML with an existing class or token do it?
- Does it need script? Then it is a React Aria recipe in the documentation, not code here.
- Is it a new public name? Class names, data attributes, token names, icon names and import paths
  are the public API ([versioning](../apps/zeno-docs/docs/versioning.mdx)).

New packages, new runtime dependencies, removing a public name and going to 1.0 are the maintainer's
decisions. Open an issue first.
