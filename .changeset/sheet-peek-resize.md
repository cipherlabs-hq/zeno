---
'@usezeno/core': patch
---

`zeno-sheet` with `peek` now follows the window while open: crossing 40rem turns the side panel into a modal bottom sheet, or back, without closing it and without sending `open` or `close`. Focus inside the sheet stays on the same element; if the page had focus when the panel becomes modal, focus moves into the sheet. The swap does not replay the entrance.
