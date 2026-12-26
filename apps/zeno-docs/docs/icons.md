---
title: Icons
description: The postal icon set as React components, a sprite and SVG files.
slug: /icons
---

# Icons

Zeno's icons are the postal set in `@usezeno/icons`: line icons drawn by hand
on a 24px grid with a 1.5px round stroke, made for 16 to 24px. They come as
React components, a sprite and plain SVG files.

## In an app

```tsx
// React: inline SVG, one component per icon.
import { EnvelopeIcon, Icon } from '@usezeno/icons/react';

<EnvelopeIcon size={16} />                 // decoration: hidden from screen readers
<EnvelopeIcon size={16} label="Invites" /> // an image with a name
<Icon name={item.icon} size={20} />        // a name that arrives as data
```

Anywhere else, use the files. `@usezeno/icons/sprite.svg` has one
`<symbol id="zi-<name>">` per icon, `@usezeno/icons/svg/<name>.svg` is each
drawing on its own, and `svgFor(name, { size, active, label })` from
`@usezeno/icons` returns a complete `<svg>` string for a server template or
an email.

```html
<svg width="16" height="16" aria-hidden="true">
  <use href="/sprite.svg#zi-pin" />
</svg>
```

On the React components, `size` is a number of pixels or any CSS length
(default 24), and `active` fills the icon's accent area (the envelope body,
the calendar page). Inside a `zeno-button`, a `zeno-alert` or a menu item,
the stylesheet sizes an `<svg>` to the text around it.

An icon inside a button or a link is decoration: the button's text or
`aria-label` names it. Give an icon a `label` only when it stands alone and
means something.

## Dental icons

`tooth`, `tooth-check`, `smile`, `aligner`, `aligner-case`, `toothbrush`,
`dental-scan`, `teeth-crowded` and `teeth-spaced` are for dental and orthodontic
sites. An app that doesn't import them doesn't load them.

## Coming from 0.2

The `<zeno-icon>` custom element, `<zeno-postal-icon>` and their React
wrapper (`@usezeno/icons/element`, `/zeno-icon` and `/react-element`) were
removed in 0.3, with the Feather icons that `@usezeno/core` drew. Use the
React components or the files above. `@usezeno/icons/lucide-map` maps lucide
names to postal ones, for moving an app off lucide.
