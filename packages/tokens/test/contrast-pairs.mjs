// The colour pairs Zeno promises will meet WCAG 2.2 AA in every theme.
//
// TEXT pairs need 4.5:1 (success criterion 1.4.3). UI pairs need 3:1
// (1.4.11): the boundary of a control, a focus indicator, or a filled shape
// that carries meaning. A foreground or background may be a translucent
// layer; `over` names the opaque token it is composited on.
//
// Not listed, on purpose:
//   color.text.disabled, color.border.disabled, color.background.disabled
//     disabled controls are exempt from both criteria
//   color.border.subtle, color.border.default, color.border.strong
//     decorative separators, never the only boundary of a control

export const TEXT = 4.5;
export const UI = 3;

const FAMILIES = ['accent', 'neutral', 'success', 'warning', 'danger', 'info'];
const SURFACES = ['page', 'surface', 'subtle'].map(
  name => `color.background.${name}`
);
const ALL_SURFACES = [...SURFACES, 'color.background.muted'];

/** @type {{ fg: string, bg: string, over?: string, min: number, why: string }[]} */
export const pairs = [];

function add(min, why, foregrounds, backgrounds, over) {
  for (const fg of foregrounds) {
    for (const bg of backgrounds) {
      pairs.push({ fg, bg, over, min, why });
    }
  }
}

add(
  TEXT,
  'body text',
  ['color.text.primary', 'color.text.secondary'],
  [...ALL_SURFACES, 'color.background.selected']
);
add(
  TEXT,
  'hints, captions and placeholders',
  ['color.text.tertiary', 'color.text.placeholder'],
  SURFACES
);
add(TEXT, 'error messages', ['color.text.invalid'], SURFACES);
// Editorial pages sit on paper, light for guests and dark for marketing
// (data-register="editorial" data-theme="dark"): ink, grey and the accent
// must all read on it.
add(
  TEXT,
  'editorial text on paper',
  [
    'color.text.primary',
    'color.text.secondary',
    'color.text.tertiary',
    'color.accent.text',
    'color.link.default',
  ],
  ['color.background.paper']
);
add(
  UI,
  'the accent on paper',
  ['color.accent.solid'],
  ['color.background.paper']
);
add(
  TEXT,
  'links in every state',
  [
    'color.link.default',
    'color.link.hover',
    'color.link.active',
    'color.link.visited',
  ],
  SURFACES
);
add(TEXT, 'inverse text', ['color.text.inverse'], ['color.background.inverse']);
add(
  TEXT,
  'selected text',
  ['color.selection.text'],
  ['color.selection.background']
);
add(
  TEXT,
  'selected item label',
  ['color.accent.text'],
  ['color.background.selected']
);
for (const surface of ALL_SURFACES) {
  add(
    TEXT,
    'text on a hovered or pressed neutral item',
    ['color.text.primary', 'color.text.secondary'],
    ['color.background.hover', 'color.background.active'],
    surface
  );
}

add(
  UI,
  'form control boundary',
  ['color.border.control', 'color.border.controlHover', 'color.border.invalid'],
  SURFACES
);
add(
  UI,
  'focus indicator',
  ['color.focus.ring'],
  [...ALL_SURFACES, 'color.background.selected']
);
add(
  UI,
  'filled track against its rail',
  ['color.accent.solid'],
  ['color.background.muted']
);
add(
  UI,
  'switch thumb on its track, off and on',
  ['color.accent.onSolid'],
  ['color.border.control', 'color.accent.solid']
);

for (const family of FAMILIES) {
  const token = name => `color.${family}.${name}`;
  add(
    TEXT,
    `${family}: label on the solid fill`,
    [token('onSolid')],
    [token('solid'), token('solidHover'), token('solidActive')]
  );
  add(
    TEXT,
    `${family}: coloured text`,
    [token('text')],
    [
      token('subtle'),
      token('subtleHover'),
      'color.background.page',
      'color.background.surface',
    ]
  );
  add(UI, `${family}: solid fill as a shape`, [token('solid')], SURFACES);
  add(
    UI,
    `${family}: outline`,
    [token('border')],
    [token('subtle'), 'color.background.page', 'color.background.surface']
  );
}

// Pairs a brand promises on top of Zeno's, for tokens only that brand has.
// The Addressed pop colours sort and celebrate (tags, avatars, chart series,
// highlight cards); they are never a control or a status. `color.category.N`
// is the series in its fixed order, and is checked too, so a change to the
// series cannot slip a failing colour in.

