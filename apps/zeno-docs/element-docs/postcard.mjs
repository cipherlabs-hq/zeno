export default {
  category: 'Layout',

  examples: [
    {
      title: 'A postcard',
      description:
        'The message goes in the default slot. A `zeno-stamp-frame` in the `stamp` slot and a `zeno-postmark` in the `postmark` slot make the corner. Each element in the `address` slot sits on a ruled line.',
      html: `<zeno-postcard>
  <p>Arrived safely. The tram up the hill is worth the queue, and the custard tarts are as good as you said.</p>
  <p>See you soon.</p>
  <zeno-stamp-frame slot="stamp" inset="10" radius="5">
    <div style="height: 100%; display: grid; place-items: center; background: var(--zeno-color-background-subtle); font-size: 1.75rem">Z</div>
  </zeno-stamp-frame>
  <zeno-postmark slot="postmark" top="Lisbon" bottom="Jun 14 · 2027" center="27"></zeno-postmark>
  <span slot="address">Alex Example</span>
  <span slot="address">12 Sample Street</span>
  <span slot="address">Springfield 00000</span>
</zeno-postcard>`,
    },
    {
      title: 'Empty corner and lines',
      description:
        'Without a stamp the corner shows an empty stamp box. Without an address the card draws `address-lines` empty ruled lines. `header-text` changes the label.',
      html: `<zeno-postcard header-text="Carte postale" address-lines="4">
  <p>Write your note here.</p>
</zeno-postcard>`,
    },
    {
      title: 'Themed',
      description:
        'The card reads `--postal-paper`, `--postal-ink` and `--postal-accent`. A theme sets them once for the page.',
      html: `<zeno-postcard style="--postal-paper: var(--zeno-color-background-subtle); --postal-accent: var(--zeno-color-accent-text); --postal-ink: var(--zeno-color-accent-border)">
  <p>The same card in other colours.</p>
  <zeno-postmark slot="postmark" cancel-lines top="Air mail" bottom="Par avion"></zeno-postmark>
  <span slot="address">Sam Sample</span>
</zeno-postcard>`,
    },
  ],

  keyboard: [],

  accessibility: [
    'The card adds no role. The message and the address are read in source order: message first, then the address.',
    'The divider, the empty stamp box and the empty ruled lines have `aria-hidden="true"`.',
    'The header label is plain text. It is not a heading, so it does not appear in a list of headings.',
    'Below 30rem of width the two sides stack in source order, message first, so what is seen and what is read stay in the same order.',
  ],

  gaps: [
    // zeno-postcard.ts: the stamp corner has a fixed width.
    'The stamp corner is 5.5rem wide at every card size. Style the `stamp` part to change it.',
    // zeno-postcard.ts: the postmark is placed absolutely.
    'A postmark in the `postmark` slot does not take up space. A very wide one can reach over the message.',
  ],
};
