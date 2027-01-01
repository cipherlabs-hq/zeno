# Design principles

The short version. The tokens and the pages listed below are the detail, and win if this disagrees.

1. **Quiet by default.** Charcoal and silver neutrals, one deep tan accent, one typeface (Jost; IBM
   Plex Mono for code), 6 px controls. A brand theme changes token values, never the names.
2. **Roles, not colours.** Use the token for the job (`color.accent.solid`, `color.text.secondary`),
   not a palette step and not a literal. A test fails on a colour literal.
3. **Few borders.** Separate things with space, a soft fill or type. Keep a line for a control's edge,
   focus, selection or a table row. This holds for the site and the examples now. The stylesheet's cards
   and outlines keep their lines until the next theme change.
4. **Labels stay on one line.** Buttons, chips, tabs and navigation never wrap. Shorten the label or
   change the layout.
5. **Light and dark are equal.** Look at both. A brand theme with no `dark.json` is light only, on
   purpose.
6. **Readable by everyone.** 4.5:1 for text, 3:1 for control edges and focus rings, 44 px targets on a
   touch screen, a visible keyboard focus, reduced motion respected.
7. **Real photos of people.** Never AI-made people, on the site or in an example. (The portrait of
   Zeno, a dog, is generated, and [its credits](../apps/zeno-docs/static/img/CREDITS.md) say so. Any
   other generated picture needs the same line.)
8. **Motion explains.** See below. Most things do not need any.
9. **Plain words.** Say what a part does and what it does not do. Example data is made up.

## Motion

- Ask first whether it should move at all. What people do all day (hover, arrow keys, typing) answers at
  once. Motion is for showing what changed or where something came from.
- It starts fast: `easing.out` or `easing.outStrong` for what arrives and what leaves, never a slow start.
  It leaves faster than it arrived.
- It comes from where it belongs: a popover from its button, a sheet from its edge, a toast from the edge
  its stack is on.
- What can be reversed halfway (an overlay, a switch) uses a transition, so that it turns back from where
  it is. Keyframes are for what runs once or loops.
- Only `transform` and `opacity` move. Multiply every distance by `motion.travel`, so that reduced motion
  leaves a plain fade.
- `:hover` counts only where the pointer can hover (the `hover` mixin does this). A touch screen leaves it
  on after a tap.
- On the site, no section fades in as you scroll, and no card lifts under the pointer.

## The footer

The site's footer says "Built with [omega] by Cipher Labs", with "Cipher Labs" linking to
<https://thecipherlabs.com>. The omega is at text height, purple (`#632f84`) on a light background and
white on a dark one. No other mark goes there.

## Where the detail is

| For                                                          | Read                                                    |
| ------------------------------------------------------------ | ------------------------------------------------------- |
| Token names, roles, registers and brand themes               | [`tokens.mdx`](../apps/zeno-docs/docs/tokens.mdx)       |
| Each part: the HTML, the options, what the class does not do | [`docs/styles/`](../apps/zeno-docs/docs/styles)         |
| The class contract and why                                   | [`zeno-0.3-plan.md`](./zeno-0.3-plan.md)                |
| The mark and the portrait                                    | [`CREDITS.md`](../apps/zeno-docs/static/img/CREDITS.md) |
