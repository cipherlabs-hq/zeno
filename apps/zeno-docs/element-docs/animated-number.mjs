export default {
  category: 'Data display',

  examples: [
    {
      title: 'Counts',
      description:
        'The digits roll when `value` changes. The first value shows as it is. Press the button to change it.',
      html: `<p style="font-size: 2rem; margin: 0">
  <zeno-animated-number value="34" number-suffix=" going"></zeno-animated-number>
</p>
<zeno-button variant="outline">Another reply</zeno-button>`,
      script: `const number = document.querySelector('zeno-animated-number');
document.querySelector('zeno-button').addEventListener('click', () => {
  number.value += Math.ceil(Math.random() * 3);
});`,
    },
    {
      title: 'Currency and compact',
      description: '`format` takes `Intl.NumberFormat` options.',
      html: `<p><zeno-animated-number value="79"></zeno-animated-number> a month</p>
<p><zeno-animated-number value="12800"></zeno-animated-number> texts sent</p>`,
      script: `const [price, sent] = document.querySelectorAll('zeno-animated-number');
price.format = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 };
sent.format = { notation: 'compact' };
setInterval(() => (sent.value += 900), 2000);`,
    },
  ],

  keyboard: [],

  accessibility: [
    'number-flow gives the element the formatted number as its accessible name, so a screen reader reads "1,234", not each digit.',
    'Under reduced motion, or with `no-animation`, the number changes at once.',
    'Digits are tabular, so the number keeps its width while it rolls.',
  ],

  gaps: [
    // zeno-animated-number.ts: AnimatedNumberFormat omits scientific notation.
    'Scientific and engineering notation are not supported.',
  ],
};
