/**
 * React components for the postal icons.
 *
 *   import { EnvelopeIcon, AssistIcon } from '@usezeno/icons/react';
 *   <EnvelopeIcon size={16} />
 *
 * Each named component bundles only its own drawing. `<Icon name>` is for names
 * that arrive as data and bundles the whole set. For the `<zeno-postal-icon>` element
 * as a React component, import `ZenoPostalIcon` from `@usezeno/icons/react-element`.
 */
import * as React from 'react';
import { icons, type IconName } from './generated/registry.js';
import {
  createIcon,
  type IconComponent,
  type IconProps,
} from './react-icon.js';

export * from './generated/react-icons.js';
export { createIcon, type IconComponent, type IconProps };
export type { IconName };

const cache = new Map<IconName, IconComponent>();

/** One icon by name. */
export const Icon = React.forwardRef<
  SVGSVGElement,
  IconProps & { name: IconName }
>(function Icon({ name, ...rest }, ref) {
  let Component = cache.get(name);
  if (!Component) {
    Component = createIcon(name, icons[name]);
    cache.set(name, Component);
  }
  return React.createElement(Component, { ...rest, ref });
});
