export default {
  category: 'Layout',

  examples: [
    {
      title: 'Over a panel',
      description:
        'The grain covers its positioned parent and lets clicks through. Put it last, so it lies over the content.',
      html: `<div style="position: relative; padding: 2rem; border-radius: var(--zeno-radius-md); background: var(--zeno-color-background-subtle)">
  <p style="margin: 0">A panel with a faint paper grain.</p>
  <zeno-paper-grain></zeno-paper-grain>
</div>`,
    },
    {
      title: 'Stronger',
      description:
        '`strength` runs from 0 to 1. The default, 0.06, reads as paper without greying the text.',
      html: `<div style="position: relative; padding: 2rem; border-radius: var(--zeno-radius-md); background: var(--zeno-color-background-surface)">
  <p style="margin: 0">Strength 0.2.</p>
  <zeno-paper-grain strength="0.2"></zeno-paper-grain>
</div>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'The grain has `aria-hidden="true"` and `pointer-events: none`, so it is never read and never takes a click.',
    'It follows the theme: the grain is drawn in `--postal-ink`, which defaults to the primary text colour.',
    'In forced colours and in print the grain is not drawn.',
  ],

  gaps: [
    // zeno-paper-grain.ts: the noise is not checked against contrast.
    'A high `strength` lowers the contrast of the text under it. Nothing stops a value that fails WCAG contrast.',
  ],
};
