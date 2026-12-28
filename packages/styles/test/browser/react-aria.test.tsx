import { type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  Button,
  Checkbox,
  Dialog,
  DialogTrigger,
  Disclosure,
  DisclosurePanel,
  FieldError,
  Heading,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  ModalOverlay,
  Popover,
  Radio,
  RadioGroup,
  Select,
  SelectValue,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  TextField,
  ToggleButton,
  Tooltip,
  TooltipTrigger,
  UNSTABLE_Toast as Toast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as ToastRegion,
} from 'react-aria-components';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import {
  expectAccessible,
  look,
  nextFrame,
  settled,
  stage,
} from './helpers.js';

// The same classes on React Aria's components. These tests pin what the
// stylesheet relies on: the attributes React Aria really sets, and that a
// component with a Zeno class takes the same look as the native element.

const PAINT = ['background-color', 'color', 'box-shadow', 'opacity', 'height'];

let root: Root | undefined;

afterEach(() => {
  root?.unmount();
  root = undefined;
});

async function render(ui: ReactElement): Promise<HTMLElement> {
  const main = stage();
  root = createRoot(main);
  root.render(ui);
  await expect.poll(() => main.childElementCount).toBeGreaterThan(0);
  await document.fonts.ready;
  await nextFrame();
  return main;
}

const px = (element: Element, property: string) =>
  getComputedStyle(element).getPropertyValue(property);

