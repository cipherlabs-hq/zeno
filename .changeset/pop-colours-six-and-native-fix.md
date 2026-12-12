---
'@usezeno/tokens': minor
---

**Breaking, for anyone who used 0.4.0's Addressed pop colours.** Two things change.

**The Kotlin file for the Addressed theme in 0.4.0 could not be loaded.** `Zeno.Colors` had 191 colours, more than a JVM constructor can take, so an Android app failed with `ClassFormatError` when it first read a token. The pop colours are now in types of their own, in Kotlin and in Swift, and `Colors` has the same 83 names as Zeno's own theme again. Kotlin: `Zeno.PopLight.peacockSubtle` and `Zeno.PopDark` (was `Zeno.Light.popPeacockSubtle`), `Zeno.CategoryLight.c1Subtle` and `Zeno.CategoryDark` (was `Zeno.Light.category1Subtle`). Swift: `Zeno.pop.peacockSubtle`, `Zeno.popLight`, `Zeno.popDark`, `Zeno.category.c1Subtle`, `Zeno.categoryLight`, `Zeno.categoryDark` (was `Zeno.color.popPeacockSubtle` and `Zeno.color.category1Subtle`). The Swift names change with the Kotlin ones so both apps read the tokens the same way. The generator now stops with a message before it writes a Kotlin class the JVM cannot load: one type holds at most 124 colours, so `Colors` has room for 41 `extraColors`.

**Three pop colours and five places in the series were removed.** `berry`, `coral` and `airmailRed` are gone: `palette.berry`, `palette.coral`, `palette.airmailRed` and their `color.pop.*` tokens. The series is now four, `color.category.1` to `.4`, in this order: peacock, plum, wisteria, airmail blue. `color.category.5` to `.9` are gone, and `.1` to `.4` point at different colours than in 0.4.0. `marigold` and `fern` keep their ramps and `color.pop.marigold` and `color.pop.fern`, outside the series, for use with care. The hex values of the six that remain are unchanged. Zeno's own theme, its CSS and its native files are unchanged.
