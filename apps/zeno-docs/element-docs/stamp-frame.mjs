export default {
  category: 'Data display',

  examples: [
    {
      title: 'On stamp paper',
      description:
        'The content sits on paper inside a perforated edge, and the frame keeps the ratio of `width` to `height` at any size. The `footer` slot is a strip under the content.',
      html: `<div style="max-width: 12rem">
  <zeno-stamp-frame>
    <div style="height: 100%; display: grid; place-items: center; background: var(--zeno-color-background-subtle); font-size: 2.5rem">Z</div>
    <span slot="footer">Zeno</span>
    <span slot="footer">0.50</span>
  </zeno-stamp-frame>
</div>`,
    },
    {
      title: 'Cut to the edge',
      description:
        'With `inset="0"` the content itself is cut to the perforated shape. A picture fills the frame; give it its own alt text.',
      html: `<div style="max-width: 12rem">
  <zeno-stamp-frame inset="0" width="300" height="300" radius="8">
    <div style="height: 100%; background: linear-gradient(135deg, var(--zeno-color-accent-subtle), var(--zeno-color-accent-solid))"></div>
  </zeno-stamp-frame>
</div>`,
    },
    {
      title: 'Landscape',
      description:
        'Any ratio works. The number of holes along each edge follows its length.',
      html: `<div style="max-width: 18rem">
  <zeno-stamp-frame width="380" height="260" inset="14">
    <div style="height: 100%; display: grid; place-items: center; background: var(--zeno-color-background-subtle)">Artwork</div>
  </zeno-stamp-frame>
</div>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'The paper and its edge are one SVG with `aria-hidden="true"`. Only the slotted content reaches assistive technology.',
    'A picture in the frame needs its own alt text, or an empty `alt` when it is decoration.',
    'In forced colours the paper takes the system background and the edge the system text colour.',
  ],

  gaps: [
    // zeno-stamp-frame.ts: the footer is placed absolutely.
    'The footer strip does not grow. Text longer than the strip is cut off.',
  ],
};
