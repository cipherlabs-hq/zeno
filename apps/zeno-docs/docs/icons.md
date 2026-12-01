---
title: Icons
description: The postal icon set, the zeno-icon element, and how to move off the deprecated Feather icons before 1.0.
slug: /icons
---

# Icons

Zeno's icons are the postal set in `@usezeno/icons`: line icons drawn by hand
on a 24px grid with a 1.5px round stroke, made for 16 to 24px. `<zeno-icon>`
draws one by name. The other elements use the same set, so an alert, a
password field or a date picker draws its icons with nothing to set up.

## In an app

```tsx
// React: inline SVG, one component per icon, no custom element.
import { EnvelopeIcon, Icon } from '@usezeno/icons/react';

<EnvelopeIcon size={16} />                 // decoration: hidden from screen readers
<EnvelopeIcon size={16} label="Invites" /> // an image with a name
<Icon name={item.icon} size={20} />        // a name that arrives as data
```

```html
<!-- Any page: the element. -->
<script type="module">
  import '@usezeno/icons/element';
</script>
<zeno-icon name="pin" size="16" label="Venue address"></zeno-icon>
```

`size` takes `xs` (12px), `sm` (16px), `md` (20px), `lg` (24px), a number of
pixels, or any CSS length. Without one the icon follows the font size.
`active` fills the icon's accent area (the envelope body, the calendar page).

An icon inside a button or a link is decoration: the button's text or
`aria-label` names it. Give an icon a `label` only when it stands alone and
means something.

## Before 1.0: two `zeno-icon` elements

In 0.1, `zeno-icon` came from `@usezeno/core` and drew 50 Feather icons at a
2px stroke, and the postal set was `<zeno-postal-icon>`. From 0.2 the postal
set has the `zeno-icon` name. Until 1.0 both packages can define the tag, and
nothing that worked in 0.1 stops working:

- `@usezeno/core` defines `zeno-icon` with the 0.1 API (`src`, a slotted SVG,
  `variant`, `rotate`, `pulse`, `registerIcons()`, sizes in `em`). Names in
  the postal set draw the postal icon. A Feather name with a postal
  equivalent (`x`, `alert-triangle`, `external-link`, `user`...) draws that
  postal icon. A Feather name with none (`filter`, `star`, `map`...) still
  draws the Feather shape.
- `@usezeno/icons/element` defines the postal-only `zeno-icon` if the tag is
  still free, and `<zeno-postal-icon>` under its old name.
- Whichever loads first keeps the tag. Both take the same `name`, `size`,
  `label` and `active`, so markup written for the postal set works either way.
- Every deprecated use prints one console warning outside production builds:
  a Feather name, `src`, a slotted SVG, `variant`, `rotate`, `pulse`,
  `registerIcons()` and `<zeno-postal-icon>`.

At 1.0 the core element, its Feather set and `<zeno-postal-icon>` are
removed, and `zeno-icon` is the postal element only.

### Moving a 0.1 app

| 0.1 name          | postal name |
| ----------------- | ----------- |
| `x`               | `close`     |
| `alert-triangle`  | `warning`   |
| `alert-circle`    | `alert`     |
| `external-link`   | `external`  |
| `more-horizontal` | `more`      |
| `user`            | `person`    |
| `upload-cloud`    | `upload`    |
| `help-circle`     | `help`      |
| `map-pin`         | `pin`       |
| `mail`            | `envelope`  |
| `refresh-cw`      | `refresh`   |
| `film`            | `video`     |

Every other name the Zeno elements use has the same name in both sets. For a
Feather icon the postal set does not draw, use your own inline SVG, or ask for
it to be drawn. `@usezeno/icons/lucide-map` maps lucide names to postal ones.

`ZenoIcon` from `@usezeno/react` is the core element and is deprecated with
it. Use `ZenoIcon` from `@usezeno/icons/react-element`, or the inline SVG
components in `@usezeno/icons/react`.
