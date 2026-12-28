import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import { brand, links } from './src/brand';
import { codeTheme } from './src/prism-theme';

const CARD_ALT =
  'Zeno, a small dark dog, looking at you in black and white. Loyal to HTML: an open-source design system for the elements your browser already has.';

const config: Config = {
  title: brand.name,
  tagline: 'Design tokens, fonts, icons and a stylesheet for native HTML',
  url: links.site,
  baseUrl: '/',
  favicon: brand.logo,
  // A PNG for browsers that skip SVG favicons, and the home-screen icon.
  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/img/favicon-32.png',
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        href: '/img/apple-touch-icon.png',
      },
    },
  ],
  trailingSlash: false,
  // The site is served from the root, so the warning banner for a wrong base
  // URL is not needed. Leaving it out also drops one inline script, which keeps
  // the content security policy in static/_headers to a single hash.
  baseUrlIssueBanner: false,
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  i18n: { defaultLocale: 'en', locales: ['en'] },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: '/',
          editUrl: `${links.repository}/edit/main/apps/zeno-docs/`,
        },
        blog: false,
        theme: {
          // The Zeno tokens and stylesheet first, then the mapping onto the
          // site theme. The Addressed theme only applies inside
          // data-brand="addressed", which the pop colours page uses for its
          // samples.
          customCss: [
            require.resolve('@usezeno/fonts/css'),
            require.resolve('@usezeno/tokens/css'),
            require.resolve('@usezeno/tokens/themes/addressed.css'),
            require.resolve('@usezeno/styles/css'),
            './src/css/custom.css',
          ],
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // The link-preview card (og:image and twitter:image on every page), drawn
    // from scripts/social-card.html. Chat apps remember the picture by its
    // address: give the file a new name when the picture changes.
    image: 'img/zeno-link-preview.png',
    metadata: [
      { property: 'og:site_name', content: brand.name },
      { property: 'og:type', content: 'website' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:alt', content: CARD_ALT },
      { name: 'twitter:image:alt', content: CARD_ALT },
    ],
    navbar: {
      // The brand link is drawn by src/theme/Logo: the mark and the word.
      title: brand.name,
      items: [
        { to: '/get-started', label: 'Get started', position: 'left' },
        { to: '/connect', label: 'Connect AI', position: 'left' },
        { to: '/styles', label: 'Styles', position: 'left' },
        { to: '/tokens', label: 'Tokens', position: 'left' },
        { to: '/icons', label: 'Icons', position: 'left' },
        { to: '/releases', label: 'Releases', position: 'left' },
        { href: links.repository, label: 'GitHub', position: 'right' },
        { href: links.npm, label: 'npm', position: 'right' },
      ],
    },
    footer: {
      links: [
        {
          title: 'Docs',
          items: [
            { label: 'Get started', to: '/get-started' },
            { label: 'Connect your AI tool', to: '/connect' },
            { label: 'Styles', to: '/styles' },
            { label: 'Tokens', to: '/tokens' },
            { label: 'Icons', to: '/icons' },
          ],
        },
        {
          title: 'Project',
          items: [
            { label: 'Releases', to: '/releases' },
            { label: 'Versioning and support', to: '/versioning' },
            { label: 'Accessibility', to: '/accessibility' },
            { label: 'Contributing', to: '/contributing' },
          ],
        },
        {
          title: 'Elsewhere',
          items: [
            { label: 'GitHub', href: links.repository },
            { label: 'npm', href: links.npm },
            { label: 'Report a bug', href: links.issues },
          ],
        },
      ],
      copyright: `${brand.footLine}<br />Copyright © ${new Date().getFullYear()} Cipher Labs. Released under the MIT License.<br />Built with <img class="footer__omega footer__omega--light" src="/img/omega-purple.svg" alt="Cipher Labs logo" width="16" height="16" /><img class="footer__omega footer__omega--dark" src="/img/omega-white.svg" alt="Cipher Labs logo" width="16" height="16" /> by <a href="https://thecipherlabs.com">Cipher Labs</a>`,
    },
    prism: {
      theme: codeTheme,
      darkTheme: codeTheme,
      additionalLanguages: ['bash', 'diff', 'json', 'go'],
    },
    colorMode: { respectPrefersColorScheme: true },
    docs: { sidebar: { hideable: false } },
    tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
  } satisfies Preset.ThemeConfig,
};

export default config;
