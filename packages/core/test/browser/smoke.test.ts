import { expect, it } from 'vitest';

const tags = [
  'accordion',
  'alert',
  'animated-number',
  'avatar',
  'badge',
  'base-field',
  'breadcrumb',
  'button',
  'cancel-lines',
  'card',
  'checkbox',
  'chip',
  'code-snippet',
  'combobox',
  'command-menu',
  'container',
  'data-table',
  'date-picker',
  'disclosure',
  'divider',
  'drawer',
  'file-upload',
  'grid',
  'hamburger',
  'icon',
  'inline-loading',
  'input',
  'link',
  'modal',
  'nav-rail',
  'pagination',
  'paper',
  'paper-grain',
  'postcard',
  'postmark',
  'progress-bar',
  'radio',
  'radio-group',
  'select',
  'sheet',
  'skeleton',
  'slider',
  'spinner',
  'stamp-frame',
  'stepper',
  'switch',
  'tabs',
  'tag',
  'textarea',
  'theme-toggle',
  'toast',
  'toaster',
  'toggletip',
  'tooltip',
].map(name => `zeno-${name}`);

it.each(tags)('%s is defined and renders', async tag => {
  expect(customElements.get(tag)).toBeDefined();
  const el = document.createElement(tag) as HTMLElement & {
    updateComplete: Promise<boolean>;
  };
  document.body.replaceChildren(el);
  await el.updateComplete;
  expect(el.shadowRoot).not.toBeNull();
});
