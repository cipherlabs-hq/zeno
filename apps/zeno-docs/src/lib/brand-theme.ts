// Works out a Zeno theme from one brand colour, and measures it. Colours move
// in OKLCH, so a shade changes in lightness and keeps its hue.

export type Mode = 'light' | 'dark';

export interface Check {
  what: string;
  foreground: string;
  background: string;
  ratio: number;
  needs: number;
}

export interface BrandTheme {
  /** Values for the theme's tokens, by the name after `--zeno-color-`. */
  tokens: Record<string, string>;
  checks: Check[];
}

type Rgb = [number, number, number];
type Lch = [number, number, number];

// The grounds of Zeno's own theme, which a brand colour has to be read on.
export const GROUNDS = {
  light: {
    page: '#f6f6f4',
    surface: '#ffffff',
    subtle: '#ecebe8',
    muted: '#e2e1dd',
  },
  dark: {
    page: '#121314',
    surface: '#1a1b1d',
    subtle: '#232427',
    muted: '#2c2d30',
  },
} as const;

const WHITE = '#ffffff';
const INK = '#121314';
const TEXT = 4.5;
const SHAPE = 3;

export function parseHex(value: string): string | null {
  const text = value.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(text)) return `#${text}`;
  if (/^[0-9a-f]{3}$/.test(text)) {
    return `#${[...text].map(digit => digit + digit).join('')}`;
  }
  return null;
}

const toRgb = (hex: string): Rgb =>
  [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb;

const toHex = (rgb: Rgb): string =>
  `#${rgb
    .map(channel =>
      Math.round(Math.min(1, Math.max(0, channel)) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;

const linear = (c: number): number =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gamma = (c: number): number =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;

function toLch(hex: string): Lch {
  const [r, g, b] = toRgb(hex).map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(a, bb),
    Math.atan2(bb, a),
  ];
}

function lchToRgb([L, C, h]: Lch): Rgb {
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** The colour at this lightness, with as much of its chroma as a screen has. */
function atLightness([, C, h]: Lch, L: number): string {
  for (let share = 1; share > 0; share -= 0.02) {
    const rgb = lchToRgb([L, C * share, h]);
    if (rgb.every(c => c >= -0.001 && c <= 1.001)) return toHex(rgb);
  }
  return toHex(lchToRgb([L, 0, h]));
}

function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(one: string, other: string): number {
  const [light, dark] = [luminance(one), luminance(other)].sort(
    (x, y) => y - x
  );
  return (light + 0.05) / (dark + 0.05);
}

const mix = (top: string, share: number, bottom: string): string => {
  const [over, under] = [toRgb(top), toRgb(bottom)];
  return toHex(
    over.map((c, index) => c * share + under[index] * (1 - share)) as Rgb
  );
};

/** The label colour that reads better on this fill. */
const labelOn = (fill: string): string =>
  contrast(WHITE, fill) >= contrast(INK, fill) ? WHITE : INK;

function build(brand: string, solid: string, mode: Mode): BrandTheme {
  const ground = GROUNDS[mode];
  const lch = toLch(solid);
  const label = labelOn(solid);
  // Hover and press move away from the label, so its contrast only grows.
  const away = label === WHITE ? -1 : 1;
  const step = (by: number): string =>
    atLightness(lch, Math.min(0.99, Math.max(0.05, lch[0] + away * by)));
  const hover = step(0.05);
  const active = step(0.1);
  const subtle = mix(brand, mode === 'light' ? 0.1 : 0.16, ground.surface);
  const subtleHover = mix(
    brand,
    mode === 'light' ? 0.16 : 0.24,
    ground.surface
  );

  const tokens = {
    'accent-solid': solid,
    'accent-solid-hover': hover,
    'accent-solid-active': active,
    'accent-on-solid': label,
    'accent-subtle': subtle,
    'accent-subtle-hover': subtleHover,
    'accent-border': solid,
    'accent-text': solid,
    'link-default': solid,
    'link-hover': solid,
    'link-active': solid,
    'focus-ring': solid,
    'background-selected': subtle,
  };

  const check = (
    what: string,
    foreground: string,
    backgrounds: string[],
    needs: number
  ): Check => {
    const [background] = [...backgrounds].sort(
      (x, y) => contrast(foreground, x) - contrast(foreground, y)
    );
    return {
      what,
      foreground,
      background,
      needs,
      ratio: contrast(foreground, background),
    };
  };
  const grounds = [ground.page, ground.surface, ground.subtle];
  return {
    tokens,
    checks: [
      check('Button label', label, [solid, hover, active], TEXT),
      check('Links and coloured text', solid, grounds, TEXT),
      check('Text on a selected item', solid, [subtle, subtleHover], TEXT),
      check(
        'Outlines and focus ring',
        solid,
        [...grounds, ground.muted],
        SHAPE
      ),
    ],
  };
}

export const passes = (theme: BrandTheme): boolean =>
  theme.checks.every(check => check.ratio >= check.needs);

/** The brand colour as it was given. */
export const exactTheme = (brand: string, mode: Mode): BrandTheme =>
  build(brand, brand, mode);

/** The nearest shade of the brand colour that passes every check. */
export function readableTheme(brand: string, mode: Mode): BrandTheme {
  const exact = exactTheme(brand, mode);
  if (passes(exact)) return exact;
  const lch = toLch(brand);
  const towards = mode === 'light' ? -1 : 1;
  for (let moved = 0.005; moved < 1; moved += 0.005) {
    const L = lch[0] + towards * moved;
    if (L <= 0 || L >= 1) break;
    const theme = build(brand, atLightness(lch, L), mode);
    if (passes(theme)) return theme;
  }
  // Black on light and white on dark always pass.
  return build(brand, mode === 'light' ? INK : WHITE, mode);
}

const block = (tokens: Record<string, string>, indent: string): string =>
  Object.entries(tokens)
    .map(([name, value]) => `${indent}--zeno-color-${name}: ${value};`)
    .join('\n');

/** A stylesheet to load after `@usezeno/tokens/css`. */
export function themeCss(light: BrandTheme, dark: BrandTheme): string {
  return `:root,
[data-theme='light'] {
${block(light.tokens, '  ')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${block(dark.tokens, '    ')}
  }
}

[data-theme='dark'] {
${block(dark.tokens, '  ')}
}
`;
}
