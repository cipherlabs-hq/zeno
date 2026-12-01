---
'@usezeno/core': minor
'@usezeno/tokens': patch
---

`zeno-checkbox`, `zeno-radio` and `zeno-switch` are on the `--zeno-control-height-*` scale. The box, the radio button and the switch thumb are half the control height (sm, md and lg read `-sm`, `-md` and `-xl`, as fields do), and the switch track is one thumb tall and two wide, plus its spacing. In the default register nothing changes size: 16, 20 and 24px boxes, 36x20, 44x24 and 52x28px switches. In `data-register="app"` they are denser: 14, 16 and 20px boxes, 32x18, 36x20 and 44x24px switches. On a coarse pointer all three take presses over at least 44px (`--zeno-size-target-touch`) around the control and its label, without changing the layout. `--checkbox-size-*`, `--radio-size-*` and `--switch-*-{sm,md,lg}` can still be set to fixed sizes.
