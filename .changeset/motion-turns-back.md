---
'@usezeno/styles': minor
'@usezeno/tokens': patch
---

Motion that follows the person. Nothing to change in your code, unless it names one of the keyframes below.

- Popovers, menus, tooltips, modals and sheets are CSS transitions instead of keyframes. One that is closed
  while it is still opening turns back from where it is, where it used to jump to fully open first.
- A native `<dialog class="zeno-modal">` now arrives the way React Aria's `Modal` does, in a browser with
  `@starting-style`. It still closes at once.
- A toast at the top of the screen arrives from the top. It used to rise, as if it came from below.
- On a touch screen, a native button, field, checkbox, link or table row no longer keeps its hover look
  after a tap. The Sass helper `zeno.hover` does the same for your own parts.
- The keyframes `zeno-fade-in`, `zeno-rise-in`, `zeno-slide-in` and `zeno-pop-in` are gone.
- The descriptions of the motion tokens say what the stylesheet does with each. No value changed.
