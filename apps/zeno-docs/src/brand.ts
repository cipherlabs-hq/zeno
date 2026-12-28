/**
 * The Zeno logo. This is the one place it is named: the navigation bar and
 * the favicon read from here.
 *
 * It is Zeno's head in two tones, a charcoal coat and a light face, on a
 * royal gold tile (see static/img/CREDITS.md). The tile is what keeps it
 * clear of any background, so one file serves the light and the dark theme.
 */
export const brand = {
  name: 'Zeno',
  logo: 'img/zeno-logo.svg',
  /**
   * A close black and white portrait of Zeno, on light and on dark studio
   * paper. See static/img/CREDITS.md.
   */
  faceLight: 'img/zeno-face-light.webp',
  faceDark: 'img/zeno-face-dark.webp',
  footLine: 'Zeno is named after a dog, a small black Yorkie poodle mix.',
} as const;

export const links = {
  site: 'https://usezeno.dev',
  repository: 'https://github.com/cipherlabs-hq/zeno',
  issues: 'https://github.com/cipherlabs-hq/zeno/issues',
  security: 'https://github.com/cipherlabs-hq/zeno/security/advisories/new',
  npm: 'https://www.npmjs.com/org/usezeno',
} as const;
