import type { Preview } from '@storybook/web-components-vite';
import '@usezeno/tokens/css';
import '@usezeno/tokens/themes/addressed.css';
import '@usezeno/tokens/registers.css';
import '@usezeno/tokens/fonts.css';
import '@usezeno/tokens/fonts/newsreader.css';
import './preview.css';
import '@usezeno/core/web-components';

type ThemeChoice = 'system' | 'light' | 'dark';
type BrandChoice = 'zeno' | 'addressed';
type RegisterChoice = 'none' | 'app' | 'editorial';

/** Sets or removes an attribute on <html>. */
function rootAttribute(name: string, value: string | undefined): void {
  if (value) {
    document.documentElement.setAttribute(name, value);
  } else {
    document.documentElement.removeAttribute(name);
  }
}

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
    brand: {
      description: 'Brand theme: Zeno, or the Addressed theme on Zeno',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'zeno', title: 'Zeno' },
          { value: 'addressed', title: 'Addressed' },
        ],
        dynamicTitle: true,
      },
    },
    register: {
      description: 'Type register: none, the dense app, or editorial pages',
      toolbar: {
        title: 'Register',
        icon: 'paragraph',
        items: [
          { value: 'none', title: 'No register' },
          { value: 'app', title: 'App' },
          { value: 'editorial', title: 'Editorial' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light', brand: 'zeno', register: 'none' },
  decorators: [
    (story, context) => {
      const theme = (context.globals.theme ?? 'light') as ThemeChoice;
      const brand = (context.globals.brand ?? 'zeno') as BrandChoice;
      const register = (context.globals.register ?? 'none') as RegisterChoice;
      rootAttribute('data-theme', theme === 'system' ? undefined : theme);
      rootAttribute('data-brand', brand === 'zeno' ? undefined : brand);
      rootAttribute(
        'data-register',
        register === 'none' ? undefined : register
      );
      return story();
    },
  ],
};

export default preview;