describe('React Aria components with Zeno classes', () => {
  it('marks its components with data-rac, which the hover rules rely on', async () => {
    const main = await render(<Button className="zeno-button">Save</Button>);
    expect(main.querySelector('button')!.hasAttribute('data-rac')).toBe(true);
  });

  it('Button looks like the native button, resting, hovered, pressed and disabled', async () => {
    const main = await render(
      <>
        <Button
          className="zeno-button"
          data-variant="outline"
          data-tone="neutral"
        >
          Save
        </Button>
        <button
          className="zeno-button"
          data-variant="outline"
          data-tone="neutral"
        >
          Save
        </button>
        <Button className="zeno-button" isDisabled>
          Save
        </Button>
        <button className="zeno-button" disabled>
          Save
        </button>
      </>
    );
    const [aria, native, ariaOff, nativeOff] = main.querySelectorAll('button');
    expect(look(aria, PAINT)).toEqual(look(native, PAINT));
    expect(look(ariaOff, PAINT)).toEqual(look(nativeOff, PAINT));

    await userEvent.hover(aria);
    await settled();
    expect(aria.hasAttribute('data-hovered')).toBe(true);
    const ariaHover = look(aria, PAINT);
    await userEvent.hover(native);
    await settled();
    expect(look(native, PAINT)).toEqual(ariaHover);
  });

  it('Button isPending draws the spinner', async () => {
    const main = await render(
      <Button className="zeno-button" isPending>
        Saving
      </Button>
    );
    const button = main.querySelector('button')!;
    expect(button.hasAttribute('data-pending')).toBe(true);
    expect(getComputedStyle(button, '::after').animationName).toBe('zeno-spin');
  });

  it('ToggleButton takes the pressed look when selected', async () => {
    const main = await render(
      <>
        <ToggleButton
          className="zeno-button"
          data-variant="ghost"
          defaultSelected
        >
          Bold
        </ToggleButton>
        <button
          className="zeno-button"
          data-variant="ghost"
          aria-pressed="true"
        >
          Bold
        </button>
      </>
    );
    const [aria, native] = main.querySelectorAll('button');
    expect(look(aria, PAINT)).toEqual(look(native, PAINT));
  });

  it('Checkbox, Radio and Switch draw their state from the label around them', async () => {
    const main = await render(
      <>
        <Checkbox className="zeno-choice" defaultSelected>
          <span className="zeno-checkbox" />
          Agree
        </Checkbox>
        <label className="zeno-choice">
          <input className="zeno-checkbox" type="checkbox" defaultChecked />
          Agree
        </label>
        <Switch className="zeno-choice" defaultSelected>
          <span className="zeno-switch" />
          Remind me
        </Switch>
        <label className="zeno-choice">
          <input
            className="zeno-switch"
            type="checkbox"
            role="switch"
            defaultChecked
          />
          Remind me
        </label>
        <RadioGroup className="zeno-fieldset" defaultValue="fish">
          <Label className="zeno-legend">Meal</Label>
          <Radio className="zeno-choice" value="fish">
            <span className="zeno-radio" />
            Fish
          </Radio>
          <Radio className="zeno-choice" value="chicken">
            <span className="zeno-radio" />
            Chicken
          </Radio>
        </RadioGroup>
      </>
    );
    await settled();
    const box = ['background-color', 'border-top-color', 'width', 'height'];
    const [ariaCheck, nativeCheck] = main.querySelectorAll('.zeno-checkbox');
    expect(look(ariaCheck, box)).toEqual(look(nativeCheck, box));
    expect(getComputedStyle(ariaCheck, '::before').opacity).toBe('1');
    const [ariaSwitch, nativeSwitch] = main.querySelectorAll('.zeno-switch');
    const track = ['background-color', 'width', 'height'];
    expect(look(ariaSwitch, track)).toEqual(look(nativeSwitch, track));
    const [on, off] = main.querySelectorAll('.zeno-radio');
    expect(getComputedStyle(on, '::before').opacity).toBe('1');
    expect(getComputedStyle(off, '::before').opacity).toBe('0');

    // And they still work: the label toggles the control.
    await userEvent.click(main.querySelector('.zeno-choice')!);
    await settled();
    expect(getComputedStyle(ariaCheck, '::before').opacity).toBe('0');
    await expectAccessible(main);
  });

  it('TextField lays out label, input, help and error, and shows invalid', async () => {
    const main = await render(
      <TextField className="zeno-field" isInvalid>
        <Label className="zeno-label">Email</Label>
        <Input className="zeno-input" />
        <Text className="zeno-field-hint" slot="description">
          We only use it to sign you in.
        </Text>
        <FieldError className="zeno-field-error">
          Enter an email address.
        </FieldError>
      </TextField>
    );
    const input = main.querySelector('input')!;
    expect(input.hasAttribute('data-invalid')).toBe(true);
    const native = document.createElement('input');
    native.className = 'zeno-input';
    native.setAttribute('aria-invalid', 'true');
    native.setAttribute('aria-label', 'x');
    main.append(native);
    expect(px(input, 'border-top-color')).toBe(px(native, 'border-top-color'));
    native.remove();
    await expectAccessible(main);
  });

  it('Tabs mark the selected tab and move with the arrow keys', async () => {
    const main = await render(
      <Tabs className="zeno-tabs">
        <TabList className="zeno-tab-list" aria-label="Sections">
          <Tab className="zeno-tab" id="guests">
            Guests
          </Tab>
          <Tab className="zeno-tab" id="messages">
            Messages
          </Tab>
        </TabList>
        <TabPanel className="zeno-tab-panel" id="guests">
          The guests.
        </TabPanel>
        <TabPanel className="zeno-tab-panel" id="messages">
          The messages.
        </TabPanel>
      </Tabs>
    );
    const [first, second] = main.querySelectorAll<HTMLElement>('.zeno-tab');
    await expect.poll(() => first.hasAttribute('data-selected')).toBe(true);
    await settled();
    const mark = (tab: Element) => px(tab, 'box-shadow');
    expect(mark(first)).not.toBe(mark(second));
    first.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect.poll(() => second.hasAttribute('data-selected')).toBe(true);
    await expect
      .poll(() => main.querySelector('.zeno-tab-panel')?.textContent)
      .toBe('The messages.');
    await settled();
    await expectAccessible(main);
  });

  it('Disclosure turns its chevron and shows its panel when expanded', async () => {
    const main = await render(
      <Disclosure className="zeno-disclosure">
        <Heading>
          <Button className="zeno-disclosure-trigger" slot="trigger">
            Where do I park?
          </Button>
        </Heading>
        <DisclosurePanel className="zeno-disclosure-panel">
          Behind the hall.
        </DisclosurePanel>
      </Disclosure>
    );
    const trigger = main.querySelector('button')!;
    const closed = getComputedStyle(trigger, '::before').transform;
    await userEvent.click(trigger);
    await settled();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getComputedStyle(trigger, '::before').transform).not.toBe(closed);
    await expectAccessible(main);
  });

  it('Select opens a popover as wide as its trigger, with a styled list', async () => {
    const main = await render(
      <Select className="zeno-field" placeholder="Choose a meal">
        <Label className="zeno-label">Meal</Label>
        <Button className="zeno-select-trigger">
          <SelectValue className="zeno-select-value" />
        </Button>
        <Popover className="zeno-popover">
          <ListBox className="zeno-listbox">
            <ListBoxItem className="zeno-option" id="fish">
              Fish
            </ListBoxItem>
            <ListBoxItem className="zeno-option" id="chicken">
              Chicken
            </ListBoxItem>
          </ListBox>
        </Popover>
      </Select>
    );
    const trigger = main.querySelector<HTMLElement>('.zeno-select-trigger')!;
    expect(
      main.querySelector('.zeno-select-value')!.hasAttribute('data-placeholder')
    ).toBe(true);
    await userEvent.click(trigger);
    await expect
      .poll(() => document.querySelector('.zeno-popover'))
      .not.toBeNull();
    const popover = document.querySelector<HTMLElement>('.zeno-popover')!;
    await Promise.allSettled(popover.getAnimations().map(a => a.finished));
    expect(popover.hasAttribute('data-placement')).toBe(true);
    expect(popover.offsetWidth).toBeGreaterThanOrEqual(trigger.offsetWidth);
    const options = popover.querySelectorAll<HTMLElement>('.zeno-option');
    expect(options).toHaveLength(2);
    await expectAccessible(popover);
    await userEvent.keyboard('{ArrowDown}');
    await settled();
    const focused = popover.querySelector('.zeno-option[data-focused]')!;
    expect(px(focused, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => trigger.textContent).toContain('Fish');
  });

  it('Menu items highlight under the arrow keys', async () => {
    const main = await render(
      <MenuTrigger>
        <Button
          className="zeno-button"
          data-variant="outline"
          data-tone="neutral"
        >
          Actions
        </Button>
        <Popover className="zeno-popover">
          <Menu className="zeno-menu">
            <MenuItem className="zeno-menu-item">Edit</MenuItem>
            <MenuItem className="zeno-menu-item" data-tone="danger">
              Delete
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
    );
    await userEvent.click(main.querySelector('button')!);
    await expect
      .poll(() => document.querySelector('.zeno-menu'))
      .not.toBeNull();
    const menu = document.querySelector('.zeno-menu')!;
    await userEvent.keyboard('{ArrowDown}');
    await settled();
    const items = menu.querySelectorAll('.zeno-menu-item');
    const active = [...items].find(item => item.hasAttribute('data-focused'));
    expect(active).toBeDefined();
    expect(px(active!, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
    await expectAccessible(menu);
    await userEvent.keyboard('{Escape}');
    await expect
      .poll(() => document.activeElement)
      .toBe(main.querySelector('button'));
  });

  it('Modal and Dialog draw a centred box over a scrim', async () => {
    const main = await render(
      <DialogTrigger>
        <Button className="zeno-button">Delete</Button>
        <ModalOverlay className="zeno-overlay">
          <Modal className="zeno-modal" data-size="sm">
            <Dialog className="zeno-dialog" role="alertdialog">
              <Heading className="zeno-dialog-title" slot="title">
                Delete this guest?
              </Heading>
              <div className="zeno-dialog-body">This cannot be undone.</div>
              <div className="zeno-dialog-footer">
                <Button
                  className="zeno-button"
                  data-variant="outline"
                  data-tone="neutral"
                  slot="close"
                >
                  Cancel
                </Button>
                <Button className="zeno-button" data-variant="destructive">
                  Delete
                </Button>
              </div>
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    );
    await userEvent.click(main.querySelector('button')!);
    await expect
      .poll(() => document.querySelector('.zeno-modal'))
      .not.toBeNull();
    const overlay = document.querySelector<HTMLElement>('.zeno-overlay')!;
    const modal = document.querySelector<HTMLElement>('.zeno-modal')!;
    await Promise.allSettled(
      [...overlay.getAnimations(), ...modal.getAnimations()].map(
        a => a.finished
      )
    );
    expect(px(overlay, 'position')).toBe('fixed');
    expect(px(overlay, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
    const box = modal.getBoundingClientRect();
    expect(Math.round(box.left + box.width / 2)).toBe(
      Math.round(window.innerWidth / 2)
    );
    expect(box.width).toBe(384);
    await expectAccessible(modal);
    // Focus stays in the dialog, and goes back to what opened it.
    for (let presses = 0; presses < 4; presses++) {
      await userEvent.tab();
      expect(modal.contains(document.activeElement)).toBe(true);
    }
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('.zeno-modal')).toBeNull();
    await expect
      .poll(() => document.activeElement)
      .toBe(main.querySelector('button'));
  });

  it('a sheet slides in against the end edge, full height', async () => {
    const main = await render(
      <DialogTrigger>
        <Button className="zeno-button">Edit guest</Button>
        <ModalOverlay className="zeno-overlay" isDismissable>
          <Modal className="zeno-sheet">
            <Dialog className="zeno-dialog">
              <div className="zeno-dialog-header">
                <Heading className="zeno-dialog-title" slot="title">
                  Edit guest
                </Heading>
                <Button
                  className="zeno-button"
                  data-variant="ghost"
                  data-icon-only
                  aria-label="Close"
                  slot="close"
                >
                  ×
                </Button>
              </div>
              <div className="zeno-dialog-body">The form.</div>
            </Dialog>
          </Modal>
        </ModalOverlay>
      </DialogTrigger>
    );
    await userEvent.click(main.querySelector('button')!);
    await expect
      .poll(() => document.querySelector('.zeno-sheet'))
      .not.toBeNull();
    const sheet = document.querySelector<HTMLElement>('.zeno-sheet')!;
    await Promise.allSettled(sheet.getAnimations().map(a => a.finished));
    const box = sheet.getBoundingClientRect();
    expect(Math.round(box.right)).toBe(window.innerWidth);
    expect(Math.round(box.height)).toBe(window.innerHeight);
    expect(box.width).toBe(448);
    await expectAccessible(sheet);
    await userEvent.keyboard('{Escape}');
    await expect.poll(() => document.querySelector('.zeno-sheet')).toBeNull();
  });

  it('Toasts are a named region that the keyboard can dismiss from', async () => {
    const toasts = new ToastQueue<string>();
    const main = await render(
      <>
        <Button className="zeno-button">Send</Button>
        <ToastRegion className="zeno-toast-region" queue={toasts}>
          {({ toast }) => (
            <Toast className="zeno-toast" data-tone="success" toast={toast}>
              <ToastContent className="zeno-toast-content">
                <Text className="zeno-toast-title" slot="title">
                  {toast.content}
                </Text>
              </ToastContent>
              <Button
                className="zeno-button"
                data-variant="ghost"
                data-icon-only
                data-size="sm"
                aria-label="Dismiss"
                slot="close"
              >
                ×
              </Button>
            </Toast>
          )}
        </ToastRegion>
      </>
    );
    toasts.add('Invitation sent');
    await expect
      .poll(() => document.querySelector('.zeno-toast'))
      .not.toBeNull();
    const region = document.querySelector<HTMLElement>('.zeno-toast-region')!;
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBeTruthy();
    await expectAccessible(region);
    expect(main.querySelector('button')).not.toBeNull();
    region.querySelector<HTMLElement>('button')!.focus();
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => document.querySelector('.zeno-toast')).toBeNull();
  });

  it('Tooltip appears for keyboard focus, set off from its trigger', async () => {
    const main = await render(
      <TooltipTrigger delay={0}>
        <Button className="zeno-button" data-icon-only aria-label="Add a guest">
          +
        </Button>
        <Tooltip className="zeno-tooltip">Add a guest</Tooltip>
      </TooltipTrigger>
    );
    const before = document.createElement('input');
    before.setAttribute('aria-label', 'Before');
    main.prepend(before);
    before.focus();
    await userEvent.tab();
    await expect
      .poll(() => document.querySelector('.zeno-tooltip'))
      .not.toBeNull();
    const tooltip = document.querySelector<HTMLElement>('.zeno-tooltip')!;
    expect(tooltip.hasAttribute('data-placement')).toBe(true);
    expect(px(tooltip, 'background-color')).not.toBe('rgba(0, 0, 0, 0)');
    before.remove();
  });
});
