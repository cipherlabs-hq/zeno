---
'@usezeno/tokens': minor
---

Token files for native apps. The build now writes the tokens as a Swift file for SwiftUI and a Kotlin file for Jetpack Compose, one pair for Zeno's own theme and one per brand theme: `dist/native/zeno/ZenoTokens.swift`, `dist/native/zeno/ZenoTokens.kt`, and the same under `dist/native/addressed/` (exported as `@usezeno/tokens/native/*`). Each holds one type, `Zeno`, with the colours in light and dark, the palette steps, spacing, radius, type (with the app register's sizes), sizes, control heights, border widths, the focus ring, opacity and motion.

An application that wants its own file location, Kotlin package or type name generates its own copy: the new `zeno-tokens-native` command takes `--brand`, `--swift`, `--kotlin`, `--kotlin-package`, `--type-name` and `--extra-colors`, and `--check` fails when the files on disk are stale. `@usezeno/tokens/native` exports the same as functions with types (`generateNativeTokens`, `writeNativeTokens`). `extraColors` adds an application's own light and dark colour pairs to `Colors`.

Left out on purpose: shadows, z-index, breakpoints, `motion.travel` and `motion.loop`, `size.measure` and the older easing aliases. The Tokens page has the options.
