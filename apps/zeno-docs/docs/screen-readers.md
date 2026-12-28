---
title: Screen reader test plan
description: A script for testing Zeno's parts with a screen reader, for a person who uses one, and where the results go.
slug: /accessibility/screen-readers
---

# Screen reader test plan

No one has tested Zeno with a screen reader. This plan is for a person to
run, ideally someone who uses a screen reader every day. An automated test
cannot take their place.

## Results

| Screen reader | Browser | System  | Tested by | Date | Result     |
| ------------- | ------- | ------- | --------- | ---- | ---------- |
| NVDA          | Firefox | Windows |           |      | Not tested |
| JAWS          | Chrome  | Windows |           |      | Not tested |
| VoiceOver     | Safari  | macOS   |           |      | Not tested |
| VoiceOver     | Safari  | iOS     |           |      | Not tested |
| TalkBack      | Chrome  | Android |           |      | Not tested |

Failures are published here with the passes.

## Before you start

- Use the versions you use every day, with your own settings, and write them
  down.
- Each part has a page on this site with a live example. The links are below.
- For each step, note what you heard, in your own words, and whether you
  could do the task. "It worked, but it was annoying" is a result.

## The steps

| Part                                      | Do this                                                    | You should hear, in any order and wording                                    |
| ----------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [Button](/styles/button)                  | Move to each button, and press the toggle and the busy one | The name, "button", pressed or not pressed, and unavailable where it applies |
| [Link](/styles/link)                      | Move through the links                                     | The name and "link"                                                          |
| [Field](/styles/field)                    | Move into Email, then Name                                 | The label, required, and the hint. For Name, invalid and the error message   |
| [Input](/styles/input)                    | Move through each input                                    | The label and the kind of input                                              |
| [Select](/styles/select)                  | Open it, move, choose                                      | The label, the value, the position in the list, and the new value            |
| [Checkbox, radio, switch](/styles/choice) | Move to each and change it                                 | The label, the kind, the state, and the new state                            |
| [Table](/styles/table)                    | Move by cell and by row                                    | The caption, and the row and column headers of each cell                     |
| [Alert](/styles/alert)                    | Read past each alert                                       | The title and the text, in that order                                        |
| [Loading](/styles/loading)                | Read past the spinner and the skeleton                     | "Loading" once, and nothing for the skeleton                                 |
| [Disclosure](/styles/disclosure)          | Open one and read on                                       | The question, collapsed or expanded, then the answer                         |

[Tabs](/styles/tabs), [menus](/styles/menu), [dialogs](/styles/dialog) and
[toasts](/styles/toast) need script and have no working example on this site
yet, so they are not in this plan.

## Send what you found

Open an
[issue](https://github.com/cipherlabs-hq/zeno/issues) with the part, the
versions, the step and what you heard. Leave out anything private: the
repository is public.
