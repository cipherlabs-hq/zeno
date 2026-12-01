// The <zeno-icon> custom element as a React component. Importing this registers
// the element, so keep it out of server-only code; the components in
// `@usezeno/icons/react` render plain SVG and need no element.
import * as React from 'react';
import { createComponent } from '@lit/react';
import {
  ZenoIcon as ZenoIconElement,
  ZenoPostalIcon as ZenoPostalIconElement,
} from './element.js';

export type { ZenoIconElement, ZenoPostalIconElement };

export const ZenoIcon = /*#__PURE__*/ createComponent({
  tagName: 'zeno-icon',
  elementClass: ZenoIconElement,
  react: React,
  displayName: 'ZenoIcon',
});

/** @deprecated Use `ZenoIcon`, which renders `<zeno-icon>`. Removed in 1.0. */
export const ZenoPostalIcon = /*#__PURE__*/ createComponent({
  tagName: 'zeno-postal-icon',
  elementClass: ZenoPostalIconElement,
  react: React,
  displayName: 'ZenoPostalIcon',
});
