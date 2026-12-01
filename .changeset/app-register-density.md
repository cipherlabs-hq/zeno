---
'@usezeno/tokens': minor
'@usezeno/core': minor
---

`data-register="app"` follows Linear's density, still in IBM Plex Sans:

- Body 13px on a 19.5px line (was 14px), letter-spacing -0.01em. The register's type scale moves down with it: `sm` 12px, `md` 13px, `lg` 14px, `xl` 16px, `2xl` 18px, `3xl` 20px.
- Details 12px on a 16px line, as new tokens `--zeno-font-size-detail` and `--zeno-font-line-height-detail` (12px and 1.3333 outside the register).
- Weights 400, 510 and 590 on Plex Sans's variable axis (`--zeno-font-weight-regular`, `-medium`, `-semibold`).
- Controls 28px, 24px compact (were 32px and 28px): `--zeno-control-height-xs` to `-xl` are 20, 24, 28, 32 and 36px.
- New row tokens for app markup: `--zeno-size-row-nav` (28px), `--zeno-size-row-table` (36px) and `--zeno-size-row-table-header` (32px); 36, 48 and 40px outside the register. Zeno's own elements do not read them yet.
- Tabular numerals stay on.
- On a coarse pointer controls stay at least 44px, nav rows go to 44px, and text fields use at least 16px type so iOS Safari does not zoom in. New token `--zeno-font-size-field-min` (0px, no floor, outside the register); `zeno-input`, `zeno-textarea`, `zeno-combobox` and the `zeno-select` search field read it (the date picker's field is a button, which iOS does not zoom).

Nothing changes outside `data-register="app"`.

The registers also follow one discipline (the Sift reference): few sizes, hierarchy from colour, flat surfaces.

- Type roles, one short scale per register: `--zeno-font-size-display`, `-lead`, `-heading`, `-body` and `-detail`. The app register uses three sizes (13 body, 12 details, 16 heading; lead and display point at body and heading). The editorial register uses display (36 to 56px, fluid), lead 20px, body 17px and detail 14px. The Tokens page has the table.
- New `--zeno-color-border-hairline` (8% ink in light, 8% white in dark), `--zeno-color-border-divider` (table and list rows; the subtle border by default), `--zeno-color-border-surface` (a card's outline; none by default) and `--zeno-shadow-surface` (a card's shadow; `xs` by default). `zeno-card` at its default elevation and `zeno-data-table` read them. In the app register cards are flat with a 1px hairline and no shadow, and table rows divide with hairlines. Outside the register nothing changes.
