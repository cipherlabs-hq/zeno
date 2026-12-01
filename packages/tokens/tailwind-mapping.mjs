// The Zeno-to-Tailwind v4 mapping: one table, read by build-tailwind.mjs to
// write dist/css/tailwind.css, and by the tests. Each entry is
// [Tailwind theme variable, Zeno token (without --zeno-), note].
//
// Names follow the shadcn/ui convention (background, card, primary, muted,
// destructive...), which most Tailwind component kits read.

export const FONTS = [
  ['--font-sans', 'font-family-sans'],
  ['--font-mono', 'font-family-mono'],
  ['--font-serif', 'font-family-serif'],
];

/** Read where it is used (`@theme inline`), so it follows the register. */
export const INLINE = [['--font-display', 'font-family-display']];

export const COLORS = [
  ['--color-background', 'color-background-page'],
  ['--color-foreground', 'color-text-primary'],
  ['--color-card', 'color-background-surface'],
  ['--color-card-foreground', 'color-text-primary'],
  ['--color-popover', 'color-background-surface'],
  ['--color-popover-foreground', 'color-text-primary'],
  ['--color-primary', 'color-accent-solid'],
  ['--color-primary-foreground', 'color-accent-on-solid'],
  ['--color-secondary', 'color-background-muted'],
  ['--color-secondary-foreground', 'color-text-primary'],
  ['--color-muted', 'color-background-subtle'],
  ['--color-muted-foreground', 'color-text-tertiary'],
  ['--color-accent', 'color-accent-subtle'],
  ['--color-accent-foreground', 'color-accent-text'],
  ['--color-destructive', 'color-danger-solid'],
  ['--color-destructive-foreground', 'color-danger-on-solid'],
  ['--color-border', 'color-border-default'],
  ['--color-input', 'color-border-control'],
  ['--color-ring', 'color-focus-ring'],
  ['--color-paper', 'color-background-paper'],
  ...['success', 'warning', 'danger', 'info'].flatMap(status => [
    [`--color-${status}`, `color-${status}-solid`],
    [`--color-${status}-foreground`, `color-${status}-on-solid`],
    [`--color-${status}-subtle`, `color-${status}-subtle`],
    [`--color-${status}-text`, `color-${status}-text`],
    [`--color-${status}-border`, `color-${status}-border`],
  ]),
];

export const RADII = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'].map(step => [
  `--radius-${step}`,
  `radius-${step}`,
]);

export const SHADOWS = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(step => [
  `--shadow-${step}`,
  `shadow-${step}`,
]);

export const MOTION = [
  ['--ease-out', 'motion-easing-out'],
  ['--ease-in', 'motion-easing-in'],
  ['--ease-in-out', 'motion-easing-in-out'],
  ['--default-transition-duration', 'motion-duration-sm'],
  ['--default-transition-timing-function', 'motion-easing-out'],
];

/** Every entry written with `@theme`, in file order. */
export const THEMED = [
  ['Fonts', FONTS],
  ['Colours', COLORS],
  ['Radii', RADII],
  ['Shadows', SHADOWS],
  ['Motion', MOTION],
];
