import { icons, type IconName } from './generated/registry.js';

export interface SvgOptions {
  /** Width and height in px. Default 24. */
  size?: number;
  /** Fill the accent area with `var(--zeno-icon-accent)`. */
  active?: boolean;
  /** An accessible name. Without one the icon is hidden from assistive tech. */
  label?: string;
}

/** The SVG attributes every icon shares. */
export const SVG_ATTRIBUTES = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.5',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const;

/** The accent fill: the theme accent at 35%, so it reads in light and dark. Override with --zeno-icon-accent. */
export const ACCENT_FILL =
  'var(--zeno-icon-accent, color-mix(in srgb, var(--zeno-color-accent-solid, currentColor) 35%, transparent))';

/** Inner markup with the accent area filled. */
export function activeMarkup(markup: string): string {
  return markup.replaceAll('class="a"', `class="a" fill="${ACCENT_FILL}"`);
}

const escape = (s: string) =>
  s.replace(
    /[&<>"]/g,
    c => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[c]};`
  );

/** A complete `<svg>` string for one icon: for server templates, emails or canvas. */
export function svgFor(name: IconName, options: SvgOptions = {}): string {
  const { size = 24, active = false, label } = options;
  const inner = active ? activeMarkup(icons[name]) : icons[name];
  const attrs = Object.entries(SVG_ATTRIBUTES)
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');
  const a11y = label
    ? `role="img" aria-label="${escape(label)}"`
    : 'aria-hidden="true" focusable="false"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ${attrs} ${a11y}>${inner}</svg>`;
}
