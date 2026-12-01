import * as React from 'react';
import { activeMarkup } from './svg.js';

export interface IconProps extends Omit<
  React.SVGProps<SVGSVGElement>,
  'children' | 'dangerouslySetInnerHTML' | 'ref'
> {
  /** Width and height in px. Default 24; most UI uses 16 or 20. */
  size?: number | string;
  /** Fill the accent area with `var(--zeno-icon-accent)`. */
  active?: boolean;
  /** Accessible name. Without one the icon is decorative and hidden. */
  label?: string;
}

export type IconComponent = React.ForwardRefExoticComponent<
  IconProps & React.RefAttributes<SVGSVGElement>
>;

/** Makes the React component for one icon. Inline SVG: renders on the server, no custom element. */
export function createIcon(name: string, markup: string): IconComponent {
  const active = activeMarkup(markup);
  const Component = React.forwardRef<SVGSVGElement, IconProps>(function Icon(
    { size = 24, active: isActive = false, label, ...rest },
    ref
  ) {
    const a11y = label
      ? { role: 'img', 'aria-label': label }
      : { 'aria-hidden': true as const, focusable: 'false' as const };
    return React.createElement('svg', {
      ref,
      xmlns: 'http://www.w3.org/2000/svg',
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'data-icon': name,
      'data-active': isActive || undefined,
      ...a11y,
      ...rest,
      dangerouslySetInnerHTML: { __html: isActive ? active : markup },
    });
  });
  Component.displayName = `${name}Icon`;
  return Component;
}
