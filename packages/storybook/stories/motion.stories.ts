import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';

/*
 * The motion tokens at work. Use the Motion toolbar to switch between the
 * system setting, reduced motion and full motion: under Reduce the markers
 * and panels no longer move, they only fade, in 120ms or less.
 */

const DURATIONS = [
  ['instant', '0ms', 'Hover in, selection, focus ring'],
  ['xs', '100ms', 'Colour on hover, press, checkbox'],
  ['sm', '160ms', 'Hover out, tooltip, popover out'],
  ['md', '240ms', 'Popover and menu in, toast in, dialog out'],
  ['lg', '320ms', 'Dialog and sheet in, list reorder'],
  ['xl', '480ms', 'Marketing section reveal'],
  ['2xl', '700ms', 'Once per visit: hero, RSVP confirmation'],
] as const;

const CURVES = [
  ['out', 'Default: hover, press, colour, small moves'],
  ['out-strong', 'Entrances: popover, dialog, toast'],
  ['in', 'Exits that leave the screen'],
  ['in-out', 'Moves on screen: reorder, tab indicator'],
  ['sheet', 'Sheets, drawers, side panels'],
  ['celebrate', 'The only overshoot: celebrations'],
] as const;

const styles = html`
  <style>
    .motion-demo {
      display: grid;
      gap: var(--zeno-spacing-2);
      max-width: 44rem;
      font-size: var(--zeno-font-size-sm);
    }
    .motion-demo__row {
      display: grid;
      grid-template-columns: 17rem 18rem;
      align-items: center;
      gap: var(--zeno-spacing-3);
    }
    .motion-demo__name {
      font-family: var(--zeno-font-family-mono);
      font-variant-numeric: tabular-nums;
      color: var(--zeno-color-text-primary);
    }
    .motion-demo__use {
      display: block;
      font-size: var(--zeno-font-size-xs);
      color: var(--zeno-color-text-secondary);
      font-family: var(--zeno-font-family-sans);
    }
    .motion-demo__track {
      position: relative;
      height: 28px;
      border-radius: var(--zeno-radius-sm);
      box-shadow: inset 0 0 0 1px var(--zeno-color-border-subtle);
    }
    .motion-demo__marker {
      position: absolute;
      top: 4px;
      left: 4px;
      width: 20px;
      height: 20px;
      border-radius: var(--zeno-radius-sm);
      background: var(--zeno-color-neutral-solid);
      transition-property: transform, background-color;
    }
    [data-moved] .motion-demo__marker {
      transform: translateX(calc(16rem * var(--zeno-motion-travel)));
      background: var(--zeno-color-accent-solid);
    }
    .motion-demo__bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--zeno-spacing-3);
      margin-block-end: var(--zeno-spacing-4);
    }
    .motion-demo__note {
      margin: 0 0 var(--zeno-spacing-4);
      max-width: 40rem;
      color: var(--zeno-color-text-secondary);
      font-size: var(--zeno-font-size-sm);
      line-height: var(--zeno-font-line-height-normal);
    }
  </style>
`;

function toggleMoved(event: Event): void {
  const demo = (event.currentTarget as HTMLElement)
    .closest('.motion-demo-wrap')
    ?.querySelector('.motion-demo');
  demo?.toggleAttribute('data-moved');
}

function playButton(): TemplateResult {
  return html`<div class="motion-demo__bar">
    <zeno-button size="sm" @click=${toggleMoved}>Play</zeno-button>
  </div>`;
}

