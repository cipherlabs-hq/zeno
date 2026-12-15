/**
 * The Zeno mark. This is the one place it is named: the navigation bar, the
 * favicon and the home page all read from here. To change the mark, replace
 * the files in static/img or point these paths at new ones.
 *
 * The mark is Zeno's head in two tones, a charcoal coat and a light face,
 * drawn from his portrait (see static/img/CREDITS.md). The navigation bar
 * sets the word "Zeno" beside it in the site's own type.
 */
export const brand = {
  name: 'Zeno',
  /** The head on a tan tile. Used small: the favicon. */
  favicon: 'img/zeno-favicon.svg',
  /** The head, for a light background. */
  mark: 'img/zeno-mark.svg',
  /** The head with a lighter coat, so it stands off a dark background. */
  markOnDark: 'img/zeno-mark-on-dark.svg',
  /**
   * A photograph-like portrait of Zeno on the light theme's page colour
   * (#f9fafd), its edges already faded into it. See static/img/CREDITS.md.
   */
  mascot: 'img/zeno-mascot.webp',
  /** The same pose on the dark theme's page colour (#101215), lit for it. */
  mascotOnDark: 'img/zeno-mascot-dark.webp',
  footLine: 'Zeno is named after a dog, a small black Yorkie poodle mix.',
} as const;

export const links = {
  site: 'https://zeno.thecipherlabs.com',
  repository: 'https://github.com/cipherlabs-hq/zeno',
  issues: 'https://github.com/cipherlabs-hq/zeno/issues',
  security: 'https://github.com/cipherlabs-hq/zeno/security/advisories/new',
  npm: 'https://www.npmjs.com/org/usezeno',
} as const;
