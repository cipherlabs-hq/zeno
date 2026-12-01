# @usezeno/icons

The postal icon set for Zeno: 77 line icons drawn by hand on a 24px grid, with a
1.5px stroke and round caps and joins. They are made for 16–24px, where tables,
buttons and navigation use them.

Postal details (an envelope flap, a stamp's perforated edge, a postmark ring with
cancel lines, a wax seal) appear only where they make the meaning clearer.
Utility glyphs like chevrons, close and check are plain, and drawn with the same
stroke so they sit evenly beside the rest.

## Install

```sh
pnpm add @usezeno/icons
```

## Use

### React

Each icon is its own component, so a bundle carries only the icons it imports.
They render inline SVG, so they work on the server and need no custom element.

```tsx
import { EnvelopeIcon, AssistIcon, Icon } from '@usezeno/icons/react';

<EnvelopeIcon size={16} />
<AssistIcon size={16} active label="Draft a reply" />
<Icon name={item.icon} size={20} /> // a name that arrives as data; bundles the whole set
```

### Web component

```html
<script type="module">
  import '@usezeno/icons/element';
</script>
<zeno-icon name="envelope" size="sm"></zeno-icon>
<zeno-icon name="pin" size="md" label="Venue address"></zeno-icon>
```

`size` takes `xs` (12px), `sm` (16px), `md` (20px), `lg` (24px), a number of pixels
or any CSS length. Without a size the icon follows the font size. A React wrapper
for the element is at `@usezeno/icons/react-element` (`ZenoIcon`). The class alone,
without registering it, is `@usezeno/icons/zeno-icon`.

Before 1.0 `@usezeno/core` also defines `zeno-icon`, with its deprecated 0.1 API on
top of this one. Whichever loads first keeps the tag, and both draw these icons by
these names. `<zeno-postal-icon>` (the 0.1 name) and `ZenoPostalIcon` still work, warn
once outside production, and go at 1.0. See https://zeno.thecipherlabs.com/icons.

### Anything else

- `@usezeno/icons/sprite.svg` has one `<symbol id="zi-<name>">` per icon.
- `@usezeno/icons/svg/<name>.svg` is the source drawing.
- `svgFor(name, { size, active, label })` from `@usezeno/icons` returns a complete
  `<svg>` string, for server templates and emails.

## Accessibility

An icon is decorative by default (`aria-hidden`). Give it a `label` when it is the
only thing that says what a control does, like an icon-only button. Then it is
announced as an image with that name.

## Active state

Most icons have one accent area: the envelope body, the calendar page, the speech
bubble. With `active` that area fills with the theme accent at 35%, so a selected
nav item stands out without changing size or layout. Set `--zeno-icon-accent` to
choose the colour.

## Drawing rules

- 24×24 viewBox and 1.5px stroke, set once on the root. A drawing never sets its own.
- Line art in `currentColor`. A fill is only `none` or `currentColor` (for dots).
- Keep a 2px margin except for wide objects (envelopes, cards).
- Each icon has at most one `class="a"` accent shape.
- Check every icon at 16px before adding it: no detail smaller than 1.5px, no gap narrower than 1.5px.

`test/icons.test.mjs` enforces the rules that a machine can check.

To add an icon, draw `svg/<name>.svg`, run `pnpm --filter @usezeno/icons generate`,
and add its lucide counterpart to `src/lucide-map.ts` if it has one.

## Sparkles

The lucide `Sparkles` mark is the stock symbol for "AI" and "premium" in
template-built products. This set splits it by meaning:

- `assist`: Stamp (the mascot, a perforated stamp with a face) is doing the work.
  Use it for a drafted reply, a suggestion, an insight or the RSVP agent.
- `first-class`: a stamp with a star. Use it for a paid upgrade or add-on.

## Moving from lucide

`@usezeno/icons/lucide-map` exports `LUCIDE_TO_ZENO`. The "Addressed files" column
counts the Addressed UI files that imported each icon in December 2026.
`address-label` is new and replaces no lucide icon.