const meta = {
  title: 'Foundations/Motion',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** Every step on the curve `out`. The more often something moves, the shorter its step. */
export const Durations: Story = {
  render: () => html`
    ${styles}
    <div class="motion-demo-wrap">
      ${playButton()}
      <div class="motion-demo">
        ${DURATIONS.map(
          ([name, value, use]) => html`
            <div class="motion-demo__row">
              <span class="motion-demo__name"
                >${name} ${value}
                <span class="motion-demo__use">${use}</span></span
              >
              <div class="motion-demo__track">
                <span
                  class="motion-demo__marker"
                  style="transition-duration: var(--zeno-motion-duration-${name}); transition-timing-function: var(--zeno-motion-easing-out)"
                ></span>
              </div>
            </div>
          `
        )}
      </div>
    </div>
  `,
};

/** Every curve over 700ms, slow enough to see its shape. */
export const Curves: Story = {
  render: () => html`
    ${styles}
    <div class="motion-demo-wrap">
      ${playButton()}
      <div class="motion-demo">
        ${CURVES.map(
          ([name, use]) => html`
            <div class="motion-demo__row">
              <span class="motion-demo__name"
                >${name}<span class="motion-demo__use">${use}</span></span
              >
              <div class="motion-demo__track">
                <span
                  class="motion-demo__marker"
                  style="transition-duration: var(--zeno-motion-duration-2xl); transition-timing-function: var(--zeno-motion-easing-${name})"
                ></span>
              </div>
            </div>
          `
        )}
      </div>
    </div>
  `,
};

/**
 * Press and hold: the button gives a little (scale .98) in 100ms, with no
 * lift on hover. Press Tab to see the focus ring: a 2px outline set off from
 * the control, shown at once.
 */
export const PressAndFocus: Story = {
  name: 'Press and focus',
  render: () => html`
    ${styles}
    <p class="motion-demo__note">
      Hold a button down to see the press. Press Tab to move the focus ring.
    </p>
    <div class="motion-demo__bar">
      <zeno-button>Save changes</zeno-button>
      <zeno-button variant="secondary">Cancel</zeno-button>
      <zeno-button variant="outline">Export</zeno-button>
      <zeno-button variant="ghost">Skip</zeno-button>
      <zeno-button variant="destructive">Delete guest</zeno-button>
    </div>
    <div class="motion-demo__bar">
      <zeno-checkbox label="Plus-one allowed"></zeno-checkbox>
      <zeno-switch label="Text reminders"></zeno-switch>
      <zeno-chip clickable>Attending</zeno-chip>
      <zeno-link href="#">View guest list</zeno-link>
    </div>
    <div style="max-width: 20rem">
      <zeno-input label="Guest name" placeholder="Maya Jordan"></zeno-input>
    </div>
  `,
};

function openOverlay(event: Event, selector: string): void {
  const root = (event.currentTarget as HTMLElement).closest(
    '.motion-demo-wrap'
  );
  root?.querySelector<HTMLElement & { show(): void }>(selector)?.show();
}

/**
 * Popovers grow from the side that touches their trigger (240ms in, 160ms
 * out). The dialog comes in from scale .98 over 320ms and leaves over 240ms.
 * The drawer rides the sheet curve.
 */
export const Overlays: Story = {
  render: () => html`
    ${styles}
    <div class="motion-demo-wrap">
      <div class="motion-demo__bar">
        <div style="width: 14rem">
          <zeno-select
            label="Meal"
            placeholder="Choose a meal"
            .options=${[
              { value: 'fish', label: 'Fish' },
              { value: 'beef', label: 'Beef' },
              { value: 'vegetarian', label: 'Vegetarian' },
            ]}
          ></zeno-select>
        </div>
        <zeno-toggletip label="About meals">
          <p>Guests choose a meal when they reply.</p>
        </zeno-toggletip>
        <zeno-button
          variant="secondary"
          @click=${(event: Event) => openOverlay(event, 'zeno-modal')}
          >Open dialog</zeno-button
        >
        <zeno-button
          variant="secondary"
          @click=${(event: Event) => openOverlay(event, 'zeno-drawer')}
          >Open drawer</zeno-button
        >
      </div>
      <zeno-modal heading="Remove guest?">
        <p>Maya Jordan will no longer get messages about this event.</p>
        <zeno-button slot="footer" variant="ghost">Cancel</zeno-button>
        <zeno-button slot="footer" variant="destructive">Remove</zeno-button>
      </zeno-modal>
      <zeno-drawer heading="Guest details" placement="end">
        <p>Maya Jordan, party of two, replied yes.</p>
      </zeno-drawer>
    </div>
  `,
};

/** The same markers with reduced motion forced: they change colour in place. */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  globals: { motion: 'reduce' },
  render: Durations.render,
};
