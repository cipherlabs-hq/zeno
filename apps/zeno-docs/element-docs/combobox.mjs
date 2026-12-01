export default {
  category: 'Forms',

  examples: [
    {
      title: 'Basic',
      description:
        'Set `options` to an array. Typing filters it with the same fuzzy search as the command menu, keywords included: "uk" finds United Kingdom.',
      html: `<zeno-combobox label="Country" name="country" placeholder="Search countries"></zeno-combobox>`,
      script: `document.querySelector('zeno-combobox').options = [
  { value: 'us', label: 'United States', keywords: ['usa', 'america'] },
  { value: 'ca', label: 'Canada' },
  { value: 'mx', label: 'Mexico' },
  { value: 'gb', label: 'United Kingdom', keywords: ['uk', 'britain'] },
  { value: 'jm', label: 'Jamaica' },
  { value: 'gh', label: 'Ghana' },
  { value: 'ng', label: 'Nigeria' },
];`,
    },
    {
      title: 'Groups and descriptions',
      html: `<zeno-combobox label="Table" placeholder="Seat at…"></zeno-combobox>`,
      script: `document.querySelector('zeno-combobox').options = [
  { value: 't1', label: 'Table 1', group: 'Family', description: '8 of 10 seats taken' },
  { value: 't2', label: 'Table 2', group: 'Family', description: '10 of 10 seats taken', disabled: true },
  { value: 't5', label: 'Table 5', group: 'Friends', description: '4 of 8 seats taken' },
  { value: 't6', label: 'Table 6', group: 'Friends', description: '0 of 8 seats taken' },
];`,
    },
  ],

  keyboard: [
    {
      keys: ['ArrowDown', 'ArrowUp'],
      action:
        'Opens the list, then moves the highlight. Disabled options are skipped.',
    },
    { keys: ['Enter'], action: 'Chooses the highlighted option.' },
    {
      keys: ['Escape'],
      action:
        'Closes the list and puts the chosen label back. With the list closed, clears the value.',
    },
    {
      keys: ['Tab'],
      action:
        'Closes the list and moves on. Unfinished text is replaced by the chosen label.',
    },
  ],

  accessibility: [
    'The field is a text `input` with `role="combobox"` and `aria-autocomplete="list"`. The highlighted option is set with `aria-activedescendant`, so focus never leaves the field.',
    'The label comes from `label` or from an outside `<label>`. Errors and `required` work as they do for the other form elements.',
    'The list is in the top layer, so no ancestor can clip it.',
    'The chevron button is out of the tab order; the field itself opens the list.',
  ],

  gaps: [
    // zeno-combobox.ts: commit() only takes option values.
    'Only values from `options` can be chosen. Free text that matches no option is not kept.',
    // zeno-combobox.ts: value is a single string.
    'One value only. For several, use `zeno-select` with `multiple`.',
  ],
};
