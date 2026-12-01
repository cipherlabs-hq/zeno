export default {
  category: 'Data display',

  examples: [
    {
      title: 'A postmark',
      description:
        'Text runs along the top and bottom arcs, with a short value in the middle. Without a `label` the postmark is decoration.',
      html: `<zeno-postmark top="Lisbon · Portugal" bottom="Jun 14 · 2027" center="No. 12"></zeno-postmark>`,
    },
    {
      title: 'With cancel lines',
      description:
        '`cancel-lines` adds the wavy lines that trail to the right, and doubles the width.',
      html: `<zeno-postmark cancel-lines top="Main office" bottom="Received" center="1 of 3"></zeno-postmark>`,
    },
    {
      title: 'As an image',
      description:
        'With a `label` the postmark is an image with that name. Use it when the postmark carries information that is not written anywhere else.',
      html: `<zeno-postmark label="Postmarked in Lisbon on 14 June 2027" top="Lisbon" bottom="Jun 14 · 2027"></zeno-postmark>`,
    },
    {
      title: 'Ink colour',
      description:
        'The ink is `--postal-ink`. Set it on the element or once for the page; a theme can map it to its own colour.',
      html: `<zeno-postmark style="--postal-ink: var(--zeno-color-accent-text)" top="Air mail" bottom="Par avion" center="✈"></zeno-postmark>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'Without `label` the drawing has `aria-hidden="true"`, so screen readers skip it.',
    'With `label` the drawing has `role="img"` and the label as its name.',
    'In forced colours the ink becomes the system text colour.',
  ],

  gaps: [
    // zeno-postmark.ts: the arcs have a fixed length.
    'Long text on the arcs is not shortened or scaled. Keep each arc to about 16 characters.',
  ],
};
