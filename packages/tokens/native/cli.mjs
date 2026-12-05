#!/usr/bin/env node
// zeno-tokens-native: writes the Zeno tokens as a Swift file, a Kotlin file
// or both, where an application keeps them.
//
//   zeno-tokens-native --brand addressed \
//     --swift ios/App/ZenoTokens.swift \
//     --kotlin android/app/src/main/kotlin/com/example/ui/ZenoTokens.kt \
//     --kotlin-package com.example.ui
//
// Add --check in CI: nothing is written, and the command fails when a file on
// disk is not what would be generated.

import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import process from 'node:process';
import { parseArgs } from 'node:util';
import {
  DEFAULT_KOTLIN_PACKAGE,
  DEFAULT_TYPE_NAME,
  listNativeThemes,
  writeNativeTokens,
} from './index.mjs';

const USAGE = `Usage: zeno-tokens-native [options]

Writes the Zeno design tokens for SwiftUI and Jetpack Compose.

  --swift <file>            where to write the Swift file
  --kotlin <file>           where to write the Kotlin file
  --brand <name>            the theme: ${listNativeThemes().join(', ')} (default: zeno)
  --kotlin-package <name>   the Kotlin package (default: ${DEFAULT_KOTLIN_PACKAGE})
  --type-name <name>        the Swift enum and Kotlin object (default: ${DEFAULT_TYPE_NAME})
  --swift-type-name <name>  the Swift enum only
  --kotlin-type-name <name> the Kotlin object only
  --extra-colors <file>     a JSON file of colours to add:
                            { "group.name": { "light": "#rrggbb", "dark": "#rrggbb" } }
  --check                   write nothing; fail when a file is stale or missing
  --help                    show this text

Give --swift, --kotlin or both.
`;

function fail(message) {
  console.error(`zeno-tokens-native: ${message}\n\n${USAGE}`);
  process.exit(2);
}

let values;
try {
  ({ values } = parseArgs({
    options: {
      swift: { type: 'string' },
      kotlin: { type: 'string' },
      brand: { type: 'string' },
      'kotlin-package': { type: 'string' },
      'type-name': { type: 'string' },
      'swift-type-name': { type: 'string' },
      'kotlin-type-name': { type: 'string' },
      'extra-colors': { type: 'string' },
      check: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }));
} catch (error) {
  fail(error.message);
}

if (values.help) {
  console.log(USAGE);
  process.exit(0);
}
if (!values.swift && !values.kotlin) fail('give --swift, --kotlin or both');

let result;
try {
  result = writeNativeTokens({
    swiftPath: values.swift,
    kotlinPath: values.kotlin,
    brand: values.brand,
    kotlinPackage: values['kotlin-package'],
    typeName: values['type-name'],
    swiftTypeName: values['swift-type-name'],
    kotlinTypeName: values['kotlin-type-name'],
    extraColors: values['extra-colors']
      ? JSON.parse(readFileSync(values['extra-colors'], 'utf8'))
      : undefined,
    check: values.check,
  });
} catch (error) {
  console.error(`zeno-tokens-native: ${error.message}`);
  process.exit(2);
}

const here = file => relative(process.cwd(), file) || file;
const { model } = result;
const summary =
  `@usezeno/tokens ${model.version} (${model.brand ?? 'zeno'}): ` +
  `${model.semantic.length} colours, ${model.extra.length} extra colours, ` +
  `${model.palette.length} palette steps`;

if (values.check) {
  if (result.stale.length > 0) {
    console.error(
      `Native token files are stale: ${result.stale.map(here).join(', ')}. ` +
        'Run the same command without --check and commit the result.'
    );
    process.exit(1);
  }
  console.log(`Checked native tokens from ${summary}.`);
} else {
  console.log(
    `Wrote native tokens from ${summary}: ` +
      `${result.written.length} written, ${result.unchanged.length} unchanged.`
  );
}
