export default {
  category: 'Feedback',

  examples: [
    {
      title: 'Kinds',
      description:
        'Put one `<zeno-toaster>` on the page and call `toast()` from anywhere. Import `toast` from `@usezeno/core/toast-store`, which loads no Lit and no element, so a module that only shows toasts stays small; register the toaster once where it is mounted (`@usezeno/core/toaster`). In a page without a bundler, read it from the element class as these examples do.',
      html: `<zeno-button variant="outline" data-kind="default">Default</zeno-button>
<zeno-button variant="outline" data-kind="success">Success</zeno-button>
<zeno-button variant="outline" data-kind="error">Error</zeno-button>
<zeno-toaster></zeno-toaster>`,
      script: `const { toast } = customElements.get('zeno-toaster');
for (const button of document.querySelectorAll('zeno-button')) {
  button.addEventListener('click', () => {
    const kind = button.dataset.kind;
    if (kind === 'success') toast.success('Saved', { description: 'Your changes are live.' });
    else if (kind === 'error') toast.error('Could not send', { description: 'Check the phone number and try again.' });
    else toast('Link copied');
  });
}`,
    },
    {
      title: 'Undo and promise',
      description:
        '`undo` adds an Undo button. `toast.promise()` shows a loading toast that turns into success or error in place.',
      html: `<zeno-button variant="outline" data-kind="undo">Remove guest</zeno-button>
<zeno-button variant="outline" data-kind="promise">Send texts</zeno-button>
<zeno-toaster></zeno-toaster>`,
      script: `const { toast } = customElements.get('zeno-toaster');
const [remove, send] = document.querySelectorAll('zeno-button');
remove.addEventListener('click', () =>
  toast('Maya Johnson removed', { undo: () => toast('Maya Johnson is back') })
);
send.addEventListener('click', () =>
  toast.promise(new Promise(resolve => setTimeout(() => resolve(75), 1500)), {
    loading: 'Sending texts…',
    success: count => count + ' texts sent',
    error: 'Could not send',
  })
);`,
    },
  ],

  keyboard: [
    {
      keys: ['Alt+T'],
      action: 'Moves focus to the newest toast. Set `hotkey` to change it.',
    },
    {
      keys: ['Tab'],
      action:
        'Moves through the toasts and their buttons. The stack opens out and the timers pause while focus is inside.',
    },
    { keys: ['Escape'], action: 'Closes the focused toast.' },
  ],

  accessibility: [
    'The toasts sit in a region named "Notifications" that is a polite live region. Each toast is a `status`; an error is an `alert`.',
    'Timers pause while the pointer or focus is on the toasts and while the page is hidden, so nobody has to race a toast (WCAG 2.2.1).',
    'Every toast has a close button unless `dismissible: false` is set. Swiping is never the only way to close one.',
    'Under reduced motion the toasts fade instead of sliding.',
  ],

  gaps: [
    // toast-store.ts: one shared list.
    'Every toaster on the page shows the same list. There is no way to send a toast to one toaster.',
    // zeno-toaster.ts: title and description are text.
    'Title and description are text. A toast cannot hold markup.',
  ],
};
