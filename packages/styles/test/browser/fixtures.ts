// One block of native HTML per part, as an application would write it. The
// axe and screenshot tests draw each of these; nothing here needs script.

const ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;

const VARIANTS = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
];
const TONES = ['accent', 'neutral', 'success', 'warning', 'danger', 'info'];

const row = (content: string) =>
  `<div class="zeno-row" data-gap="3">${content}</div>`;

export const fixtures: Record<string, string> = {
  button: `<div class="zeno-stack" data-gap="3">
    ${row(VARIANTS.map(variant => `<button class="zeno-button" data-variant="${variant}">Save</button>`).join(''))}
    ${row(VARIANTS.map(variant => `<button class="zeno-button" data-variant="${variant}" disabled>Save</button>`).join(''))}
    ${row(
      ['outline', 'ghost', 'link']
        .flatMap(variant =>
          ['accent', 'neutral', 'danger'].map(
            tone =>
              `<button class="zeno-button" data-variant="${variant}" data-tone="${tone}">Edit</button>`
          )
        )
        .join('')
    )}
    ${row(['xs', 'sm', 'md', 'lg', 'xl'].map(size => `<button class="zeno-button" data-size="${size}">Save</button>`).join(''))}
    ${row(['xs', 'sm', 'md', 'lg', 'xl'].map(size => `<button class="zeno-button" data-variant="outline" data-tone="neutral" data-size="${size}" data-icon-only aria-label="Add">${ICON}</button>`).join(''))}
    ${row(`<a class="zeno-button" href="#x">A link</a>
      <a class="zeno-button" data-variant="outline" data-tone="neutral" href="#x">${ICON} With an icon</a>
      <button class="zeno-button" data-variant="ghost" aria-pressed="true">Bold</button>
      <button class="zeno-button" aria-busy="true" disabled>Saving</button>`)}
    <button class="zeno-button" data-full-width>Full width</button>
  </div>`,

  link: `<p>Read <a class="zeno-link" href="#x">the guide</a> first, or go to
    <a class="zeno-link" data-standalone href="#x">Settings</a>.
    <a class="zeno-link" aria-disabled="true">Not yet</a></p>`,

  input: `<div class="zeno-stack" data-gap="3">
    <input class="zeno-input" aria-label="Name" placeholder="Ada Lovelace" />
    <input class="zeno-input" aria-label="Small" data-size="sm" value="Small" />
    <input class="zeno-input" aria-label="Large" data-size="lg" value="Large" />
    <input class="zeno-input" aria-label="Filled" data-variant="filled" value="Filled" />
    <input class="zeno-input" aria-label="Invalid" aria-invalid="true" value="not an email" />
    <input class="zeno-input" aria-label="Disabled" disabled value="Disabled" />
    <input class="zeno-input" aria-label="Read only" readonly value="Read only" />
    <input class="zeno-input" aria-label="Amount" type="number" value="42" />
    <div class="zeno-input-group">${ICON}<input class="zeno-input" aria-label="Search" type="search" placeholder="Search" /></div>
  </div>`,

  'date-and-time': `<div class="zeno-stack" data-gap="3">
    <input class="zeno-input" aria-label="Date" type="date" value="2027-02-14" />
    <input class="zeno-input" aria-label="Time" type="time" value="16:30" />
    <input class="zeno-input" aria-label="Date and time" type="datetime-local" value="2027-02-14T16:30" />
  </div>`,

  textarea: `<div class="zeno-stack" data-gap="3">
    <textarea class="zeno-textarea" aria-label="Note" placeholder="A note"></textarea>
    <textarea class="zeno-textarea" aria-label="Small" data-size="sm">Small</textarea>
    <textarea class="zeno-textarea" aria-label="Invalid" aria-invalid="true">Too short</textarea>
    <textarea class="zeno-textarea" aria-label="Disabled" disabled>Disabled</textarea>
  </div>`,

  select: `<div class="zeno-stack" data-gap="3">
    <select class="zeno-select" aria-label="Meal"><option>Chicken</option><option>Fish</option><option>Vegetarian</option></select>
    <select class="zeno-select" aria-label="Small" data-size="sm"><option>Small</option></select>
    <select class="zeno-select" aria-label="Filled" data-variant="filled"><option>Filled</option></select>
    <select class="zeno-select" aria-label="Invalid" aria-invalid="true"><option>Invalid</option></select>
    <select class="zeno-select" aria-label="Disabled" disabled><option>Disabled</option></select>
  </div>`,

  choice: `<div class="zeno-stack" data-gap="3">
    ${row(`<label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" /> Off</label>
      <label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" checked /> On</label>
      <label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" data-mixed /> Mixed</label>
      <label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" checked disabled /> Disabled</label>
      <label class="zeno-choice"><input class="zeno-checkbox" type="checkbox" aria-invalid="true" /> Invalid</label>`)}
    ${row(`<label class="zeno-choice"><input class="zeno-radio" type="radio" name="r" /> Off</label>
      <label class="zeno-choice"><input class="zeno-radio" type="radio" name="r" checked /> On</label>
      <label class="zeno-choice"><input class="zeno-radio" type="radio" name="d" checked disabled /> Disabled</label>`)}
    ${row(`<label class="zeno-choice"><input class="zeno-switch" type="checkbox" role="switch" /> Off</label>
      <label class="zeno-choice"><input class="zeno-switch" type="checkbox" role="switch" checked /> On</label>
      <label class="zeno-choice"><input class="zeno-switch" type="checkbox" role="switch" checked disabled /> Disabled</label>`)}
    ${row(
      ['sm', 'md', 'lg']
        .map(
          size => `<label class="zeno-choice" data-size="${size}"><input class="zeno-checkbox" type="checkbox" checked data-size="${size}" /> ${size}</label>
      <label class="zeno-choice" data-size="${size}"><input class="zeno-radio" type="radio" checked data-size="${size}" name="s-${size}" /> ${size}</label>
      <label class="zeno-choice" data-size="${size}"><input class="zeno-switch" type="checkbox" role="switch" checked data-size="${size}" /> ${size}</label>`
        )
        .join('')
    )}
  </div>`,

  field: `<form class="zeno-stack">
    <div class="zeno-field">
      <label class="zeno-label" for="f-email" data-required>Email</label>
      <input class="zeno-input" id="f-email" type="email" required aria-describedby="f-email-help" />
      <p class="zeno-field-hint" id="f-email-help">We only use it to sign you in.</p>
    </div>
    <div class="zeno-field">
      <label class="zeno-label" for="f-name">Name</label>
      <input class="zeno-input" id="f-name" aria-invalid="true" aria-describedby="f-name-error" />
      <p class="zeno-field-error" id="f-name-error">Enter your name.</p>
    </div>
    <div class="zeno-field" data-layout="horizontal">
      <label class="zeno-label" for="f-city">City</label>
      <input class="zeno-input" id="f-city" value="Raleigh" />
    </div>
    <fieldset class="zeno-fieldset">
      <legend class="zeno-legend">Meal</legend>
      <label class="zeno-choice"><input class="zeno-radio" type="radio" name="meal" checked /> Chicken</label>
      <label class="zeno-choice"><input class="zeno-radio" type="radio" name="meal" /> Fish</label>
    </fieldset>
  </form>`,

  badge: `<div class="zeno-stack" data-gap="3">
    ${['solid', 'subtle', 'outline'].map(variant => row(TONES.map(tone => `<span class="zeno-badge" data-variant="${variant}" data-tone="${tone}">12</span>`).join(''))).join('')}
    ${row(`<span class="zeno-badge" data-size="sm">3</span><span class="zeno-badge">3</span><span class="zeno-badge" data-size="lg">3</span>`)}
    ${['subtle', 'solid', 'outline'].map(variant => row(TONES.map(tone => `<span class="zeno-tag" data-variant="${variant}" data-tone="${tone}">Invited</span>`).join(''))).join('')}
    ${row(`<span class="zeno-tag" data-size="sm">Small</span><span class="zeno-tag">Medium</span><span class="zeno-tag" data-size="lg">Large</span><a class="zeno-tag" href="#x">A link</a>`)}
  </div>`,

  card: `<div class="zeno-grid" data-columns="2">
    <article class="zeno-card">
      <header class="zeno-card-header"><h3 class="zeno-card-title">Surface</h3><p class="zeno-card-description">The default card.</p></header>
      <div class="zeno-card-body">Body text.</div>
      <footer class="zeno-card-footer"><button class="zeno-button" data-size="sm">Open</button></footer>
    </article>
    <article class="zeno-card" data-variant="outlined"><div class="zeno-card-body">Outlined</div></article>
    <article class="zeno-card" data-variant="elevated"><div class="zeno-card-body">Elevated</div></article>
    <a class="zeno-card" data-interactive href="#x"><div class="zeno-card-body">A card that is a link</div></a>
    <article class="zeno-card" data-variant="subtle"><div class="zeno-card-body">Subtle</div></article>
    <article class="zeno-card" aria-current="true"><div class="zeno-card-body">Selected</div></article>
  </div>`,

  table: `<table class="zeno-table" data-hover>
    <caption>Guests</caption>
    <thead><tr><th scope="col">Name</th><th scope="col">Reply</th><th scope="col" data-numeric>Party</th></tr></thead>
    <tbody>
      <tr><th scope="row">Ada Lovelace</th><td>Yes</td><td data-numeric>2</td></tr>
      <tr aria-selected="true"><th scope="row">Grace Hopper</th><td>No</td><td data-numeric>1</td></tr>
      <tr><th scope="row">Katherine Johnson</th><td>Waiting</td><td data-numeric>4</td></tr>
    </tbody>
    <tfoot><tr><th scope="row">Total</th><td></td><td data-numeric>7</td></tr></tfoot>
  </table>`,

  alert: `<div class="zeno-stack" data-gap="3">
    ${['info', 'success', 'warning', 'danger', 'neutral'].map(tone => `<div class="zeno-alert" data-tone="${tone}">${ICON}<div><p class="zeno-alert-title">Heads up</p><p>Something about the page.</p></div></div>`).join('')}
    ${['success', 'warning'].map(tone => `<div class="zeno-alert" data-variant="solid" data-tone="${tone}" style="padding-block: 8px"><p>Solid ${tone}.</p></div>`).join('')}
    ${['info', 'danger'].map(tone => `<div class="zeno-alert" data-variant="solid" data-tone="${tone}"><p>Solid ${tone}.</p></div>`).join('')}
    <div class="zeno-alert" data-variant="outline" data-tone="danger"><div><p>Outline.</p><div class="zeno-alert-actions"><button class="zeno-button" data-size="sm" data-variant="outline" data-tone="neutral">Retry</button></div></div></div>
  </div>`,

  tabs: `<div class="zeno-tabs">
    <div class="zeno-tab-list" role="tablist" aria-label="Sections">
      <button class="zeno-tab" role="tab" aria-selected="true" aria-controls="t-panel" id="t-1">Guests</button>
      <button class="zeno-tab" role="tab" aria-selected="false" tabindex="-1" id="t-2">Messages</button>
      <button class="zeno-tab" role="tab" aria-selected="false" tabindex="-1" disabled id="t-3">Seating</button>
    </div>
    <div class="zeno-tab-panel" role="tabpanel" id="t-panel" aria-labelledby="t-1" tabindex="0">The guests.</div>
  </div>`,

  disclosure: `<div class="zeno-disclosure-group">
    <details class="zeno-disclosure" open><summary>Can I bring someone?</summary><div class="zeno-disclosure-panel">Yes, one guest.</div></details>
    <details class="zeno-disclosure"><summary>Where do I park?</summary><div class="zeno-disclosure-panel">Behind the hall.</div></details>
  </div>`,

  loading: `<div class="zeno-stack" aria-busy="true">
    <div class="zeno-row"><span class="zeno-spinner" role="status" aria-label="Loading"></span><span class="zeno-spinner" data-size="sm" aria-hidden="true"></span><span class="zeno-spinner" data-size="lg" aria-hidden="true"></span> Loading guests</div>
    <div class="zeno-row" data-nowrap aria-hidden="true"><span class="zeno-skeleton" data-shape="circle"></span><div class="zeno-stack" data-gap="1" style="flex: 1"><span class="zeno-skeleton" style="width: 40%"></span><span class="zeno-skeleton"></span></div></div>
    <div class="zeno-skeleton" data-shape="block" aria-hidden="true"></div>
  </div>`,

  layout: `<div class="zeno-stack">
    <div class="zeno-row" data-justify="between"><span class="zeno-tag">Start</span><span class="zeno-tag">End</span></div>
    <hr class="zeno-divider" />
    <div class="zeno-grid" data-columns="3" data-gap="2"><span class="zeno-tag">1</span><span class="zeno-tag">2</span><span class="zeno-tag">3</span></div>
    <div class="zeno-grid"><span class="zeno-tag">Fits</span><span class="zeno-tag">as many</span><span class="zeno-tag">as it can</span></div>
    <p>Text <span class="zeno-visually-hidden">only a screen reader gets</span></p>
  </div>`,
};

/** Runs after a fixture is on the page, for what markup cannot say. */
export function prepare(root: ParentNode): void {
  for (const input of root.querySelectorAll<HTMLInputElement>('[data-mixed]')) {
    input.indeterminate = true;
  }
}
