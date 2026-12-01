// The <zeno-postal-icon> custom element as a React component. Importing this registers
// the element, so keep it out of server-only code; the components in
// `@usezeno/icons/react` render plain SVG and need no element.
import * as React from 'react';
import { createComponent } from '@lit/react';
import { ZenoPostalIcon as ZenoPostalIconElement } from './element.js';

export type { ZenoPostalIconElement };

export const ZenoPostalIcon = /*#__PURE__*/ createComponent({
  tagName: 'zeno-postal-icon',
  elementClass: ZenoPostalIconElement,
  react: React,
  displayName: 'ZenoPostalIcon',
});
