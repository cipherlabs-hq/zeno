export default {
  category: 'Data display',

  examples: [
    {
      title: 'The postal set',
      description:
        'The 77 icons of `@usezeno/icons`, drawn by hand on a 24px grid with a 1.5px stroke. Each one here has a `label` with its name. An icon without a `label` is decoration and is hidden from assistive technology.',
      html: `<zeno-icon name="address-label" label="address-label"></zeno-icon>
<zeno-icon name="alert" label="alert"></zeno-icon>
<zeno-icon name="archive" label="archive"></zeno-icon>
<zeno-icon name="arrow-left" label="arrow-left"></zeno-icon>
<zeno-icon name="arrow-right" label="arrow-right"></zeno-icon>
<zeno-icon name="assist" label="assist"></zeno-icon>
<zeno-icon name="ban" label="ban"></zeno-icon>
<zeno-icon name="bed" label="bed"></zeno-icon>
<zeno-icon name="calendar" label="calendar"></zeno-icon>
<zeno-icon name="calendar-check" label="calendar-check"></zeno-icon>
<zeno-icon name="calendar-plus" label="calendar-plus"></zeno-icon>
<zeno-icon name="camera" label="camera"></zeno-icon>
<zeno-icon name="card" label="card"></zeno-icon>
<zeno-icon name="chart" label="chart"></zeno-icon>
<zeno-icon name="check" label="check"></zeno-icon>
<zeno-icon name="check-circle" label="check-circle"></zeno-icon>
<zeno-icon name="chevron-down" label="chevron-down"></zeno-icon>
<zeno-icon name="chevron-left" label="chevron-left"></zeno-icon>
<zeno-icon name="chevron-right" label="chevron-right"></zeno-icon>
<zeno-icon name="chevron-up" label="chevron-up"></zeno-icon>
<zeno-icon name="clock" label="clock"></zeno-icon>
<zeno-icon name="close" label="close"></zeno-icon>
<zeno-icon name="copy" label="copy"></zeno-icon>
<zeno-icon name="download" label="download"></zeno-icon>
<zeno-icon name="edit" label="edit"></zeno-icon>
<zeno-icon name="envelope" label="envelope"></zeno-icon>
<zeno-icon name="envelope-check" label="envelope-check"></zeno-icon>
<zeno-icon name="envelope-x" label="envelope-x"></zeno-icon>
<zeno-icon name="external" label="external"></zeno-icon>
<zeno-icon name="eye" label="eye"></zeno-icon>
<zeno-icon name="eye-off" label="eye-off"></zeno-icon>
<zeno-icon name="file" label="file"></zeno-icon>
<zeno-icon name="file-text" label="file-text"></zeno-icon>
<zeno-icon name="first-class" label="first-class"></zeno-icon>
<zeno-icon name="gift" label="gift"></zeno-icon>
<zeno-icon name="globe" label="globe"></zeno-icon>
<zeno-icon name="guest-add" label="guest-add"></zeno-icon>
<zeno-icon name="guest-remove" label="guest-remove"></zeno-icon>
<zeno-icon name="guests" label="guests"></zeno-icon>
<zeno-icon name="heart" label="heart"></zeno-icon>
<zeno-icon name="help" label="help"></zeno-icon>
<zeno-icon name="image" label="image"></zeno-icon>
<zeno-icon name="info" label="info"></zeno-icon>
<zeno-icon name="key" label="key"></zeno-icon>
<zeno-icon name="lock" label="lock"></zeno-icon>
<zeno-icon name="mailbox" label="mailbox"></zeno-icon>
<zeno-icon name="meal" label="meal"></zeno-icon>
<zeno-icon name="menu" label="menu"></zeno-icon>
<zeno-icon name="minus" label="minus"></zeno-icon>
<zeno-icon name="moon" label="moon"></zeno-icon>
<zeno-icon name="more" label="more"></zeno-icon>
<zeno-icon name="music" label="music"></zeno-icon>
<zeno-icon name="person" label="person"></zeno-icon>
<zeno-icon name="phone" label="phone"></zeno-icon>
<zeno-icon name="photo-add" label="photo-add"></zeno-icon>
<zeno-icon name="pin" label="pin"></zeno-icon>
<zeno-icon name="plane" label="plane"></zeno-icon>
<zeno-icon name="plus" label="plus"></zeno-icon>
<zeno-icon name="print" label="print"></zeno-icon>
<zeno-icon name="refresh" label="refresh"></zeno-icon>
<zeno-icon name="reply" label="reply"></zeno-icon>
<zeno-icon name="scheduled" label="scheduled"></zeno-icon>
<zeno-icon name="seal-check" label="seal-check"></zeno-icon>
<zeno-icon name="search" label="search"></zeno-icon>
<zeno-icon name="send" label="send"></zeno-icon>
<zeno-icon name="smartphone" label="smartphone"></zeno-icon>
<zeno-icon name="spinner" label="spinner"></zeno-icon>
<zeno-icon name="sun" label="sun"></zeno-icon>
<zeno-icon name="text" label="text"></zeno-icon>
<zeno-icon name="text-lines" label="text-lines"></zeno-icon>
<zeno-icon name="toast" label="toast"></zeno-icon>
<zeno-icon name="trash" label="trash"></zeno-icon>
<zeno-icon name="undo" label="undo"></zeno-icon>
<zeno-icon name="upload" label="upload"></zeno-icon>
<zeno-icon name="video" label="video"></zeno-icon>
<zeno-icon name="warning" label="warning"></zeno-icon>
<zeno-icon name="x-circle" label="x-circle"></zeno-icon>`,
    },
    {
      title: 'Pixel sizes',
      description:
        'A number in `size` is a size in pixels, for an icon that should not grow with the text. The set is drawn for 16 to 24px.',
      html: `<zeno-icon name="envelope" size="16"></zeno-icon>
<zeno-icon name="envelope" size="20"></zeno-icon>
<zeno-icon name="envelope" size="24"></zeno-icon>`,
    },
    {
      title: 'Active',
      description:
        '`active` fills the accent area with the theme accent at 35%, for a selected navigation item or a toggled control.',
      html: `<zeno-icon name="envelope" size="24"></zeno-icon>
<zeno-icon name="envelope" size="24" active></zeno-icon>
<zeno-icon name="calendar" size="24" active></zeno-icon>`,
    },
    {
      title: 'An icon with a meaning',
      description:
        'Give the icon a `label` when it stands alone and carries meaning.',
      html: `<p><zeno-icon name="check" label="Saved"></zeno-icon></p>`,
    },
    {
      title: 'Deprecated: Feather names and 0.1 features',
      description:
        'The `zeno-icon` of `@usezeno/core` still draws a Feather name the postal set does not have, and still takes `src`, a slotted SVG, `variant`, `rotate` and `pulse`. Each one warns once in the console outside production. They are removed in 1.0. See [Icons](/icons).',
      html: `<zeno-icon name="filter" size="24"></zeno-icon>
<zeno-icon name="x" size="24"></zeno-icon>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'Without a `label` the icon has `aria-hidden="true"`, so assistive technology skips it.',
    'With a `label` the icon gets `role="img"` and the label as its name.',
    'The icon is not focusable and adds no keyboard behaviour.',
    'With reduced motion the `rotate` and `pulse` animations do not run.',
  ],

  gaps: [
    // zeno-icon.ts renderIcon(): an unknown name falls through to the empty slot; no console warning.
    'A `name` that is not in the postal set or the registry shows nothing and gives no warning.',
    // Two packages define zeno-icon before 1.0; customElements keeps the first.
    'Before 1.0 the element that defines `zeno-icon` depends on load order. If `@usezeno/icons/element` loads before `@usezeno/core`, the 0.1 features (`src`, slot, Feather names, `variant`, `rotate`, `pulse`, sizes in `em`) do not work.',
    // zeno-icon.ts:69-73 sets stroke: none for fill; 239-244: x, plus, minus and menu are made of <line> only.
    '`variant="fill"` removes the stroke. Icons that are only lines (`x`, `plus`, `minus`, `menu`) disappear, and the chevrons and `check` become filled triangles.',
    // zeno-icon.ts:124-129, 212-222: src is drawn as a mask with a background colour; fill and stroke do not apply.
    '`variant` has no effect on an icon loaded with `src`.',
    // zeno-icon.ts:89-91 and 103-105: both rules set `animation` on .icon; the later one wins.
    '`rotate` and `pulse` cannot be used together. Both set the same CSS property, so only `pulse` runs.',
    // zeno-icon.ts:162, 89-100: rotate is a Boolean that starts an endless spin.
    'The name `rotate` suggests an angle, but it is an on or off spin. There is no way to turn an icon by a fixed angle.',
    // zeno-icon.ts:146-149: under prefers-contrast: more the stroke is ButtonText, not --icon-color.
    'When the user asks for more contrast, line icons are drawn in the system `ButtonText` colour and no longer follow the text colour.',
    // zeno-icon.ts:202-204: role and aria-label go on the inner span from `label` only; a host aria-label is not read.
    'An `aria-label` on the element is not used. Only `label` names the icon.',
  ],
};
