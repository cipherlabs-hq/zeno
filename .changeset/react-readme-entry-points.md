---
'@usezeno/react': patch
---

README: removed the stale note that importing the package registers every element and that there are no per-component entry points. Each component registers only its own element (and those it renders); `@usezeno/react/<element>` entry points exist, and `@usezeno/core/web-components` registers everything.
