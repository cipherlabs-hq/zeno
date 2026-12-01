export default {
  category: 'Layout',

  examples: [
    {
      title: 'As a divider',
      description:
        'A few parallel waves across the width they are given. They are decoration; use `zeno-divider` where the break has to be announced.',
      html: `<p>Above the line.</p>
<zeno-cancel-lines></zeno-cancel-lines>
<p>Below the line.</p>`,
    },
    {
      title: 'Shape',
      description:
        '`lines`, `waves`, `wavelength`, `amplitude` and `gap` change the drawing. The ink is `--postal-ink`.',
      html: `<div style="max-width: 10rem">
  <zeno-cancel-lines lines="5" waves="4" wavelength="24" amplitude="7" gap="12" style="--postal-ink: var(--zeno-color-accent-text)"></zeno-cancel-lines>
</div>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'The drawing always has `aria-hidden="true"`. It has no name and no role.',
    'In forced colours the ink becomes the system text colour.',
  ],

  gaps: [],
};
