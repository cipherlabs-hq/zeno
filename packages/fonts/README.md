# @usezeno/fonts

The typefaces Zeno's tokens name, self-hosted: `@font-face` stylesheets and
only the woff2 files they use, taken from [Fontsource](https://fontsource.org).
Your bundler (Vite, webpack, Parcel) copies the files into your own build, so
the fonts are served from your app and never from a third-party CDN.

Documentation: [usezeno.dev/get-started](https://usezeno.dev/get-started)

`@usezeno/tokens` holds the font family tokens (`--zeno-font-family-sans`,
`-mono`, `-serif`, `-display`). This package holds the files. Without it, the
tokens fall back to system fonts.

```js
import '@usezeno/fonts/css'; // Jost (variable) and IBM Plex Mono
import '@usezeno/fonts/newsreader.css'; // a display serif, where a theme names one
```

| Import                                 | What it loads                                                                                                               |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `@usezeno/fonts/css`                   | Jost, variable weight 100 to 900, roman and italic; IBM Plex Mono 400 and 500. Latin and Latin Extended. The default faces. |
| `@usezeno/fonts/ibm-plex-sans.css`     | IBM Plex Sans, variable weight 100 to 700, roman and italic. Latin and Latin Extended. The default sans up to 0.6.          |
| `@usezeno/fonts/ibm-plex-serif.css`    | IBM Plex Serif 300, 400 and 400 italic. Latin and Latin Extended.                                                           |
| `@usezeno/fonts/newsreader.css`        | Newsreader roman, variable weight 200 to 800 and optical size 6 to 72. Latin only.                                          |
| `@usezeno/fonts/newsreader-italic.css` | Newsreader italic, the same axes. Latin only. On its own, so only pages that set italic download it.                        |

Every face uses `font-display: swap`, so text shows at once in a fallback font
and swaps when the file arrives.

## Licences

The build scripts are MIT. The fonts are under the SIL Open Font License 1.1.
Each family's licence text ships in `dist/ofl/`.
