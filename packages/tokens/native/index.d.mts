/** The name of Zeno's own theme, the one with no brand applied: "zeno". */
export declare const ZENO_THEME: 'zeno';
/** The Swift enum and Kotlin object name used when none is given: "Zeno". */
export declare const DEFAULT_TYPE_NAME: 'Zeno';
/** The Kotlin package used when none is given: "zeno.tokens". */
export declare const DEFAULT_KOTLIN_PACKAGE: 'zeno.tokens';

/** A colour with 0-255 channels and 0-1 alpha. */
export interface NativeColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** A colour that has a light and a dark value. */
export interface NativeThemedColor {
  /** The identifier in the generated files, such as `textPrimary`. */
  name: string;
  /** The token name, such as `color.text.primary`. */
  css: string;
  light: NativeColor;
  dark: NativeColor;
}

/**
 * Colours of the application's own, added after Zeno's in `Colors`. Each key
 * is a dotted, kebab-case name ("monogram.sage-bg" becomes `monogramSageBg`).
 * Each value is "#rgb", "#rrggbb" or "rgba(r, g, b, a)". They are written in
 * the order given.
 */
export type ExtraColors = Record<string, { light: string; dark: string }>;

/** Lines for the comment at the top of a file, without the `//`. */
export type NativeHeader = string | readonly string[];

export interface NativeTokenModel {
  version: string;
  /** The brand theme, or null for Zeno's own theme. */
  brand: string | null;
  /** Zeno's `color.*` tokens, with the theme's values: the `Colors` type. */
  semantic: NativeThemedColor[];
  /**
   * The colour groups only this brand has, such as `color.pop`. Each is a
   * type of its own beside `Colors`: `Pop`, with `PopLight` and `PopDark`
   * in Kotlin, and `popLight`, `popDark` and `pop` in Swift.
   */
  groups: {
    name: string;
    type: string;
    css: string;
    colors: NativeThemedColor[];
  }[];
  extra: NativeThemedColor[];
  palette: { name: string; css: string; rgba: NativeColor }[];
  spacing: { name: string; step: string; px: number }[];
  radii: { name: string; px: number }[];
  fontSize: { name: string; px: number }[];
  fontSizeApp: { name: string; px: number }[];
  fontWeight: { name: string; weight: number }[];
  lineHeight: { name: string; ratio: number }[];
  letterSpacing: { name: string; em: number }[];
  fontFamily: { name: string; stack: string[] }[];
  size: { name: string; px: number }[];
  controlHeight: { name: string; px: number }[];
  borderWidth: { name: string; px: number }[];
  focusRing: { name: string; px: number }[];
  opacity: { name: string; value: number }[];
  duration: { name: string; ms: number }[];
  stagger: { name: string; ms: number }[];
  easing: { name: string; curve: [number, number, number, number] }[];
}

export interface NativeModelOptions {
  /** A brand theme, such as "addressed". Leave out, or "zeno", for Zeno's own. */
  brand?: string;
  extraColors?: ExtraColors;
}

export interface NativeTokenOptions extends NativeModelOptions {
  /** The Swift enum and the Kotlin object. Default "Zeno". */
  typeName?: string;
  /** The Swift enum only. */
  swiftTypeName?: string;
  /** The Kotlin object only. */
  kotlinTypeName?: string;
  /** The Kotlin package. Default "zeno.tokens". */
  kotlinPackage?: string;
  /** Replaces the comment at the top of both files, or of each. */
  header?: NativeHeader | { swift?: NativeHeader; kotlin?: NativeHeader };
}

export interface NativeTokenFiles {
  model: NativeTokenModel;
  swift: string;
  kotlin: string;
}

export interface WriteNativeTokenOptions extends NativeTokenOptions {
  /** Where the Swift file goes. Give this, `kotlinPath` or both. */
  swiftPath?: string;
  /** Where the Kotlin file goes. */
  kotlinPath?: string;
  /** Write nothing, and report the files that are stale or missing. */
  check?: boolean;
}

export interface WriteNativeTokenResult extends NativeTokenFiles {
  /** Absolute paths of the files written. */
  written: string[];
  /** Absolute paths of the files that were already up to date. */
  unchanged: string[];
  /** With `check`: absolute paths of the files that differ or are missing. */
  stale: string[];
}

/** The themes that can be generated: "zeno", then every brand theme. */
/** The most argument slots a JVM method can have, `this` included: 255. */
export declare const JVM_MAX_SLOTS: 255;

/**
 * The argument slots the widest method of a Kotlin data class of `count`
 * colours takes. `renderKotlin` throws when a type would pass
 * `JVM_MAX_SLOTS`, because the JVM could not load it.
 */
export declare function kotlinColorSlots(count: number): number;

export declare function listNativeThemes(): string[];

/** Reads this package's built tokens for a theme and builds the model. */
export declare function loadNativeTokenModel(
  options?: NativeModelOptions
): NativeTokenModel;

/** The Swift and Kotlin sources for a theme, as strings. */
export declare function generateNativeTokens(
  options?: NativeTokenOptions
): NativeTokenFiles;

/** Writes the Swift file, the Kotlin file or both, or checks them. */
export declare function writeNativeTokens(
  options: WriteNativeTokenOptions
): WriteNativeTokenResult;

/** The Swift file for a model. */
export declare function renderSwift(
  model: NativeTokenModel,
  options?: { typeName?: string; header?: NativeHeader }
): string;

/** The Kotlin file for a model. */
export declare function renderKotlin(
  model: NativeTokenModel,
  options?: { typeName?: string; packageName?: string; header?: NativeHeader }
): string;

/** Builds the model from sources you load yourself. */
export declare function nativeTokenModel(sources: {
  /** The content of `@usezeno/tokens/tokens.json`. */
  tokens: unknown;
  /** A brand's `themes/<brand>.json`. Leave out for Zeno's own theme. */
  theme?: unknown;
  brand?: string;
  /** The brand's `base.json`: palette steps and base overrides. */
  brandBase?: unknown;
  /** The content of `@usezeno/tokens/registers.css`. */
  registersCss: string;
  version: string;
  extraColors?: ExtraColors;
}): NativeTokenModel;

/** "#rrggbb", "#rgb" or "rgba(r, g, b, a)" as channels. */
export declare function parseColor(value: string): NativeColor;

/** Token path segments as one lowerCamelCase identifier. */
export declare function ident(segments: readonly (string | number)[]): string;

/** The font sizes the app register sets, in px, by size name. */
export declare function appRegisterSizes(css: string): Record<string, number>;
