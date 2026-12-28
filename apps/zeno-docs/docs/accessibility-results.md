---
title: Accessibility test results
description: Every accessibility check Zeno runs, the result for each part, what failed at first, and what nobody has tested yet.
slug: /accessibility/results
---

# Accessibility test results

Tested on 27 December 2026, on the code that follows version 0.7.0. These are
automated tests, including automated key presses. No person has tested
Zeno with a screen reader yet, and this is not a claim of conformance to
WCAG, Section 508 or any other standard.

## Each part

Sixteen parts on native HTML: button, link, input, date and time, textarea,
select, checkbox with radio and switch, field, badge with tag, card, table,
alert, tabs, disclosure, loading, and layout.

| Check                                                                                        | Based on (WCAG 2.2)        | Parts that pass | Browser engines           |
| -------------------------------------------------------------------------------------------- | -------------------------- | --------------- | ------------------------- |
| No axe-core violations, light and dark                                                       | many                       | 16 of 16        | Chromium, Firefox, WebKit |
| Tab reaches every control in order, shows a focus ring of 2 px or more, and never gets stuck | 2.1.1, 2.1.2, 2.4.3, 2.4.7 | 16 of 16        | Chromium, Firefox         |
| Fits a page 320 px wide                                                                      | 1.4.10                     | 16 of 16        | Chromium, Firefox, WebKit |
| Text at twice the size is not cut off                                                        | 1.4.4                      | 16 of 16        | Chromium, Firefox, WebKit |
| Text with wider spacing is not cut off                                                       | 1.4.12                     | 16 of 16        | Chromium, Firefox, WebKit |
| Every control takes a press over at least 24 by 24 px                                        | 2.5.8                      | 16 of 16        | Chromium, Firefox, WebKit |
| Fits a right-to-left page                                                                    |                            | 16 of 16        | Chromium, Firefox, WebKit |
| Every control keeps an edge in forced colours (Windows contrast themes)                      | 1.4.11                     | 16 of 16        | Chromium, Firefox         |

WebKit is left out of two rows. Safari skips links and buttons with Tab
unless a setting is on, and it has no forced colours.

## Chosen and busy, in forced colours

A contrast theme removes backgrounds and shadows. In Chromium and Firefox, a
chosen toggle button, checkbox, switch, radio button, tab, option, card and
table row can each be told from a resting one, and a busy button hides its
label behind the spinner.

## With React Aria

Run in Chromium, Firefox and WebKit, with Zeno's classes:

- Tabs and menus move with the arrow keys.
- Focus stays inside an open dialog. Escape closes it, and focus goes back to
  the button that opened it. The same is true of a menu.
- A toast is in a named region, and the keyboard can dismiss it.
- The select, menu, dialog, sheet and toast have no axe-core violations.

## What failed first

These tests are new, and Zeno did not pass all of them. Each of these is
fixed, for the release after 0.7.0:

- In forced colours, **buttons** had no edge and read as plain text.
- In forced colours, a **selected tab** looked like the others. A selected
  menu item, option or table row was marked with too little.
- In forced colours, a **busy button** drew its spinner over its label.
- A **small checkbox, radio button or switch** took presses over less than
  24 px.

## What nobody has tested

- Any screen reader. There is [a test plan](/accessibility/screen-readers)
  for people who use one.
- A real Windows contrast theme, a real phone, or the browsers as people
  install them. The tests use Playwright's builds, and forced colours are
  emulated.
- Voice control, switch access and screen magnifiers.
- A whole page or product. Zeno's parts passing does not make the page around
  them accessible.

The tests are in
[`packages/styles/test/browser`](https://github.com/cipherlabs-hq/zeno/tree/main/packages/styles/test/browser),
and run on every change.
