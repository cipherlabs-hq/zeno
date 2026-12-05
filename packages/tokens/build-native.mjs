// Writes the tokens for native apps, with the generator in native/index.mjs.
// Runs after build.mjs and build-themes.mjs, whose files it reads.
//
//   dist/native/zeno/ZenoTokens.swift      Zeno's own theme, for SwiftUI
//   dist/native/zeno/ZenoTokens.kt         Zeno's own theme, for Jetpack Compose
//   dist/native/<brand>/ZenoTokens.swift   one pair per brand theme
//   dist/native/<brand>/ZenoTokens.kt

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listNativeThemes, writeNativeTokens } from './native/index.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const themes = listNativeThemes();

for (const theme of themes) {
  const dir = resolve(root, 'dist/native', theme);
  writeNativeTokens({
    brand: theme,
    swiftPath: resolve(dir, 'ZenoTokens.swift'),
    kotlinPath: resolve(dir, 'ZenoTokens.kt'),
  });
}
console.log(
  `@usezeno/tokens: native tokens (Swift, Kotlin) for ${themes.join(', ')}`
);
