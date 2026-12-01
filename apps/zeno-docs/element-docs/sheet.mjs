export default {
  category: 'Overlays',

  examples: [
    {
      title: 'Detail sheet',
      description:
        'On a wide screen the sheet is a panel on the end side. Below 40rem it is a bottom sheet that can be dragged down to close. Narrow the window to see it switch.',
      html: `<zeno-button variant="outline">Open guest</zeno-button>
<zeno-sheet heading="Maya Johnson">
  <p>Going · party of 2 · Table 5</p>
  <p>Replied by text on 14 June.</p>
  <zeno-button slot="footer" variant="ghost">Message</zeno-button>
  <zeno-button slot="footer">Check in</zeno-button>
</zeno-sheet>`,
      script: `document.querySelector('zeno-button').addEventListener('click', () =>
  document.querySelector('zeno-sheet').show()
);`,
    },
    {
      title: 'Peek beside a list',
      description:
        'With `peek`, the wide-screen panel sits beside the page: no scrim, no focus trap, and the list stays usable, so choosing another row updates the panel. Focus moves into the panel only when it opens. Escape closes it from anywhere. Below 40rem it is still a modal bottom sheet.',
      html: `<div style="display: flex; flex-direction: column; gap: 4px; max-width: 16rem">
  <zeno-button variant="ghost" data-name="Maya Johnson" data-rsvp="Going · party of 2">Maya Johnson</zeno-button>
  <zeno-button variant="ghost" data-name="Jordan Ellis" data-rsvp="Pending">Jordan Ellis</zeno-button>
  <zeno-button variant="ghost" data-name="Ama Mensah" data-rsvp="Going · party of 3">Ama Mensah</zeno-button>
</div>
<zeno-sheet peek heading="Guest"><p class="rsvp"></p></zeno-sheet>`,
      script: `const sheet = document.querySelector('zeno-sheet');
for (const button of document.querySelectorAll('zeno-button')) {
  button.addEventListener('click', () => {
    sheet.heading = button.dataset.name;
    sheet.querySelector('.rsvp').textContent = button.dataset.rsvp;
    sheet.show();
  });
}`,
    },
    {
      title: 'Snap points',
      description:
        '`snap-points` lists heights the bottom sheet rests at: fractions of the window, or pixels. It opens at the first. A flick moves one point.',
      html: `<zeno-button variant="outline">Open</zeno-button>
<zeno-sheet heading="Seating" placement="bottom" snap-points="0.35, 0.9">
  <p>Drag the sheet up for the full list, or down to close it.</p>
</zeno-sheet>`,
      script: `document.querySelector('zeno-button').addEventListener('click', () =>
  document.querySelector('zeno-sheet').show()
);`,
    },
  ],

  keyboard: [
    {
      keys: ['Escape'],
      action:
        'Closes the sheet, through `request-close`. A peek panel closes on Escape from anywhere on the page.',
    },
    {
      keys: ['Tab'],
      action: 'Moves through the sheet. The page behind is inert.',
    },
  ],

  accessibility: [
    'Built on a native modal `<dialog>`, like `zeno-modal` and `zeno-drawer`: focus moves in, the page behind is inert, and focus goes back on close.',
    'A peek panel is a non-modal `<dialog>`: the page stays reachable by keyboard and pointer. Focus moves into it once, when it opens, and goes back to where it was if it closes while focus is inside.',
    'An open sheet follows the window across 40rem without closing: a peek panel becomes a modal bottom sheet and back. Focus inside stays on the same element. If the page had focus when the panel becomes modal, focus moves into the sheet, since the page is then inert.',
    'The heading names the dialog. Without one, set `aria-label`.',
    'Dragging is never the only way to close or resize: Escape and the close button close it, and the snap point can be set with `active-snap`.',
    'A drag never starts on a text field, button or link, and inside the content only when it is scrolled to the top, so scrolling still works.',
    'Under reduced motion the sheet fades in and out, and a release moves it at once.',
  ],

  gaps: [
    // zeno-sheet.ts: drag only in bottom mode.
    'The side panel cannot be dragged.',
  ],
};
