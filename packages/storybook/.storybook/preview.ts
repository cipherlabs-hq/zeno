import type { Preview } from '@storybook/web-components-vite';
import '@usezeno/tokens/css';
import './preview.css';
import '@usezeno/core/web-components';

type ThemeChoice = 'system' | 'light' | 'dark';
type MotionChoice = 'system' | 'reduce' | 'full';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme: follow the system, or force light or dark',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description:
        'Motion: follow the system setting, or force reduced or full motion',
      toolbar: {
        title: 'Motion',
        icon: 'transfer',
        items: [
          { value: 'system', title: 'System' },
          { value: 'reduce', title: 'Reduce' },
          { value: 'full', title: 'Full' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light', motion: 'system' },
  decorators: [
    (story, context) => {
      const theme = (context.globals.theme ?? 'light') as ThemeChoice;
      if (theme === 'system') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', theme);
      }
      const motion = (context.globals.motion ?? 'system') as MotionChoice;
      if (motion === 'system') {
        document.documentElement.removeAttribute('data-motion');
      } else {
        document.documentElement.setAttribute('data-motion', motion);
      }
      return story();
    },
  ],
};

export default preview;