/** The series, in order: `color.category.1` to `.4`. */
export const SERIES = ['peacock', 'plum', 'wisteria', 'airmailBlue'];

/** Kept as `color.pop.<name>`, outside the series: use with care. */
export const HELD = ['marigold', 'fern'];

/** Removed after 0.4.0. Nothing may bring them back by accident. */
export const RETIRED = ['berry', 'coral', 'airmailRed'];

export const POP = [...SERIES, ...HELD];

/** @type {Record<string, typeof pairs>} */
export const brandPairs = { addressed: [], cipherlabs: [] };

function addPop(group, label) {
  const token = name => `${group}.${name}`;
  const grounds = [
    'color.background.page',
    'color.background.surface',
    'color.background.paper',
  ];
  const push = (min, why, fg, backgrounds) => {
    for (const bg of backgrounds) {
      brandPairs.addressed.push({ fg, bg, min, why: `${label}: ${why}` });
    }
  };
  push(TEXT, 'label on the solid fill', token('onSolid'), [token('solid')]);
  push(TEXT, 'coloured text, as in a tag, an avatar or a card', token('text'), [
    token('wash'),
    token('subtle'),
    ...grounds,
    'color.background.subtle',
  ]);
  push(TEXT, 'body text on a highlight card', 'color.text.primary', [
    token('wash'),
  ]);
  push(UI, 'solid fill as a shape, as in a chart bar', token('solid'), [
    token('wash'),
    token('subtle'),
    ...grounds,
    'color.background.subtle',
    'color.background.muted',
  ]);
  push(UI, 'outline, and the edge of a highlight card', token('border'), [
    token('wash'),
    token('subtle'),
    ...grounds,
  ]);
}

for (const name of POP) addPop(`color.pop.${name}`, `pop ${name}`);
SERIES.forEach((name, index) =>
  addPop(`color.category.${index + 1}`, `category ${index + 1} (${name})`)
);

// The Addressed scheme, bordeaux and champagne. Bordeaux is the action colour
// and is covered by Zeno's own pairs (accent, links, the focus ring). These
// are the roles only the brand has.

const GROUNDS = [
  'color.background.page',
  'color.background.surface',
  'color.background.subtle',
];
const brand = (min, why, fg, backgrounds) => {
  for (const bg of backgrounds) {
    brandPairs.addressed.push({ fg, bg, min, why });
  }
};

// Champagne gold is for numbers and details. As text it is promised on the
// white surface and on the panel (background.subtle). On the ivory page it
// is 4.47:1 in the light theme, so there it is promised only as large text
// (18px and up) and as a shape.
brand(TEXT, 'gold numbers on a surface or a panel', 'color.figure.text', [
  'color.background.surface',
  'color.background.subtle',
]);
brand(
  UI,
  'gold numbers at 18px and up, or a gold detail',
  'color.figure.text',
  [...GROUNDS, 'color.background.paper']
);

// The supporting rose: 500 is an icon on the 100 tint or display type, 300 is
// decoration and promises nothing.
brand(UI, 'a rose icon on its tint', 'color.support.rose.500', [
  'color.support.rose.100',
]);
brand(
  UI,
  'rose display type of 24px and up',
  'color.support.rose.500',
  GROUNDS
);
brand(TEXT, 'text on a rose tint', 'color.text.primary', [
  'color.support.rose.100',
]);
brand(TEXT, 'grey text on a rose tint', 'color.text.secondary', [
  'color.support.rose.100',
]);

/** The Addressed app's four areas, each with a tile fill and an icon. */
export const AREAS = ['guests', 'send', 'site', 'day'];
for (const area of AREAS) {
  const fill = `color.group.${area}.fill`;
  brand(UI, `${area}: the icon on its tile`, `color.group.${area}.icon`, [
    fill,
  ]);
  brand(TEXT, `${area}: text on its tile`, 'color.text.primary', [fill]);
  brand(TEXT, `${area}: grey text on its tile`, 'color.text.secondary', [fill]);
}

// The Cipher Labs scheme: purple for actions (covered by Zeno's own pairs),
// gold ink for numbers, and a gold line for diagrams. The plain old gold
// (color.support.gold.rule) is decoration and promises nothing.
const cipherlabs = (min, why, fg, backgrounds) => {
  for (const bg of backgrounds) {
    brandPairs.cipherlabs.push({ fg, bg, min, why });
  }
};
cipherlabs(TEXT, 'gold numbers at any size', 'color.figure.text', GROUNDS);
cipherlabs(UI, 'gold line art', 'color.support.gold.line', [
  'color.background.page',
  'color.background.paper',
]);
