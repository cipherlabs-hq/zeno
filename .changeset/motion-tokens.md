---
'@usezeno/tokens': minor
'@usezeno/core': minor
'@usezeno/composables': minor
---

Motion tokens retuned to one scale: durations 0, 100, 160, 240, 320, 480 and 700ms (`instant` to `2xl`), and named curves `out` (the default), `out-strong` (entrances), `in` (exits), `in-out`, `sheet` and `celebrate` (the only overshoot). The older easing names stay as aliases. New: `--zeno-motion-stagger-sm`/`-md`, `--zeno-motion-travel` and `--zeno-motion-loop`. Reduced motion follows the system and can be forced with `data-motion="reduce"` or `data-motion="full"`, like `data-theme`: durations over 120ms drop to 120ms, travel goes to 0 and loops pause. `@usezeno/core` exports `prefersReducedMotion(node)` and `motionDuration(element, step)`, which follow the same rules. `MotionDuration` is now `0 | 100 | 160 | 240 | 320 | 480 | 700`.
