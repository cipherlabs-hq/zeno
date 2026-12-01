import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';

interface ThemeArgs {
  brand: 'zeno' | 'addressed';
  theme: 'light' | 'dark';
  register: 'none' | 'app' | 'editorial';
}

// Made-up guests: example.com addresses and 555 numbers only.
const GUESTS = [
  ['Maya Okafor', '(310) 555-0142', 'Yes', 'success', 2],
  ['Jordan Ellis', '(310) 555-0187', 'Maybe', 'warning', 1],
  ['Priya Raman', '(310) 555-0119', 'No', 'danger', 0],
  ['Sam Whitaker', '(310) 555-0164', 'Pending', 'default', 2],
] as const;

const styles = html`
  <style>
    .specimen {
      display: grid;
      gap: var(--zeno-spacing-6);
      max-width: 44rem;
      padding: var(--zeno-spacing-8);
      background: var(--zeno-color-background-page);
      color: var(--zeno-color-text-primary);
      font-family: var(--zeno-font-family-sans);
    }
    /* The register gives the paper colour. Grain is one element,
       zeno-paper-grain, placed at a real page's root. */
    .specimen[data-register='editorial'] {
      background-color: var(--zeno-color-background-paper);
    }
    .specimen__label {
      margin: 0;
      color: var(--zeno-color-text-secondary);
      font-family: var(--zeno-font-family-mono);
      font-size: var(--zeno-font-size-xs);
      letter-spacing: var(--zeno-font-letter-spacing-caps);
      text-transform: uppercase;
    }
    /* Family, tracking and line height come from the register. */
    .specimen h1 {
      margin: 0;
      font-size: var(--zeno-font-size-4xl);
    }
    .specimen p {
      margin: 0;
      color: var(--zeno-color-text-secondary);
    }
    .specimen__row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--zeno-spacing-2);
    }
    .specimen table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--zeno-font-size-sm);
    }
    .specimen th {
      padding: var(--zeno-spacing-2) var(--zeno-spacing-3);
      border-bottom: 1px solid var(--zeno-color-border-default);
      color: var(--zeno-color-text-secondary);
      font-family: var(--zeno-font-family-mono);
      font-size: var(--zeno-font-size-xs);
      font-weight: var(--zeno-font-weight-medium);
      letter-spacing: var(--zeno-font-letter-spacing-caps);
      text-align: start;
      text-transform: uppercase;
    }
    .specimen td {
      height: 36px;
      padding: 0 var(--zeno-spacing-3);
      border-bottom: 1px solid var(--zeno-color-border-subtle);
    }
    .specimen td.number {
      text-align: end;
      font-variant-numeric: tabular-nums;
    }
    .specimen__pair {
      display: flex;
      flex-wrap: wrap;
      gap: var(--zeno-spacing-4);
      align-items: start;
    }
  </style>
`;

function specimen({ brand, theme, register }: ThemeArgs) {
  const name = brand === 'addressed' ? 'Addressed' : 'Zeno';
  const heading =
    register === 'editorial' ? 'Maya and Jordan are getting married' : 'Guests';
  return html`
    <section
      class="specimen"
      data-theme=${theme}
      data-brand=${brand === 'zeno' ? nothing : brand}
      data-register=${register === 'none' ? nothing : register}
      aria-label=${`${name}, ${theme}, ${register} register`}
    >
      <p class="specimen__label">${name} · ${theme} · ${register}</p>
      <h1>${heading}</h1>
      <p>
        ${
          register === 'editorial'
            ? 'Saturday 12 June 2027, at four in the afternoon. Reply by text or on this page; we will send the details to the address you give us.'
            : '75 guests, 34 replied yes. Replies arrive by text and land here.'
        }
      </p>
      <div class="specimen__row">
        <zeno-button variant="primary">Send invitations</zeno-button>
        <zeno-button variant="secondary">Import</zeno-button>
        <zeno-button variant="outline">Preview</zeno-button>
        <zeno-button variant="ghost">Cancel</zeno-button>
        <zeno-button variant="destructive">Delete guest</zeno-button>
      </div>
      <div class="specimen__pair">
        <zeno-input
          label="Email"
          type="email"
          placeholder="maya@example.com"
        ></zeno-input>
        <div class="specimen__row">
          <zeno-tag variant="success">Yes</zeno-tag>
          <zeno-tag variant="warning">Maybe</zeno-tag>
          <zeno-tag variant="danger">No</zeno-tag>
          <zeno-tag variant="info">Invited</zeno-tag>
          <zeno-tag variant="primary">Plus one</zeno-tag>
        </div>
      </div>
      <zeno-card outlined elevation="0">
        <table>
          <thead>
            <tr>
              <th scope="col">Guest</th>
              <th scope="col">Phone</th>
              <th scope="col">Reply</th>
              <th scope="col">Party</th>
            </tr>
          </thead>
          <tbody>
            ${GUESTS.map(
              ([guest, phone, reply, variant, party]) => html`
                <tr>
                  <td>${guest}</td>
                  <td>${phone}</td>
                  <td>
                    <zeno-tag size="sm" variant=${variant}>${reply}</zeno-tag>
                  </td>
                  <td class="number">${party}</td>
                </tr>
              `
            )}
          </tbody>
        </table>
      </zeno-card>
    </section>
  `;
}

const meta = {
  title: 'Foundations/Theme',
  render: args => html`${styles}${specimen(args)}`,
  argTypes: {
    brand: { control: 'inline-radio', options: ['zeno', 'addressed'] },
    theme: { control: 'inline-radio', options: ['light', 'dark'] },
    register: {
      control: 'inline-radio',
      options: ['none', 'app', 'editorial'],
    },
  },
  args: { brand: 'addressed', theme: 'light', register: 'app' },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<ThemeArgs>;

export default meta;
type Story = StoryObj<ThemeArgs>;

export const AddressedApp: Story = {};
export const AddressedAppDark: Story = { args: { theme: 'dark' } };
export const AddressedEditorial: Story = { args: { register: 'editorial' } };
export const AddressedEditorialDark: Story = {
  args: { register: 'editorial', theme: 'dark' },
};
export const Zeno: Story = { args: { brand: 'zeno', register: 'none' } };
export const ZenoDark: Story = {
  args: { brand: 'zeno', register: 'none', theme: 'dark' },
};

/** Zeno and Addressed side by side, light above dark. */
export const Compare: Story = {
  render: ({ register }) => html`
    ${styles}
    <div
      style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))"
    >
      ${(['light', 'dark'] as const).map(theme =>
        (['zeno', 'addressed'] as const).map(brand =>
          specimen({ brand, theme, register })
        )
      )}
    </div>
  `,
};
