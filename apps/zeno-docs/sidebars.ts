import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
// Written by scripts/generate.mjs, which runs before the site starts or builds.
import elements from './src/generated/elements.json';
import site from './src/generated/site.json';

const sidebars: SidebarsConfig = {
  mainSidebar: [
    'get-started',
    {
      type: 'category',
      label: 'Styles',
      link: { type: 'doc', id: 'styles/index' },
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'Actions',
          collapsed: true,
          items: ['styles/button', 'styles/link'],
        },
        {
          type: 'category',
          label: 'Forms',
          collapsed: true,
          items: [
            'styles/input',
            'styles/textarea',
            'styles/select',
            'styles/choice',
            'styles/field',
          ],
        },
        {
          type: 'category',
          label: 'Display',
          collapsed: true,
          items: [
            'styles/badge',
            'styles/card',
            'styles/table',
            'styles/alert',
            'styles/loading',
          ],
        },
        {
          type: 'category',
          label: 'With React Aria',
          collapsed: true,
          items: [
            'styles/tabs',
            'styles/disclosure',
            'styles/dialog',
            'styles/menu',
            'styles/toast',
          ],
        },
        'styles/layout',
        'styles/sass',
      ],
    },
    {
      type: 'category',
      label: 'Elements (0.2, leaving in 0.3)',
      link: { type: 'doc', id: 'elements/index' },
      collapsed: false,
      items: site.categories.map(category => ({
        type: 'category' as const,
        label: category,
        collapsed: true,
        items: elements
          .filter(element => element.category === category)
          .map(element => `elements/${element.name}`),
      })),
    },
    'using-the-elements',
    'tokens',
    'tailwind',
    'icons',
    'frameworks',
    {
      type: 'category',
      label: 'Project',
      collapsed: false,
      items: [
        'releases',
        'versioning',
        'accessibility',
        'contributing',
        'building',
      ],
    },
  ],
};

export default sidebars;
