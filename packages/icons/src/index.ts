/**
 * @usezeno/icons: the postal icon set.
 *
 * Drawn by hand on a 24px grid with a 1.5px round stroke, for 16–24px. Each icon
 * is `currentColor` line art; most have one accent area (`class="a"`: the
 * envelope body, the calendar page, the speech bubble) that fills when the icon
 * is marked active.
 *
 * - `@usezeno/icons` names and markup (no side effects)
 * - `@usezeno/icons/element` registers `<zeno-icon>` (and `<zeno-postal-icon>`, its
 *   deprecated 0.1 name)
 * - `@usezeno/icons/zeno-icon` the element class, without registering it
 * - `@usezeno/icons/react` React components, one per icon, plus `<Icon name>`
 * - `@usezeno/icons/sprite.svg` and `@usezeno/icons/svg/<name>.svg` for anything else
 * - `@usezeno/icons/lucide-map` the lucide name each icon replaces, for migrations
 */
export * from './generated/markup.js';
export { icons, iconNames, type IconName } from './generated/registry.js';
export { svgFor, activeMarkup, type SvgOptions } from './svg.js';
