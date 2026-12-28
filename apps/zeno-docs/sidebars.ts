import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
const sidebars: SidebarsConfig = {
  mainSidebar: [
    'get-started',
    'connect',
    'frameworks',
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
    'tokens',
    'brand',
    'addressed',
    'pop-colours',
    'tailwind',
    'icons',
    {
      type: 'category',
      label: 'Project',
      collapsed: false,
      items: [
        'releases',
        'versioning',
        'accessibility',
        'accessibility-results',
        'screen-readers',
        'contributing',
        'building',
      ],
    },
  ],
};

export default sidebars;