| lucide              | postal icon      | Addressed files | note                                                                                  |
| ------------------- | ---------------- | --------------: | ------------------------------------------------------------------------------------- |
| `Check`             | `check`          |              52 |                                                                                       |
| `Loader2`           | `spinner`        |              45 |                                                                                       |
| `Trash2`            | `trash`          |              37 |                                                                                       |
| `AlertTriangle`     | `warning`        |              36 |                                                                                       |
| `Mail`              | `envelope`       |              36 |                                                                                       |
| `Plus`              | `plus`           |              31 |                                                                                       |
| `X`                 | `close`          |              29 |                                                                                       |
| `ArrowLeft`         | `arrow-left`     |              29 |                                                                                       |
| `MessageSquare`     | `text`           |              28 |                                                                                       |
| `RefreshCw`         | `refresh`        |              27 |                                                                                       |
| `MapPin`            | `pin`            |              25 |                                                                                       |
| `Send`              | `send`           |              24 |                                                                                       |
| `Lock`              | `lock`           |              23 |                                                                                       |
| `Sparkles`          | `assist`         |              23 | AI drafts, suggestions, insights → assist; upgrade and add-on buttons → 'first-class' |
| `Users`             | `guests`         |              21 |                                                                                       |
| `ChevronRight`      | `chevron-right`  |              21 |                                                                                       |
| `Download`          | `download`       |              19 |                                                                                       |
| `Copy`              | `copy`           |              18 |                                                                                       |
| `CheckCircle2`      | `check-circle`   |              16 |                                                                                       |
| `Pencil`            | `edit`           |              16 |                                                                                       |
| `Clock`             | `clock`          |              15 |                                                                                       |
| `ExternalLink`      | `external`       |              15 |                                                                                       |
| `Search`            | `search`         |              13 |                                                                                       |
| `XCircle`           | `x-circle`       |              12 |                                                                                       |
| `UserPlus`          | `guest-add`      |              12 |                                                                                       |
| `ChevronDown`       | `chevron-down`   |              12 |                                                                                       |
| `Calendar`          | `calendar`       |              12 |                                                                                       |
| `AlertCircle`       | `alert`          |              12 |                                                                                       |
| `Eye`               | `eye`            |              11 |                                                                                       |
| `ShieldCheck`       | `seal-check`     |              10 |                                                                                       |
| `MessageCircle`     | `reply`          |              10 |                                                                                       |
| `Info`              | `info`           |               9 |                                                                                       |
| `CalendarClock`     | `scheduled`      |               9 |                                                                                       |
| `MessageSquareText` | `text-lines`     |               9 |                                                                                       |
| `Phone`             | `phone`          |               9 |                                                                                       |
| `Camera`            | `camera`         |               9 |                                                                                       |
| `ArrowRight`        | `arrow-right`    |               9 |                                                                                       |
| `Smartphone`        | `smartphone`     |               8 |                                                                                       |
| `ChevronLeft`       | `chevron-left`   |               8 |                                                                                       |
| `RotateCw`          | `refresh`        |               8 |                                                                                       |
| `Upload`            | `upload`         |               8 |                                                                                       |
| `ImagePlus`         | `photo-add`      |               8 |                                                                                       |
| `KeyRound`          | `key`            |               7 |                                                                                       |
| `RotateCcw`         | `undo`           |               7 |                                                                                       |
| `CreditCard`        | `card`           |               7 |                                                                                       |
| `HelpCircle`        | `help`           |               7 |                                                                                       |
| `Ban`               | `ban`            |               6 |                                                                                       |
| `Heart`             | `heart`          |               6 |                                                                                       |
| `CheckCircle`       | `check-circle`   |               6 |                                                                                       |
| `Minus`             | `minus`          |               5 |                                                                                       |
| `Crown`             | `first-class`    |               5 |                                                                                       |
| `Gift`              | `gift`           |               5 |                                                                                       |
| `CalendarCheck`     | `calendar-check` |               5 |                                                                                       |
| `Plane`             | `plane`          |               5 |                                                                                       |
| `CalendarDays`      | `calendar`       |               5 |                                                                                       |
| `BarChart3`         | `chart`          |               5 |                                                                                       |
| `CircleHelp`        | `help`           |               5 |                                                                                       |
| `Archive`           | `archive`        |               5 |                                                                                       |
| `Printer`           | `print`          |               5 |                                                                                       |
| `Globe`             | `globe`          |               4 |                                                                                       |
| `User`              | `person`         |               4 |                                                                                       |
| `Undo2`             | `undo`           |               4 |                                                                                       |
| `CalendarPlus`      | `calendar-plus`  |               4 |                                                                                       |
| `PartyPopper`       | `toast`          |               4 |                                                                                       |
| `BedDouble`         | `bed`            |               4 |                                                                                       |
| `MailCheck`         | `envelope-check` |               4 |                                                                                       |
| `MailX`             | `envelope-x`     |               4 |                                                                                       |
| `UserX`             | `guest-remove`   |               4 |                                                                                       |
| `EyeOff`            | `eye-off`        |               4 |                                                                                       |
| `MoreHorizontal`    | `more`           |               3 |                                                                                       |
| `Utensils`          | `meal`           |               3 |                                                                                       |
| `RefreshCcw`        | `refresh`        |               3 |                                                                                       |
| `PenLine`           | `edit`           |               3 |                                                                                       |
| `Bot`               | `assist`         |               3 |                                                                                       |
| `Inbox`             | `mailbox`        |               1 |                                                                                       |
