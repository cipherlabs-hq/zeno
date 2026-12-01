# @usezeno/composables

## 0.2.0

### Patch Changes

- Updated dependencies [5040b1c]
- Updated dependencies [2861243]
- Updated dependencies [ea15357]
- Updated dependencies [77491e9]
- Updated dependencies [a080257]
- Updated dependencies [f340602]
- Updated dependencies [1804616]
  - @usezeno/core@0.2.0

## 0.1.0

### Minor Changes

- bdc6a93: First public pre-release of Zeno: 39 Lit elements in `@usezeno/core`, design tokens for light and dark themes in `@usezeno/tokens`, and bindings for React, Vue and Svelte. The API can still change in any 0.x minor release.
- 2a1c0d2: Motion tokens retuned to one scale: durations 0, 100, 160, 240, 320, 480 and 700ms (`instant` to `2xl`), and named curves `out` (the default), `out-strong` (entrances), `in` (exits), `in-out`, `sheet` and `celebrate` (the only overshoot). The older easing names stay as aliases. New: `--zeno-motion-stagger-sm`/`-md`, `--zeno-motion-travel` and `--zeno-motion-loop`. Reduced motion follows the system and can be forced with `data-motion="reduce"` or `data-motion="full"`, like `data-theme`: durations over 120ms drop to 120ms, travel goes to 0 and loops pause. `@usezeno/core` exports `prefersReducedMotion(node)` and `motionDuration(element, step)`, which follow the same rules. `MotionDuration` is now `0 | 100 | 160 | 240 | 320 | 480 | 700`.

### Patch Changes

- Updated dependencies [3afca37]
- Updated dependencies [bdc6a93]
- Updated dependencies [70b0d97]
- Updated dependencies [2a1c0d2]
- Updated dependencies [2a1c0d2]
- Updated dependencies [c24acfb]
- Updated dependencies [20cd29a]
  - @usezeno/core@0.1.0
