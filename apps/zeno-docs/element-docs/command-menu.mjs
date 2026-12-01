export default {
  category: 'Navigation',

  examples: [
    {
      title: 'Basic',
      description:
        'Commands are data: set `items` to an array. Press ⌘K (Ctrl+K on Windows and Linux), or the button, to open it. Typing filters with fuzzy matching, so "gst" finds "Guests" and "Add guest".',
      html: `<zeno-button variant="outline">Open the command menu</zeno-button>
<zeno-command-menu></zeno-command-menu>`,
      script: `const menu = document.querySelector('zeno-command-menu');
menu.items = [
  { value: 'new', label: 'New event', icon: 'plus', shortcut: ['N'] },
  { value: 'guests', label: 'Guests', group: 'Go to', icon: 'user' },
  { value: 'inbox', label: 'Inbox', group: 'Go to', icon: 'mail', keywords: ['messages', 'texts'] },
  { value: 'calendar', label: 'Calendar', group: 'Go to', icon: 'calendar' },
  { value: 'add', label: 'Add guest', group: 'Actions', description: 'Name, phone and party size' },
  { value: 'export', label: 'Export guest list', group: 'Actions', icon: 'download' },
];
document.querySelector('zeno-button').addEventListener('click', () => menu.show());
menu.addEventListener('select', event => console.log(event.detail.item.value));`,
    },
  ],

  keyboard: [
    {
      keys: ['⌘K', 'Ctrl+K'],
      action:
        'Opens and closes the menu from anywhere on the page. Set `hotkey` to change it, or to an empty string to turn it off.',
    },
    {
      keys: ['ArrowDown', 'ArrowUp'],
      action:
        'Moves the highlight, skipping disabled commands and wrapping at the ends.',
    },
    {
      keys: ['PageDown', 'PageUp'],
      action: 'Moves the highlight eight commands at a time.',
    },
    {
      keys: ['Enter'],
      action: 'Runs the highlighted command: sends `select` and closes.',
    },
    {
      keys: ['Escape'],
      action: 'Clears the search. With an empty search, closes the menu.',
    },
  ],

  accessibility: [
    'The menu is a native modal `<dialog>` named by `label`. The page behind is inert while it is open, and focus goes back where it was when it closes.',
    'Focus stays in the search field, which is a `combobox`. The highlighted command is set with `aria-activedescendant`, so screen readers announce it as it moves.',
    'Commands are `option`s in a `listbox`. Each group is a `group` named by its heading.',
    'When nothing matches, the field reports `aria-expanded="false"` and the "No results" text is a `status`.',
    'Shortcuts are hidden from assistive technology: they are hints for sighted keyboard users, and the menu does not bind them.',
  ],

  gaps: [
    // zeno-command-menu.ts: items is a flat list with one level of group.
    'There are no nested pages (a command that opens a second list). Replace `items` from the `select` handler and call `preventDefault()` to keep the menu open.',
    // command-list.ts: the list renders every match.
    'Every match renders. Lists of more than a few hundred commands are not virtualised.',
  ],
};
