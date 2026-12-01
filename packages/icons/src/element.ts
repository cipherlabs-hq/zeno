// Registers <zeno-icon>, and <zeno-postal-icon> under its old name. Safe to
// import more than once, and next to @usezeno/core: if core has defined
// zeno-icon already, that element draws the same postal icons by the same
// names, so this one stays out of the way.
import { ZenoIcon, ZenoPostalIcon } from './zeno-icon.js';

export { ZenoIcon, ZenoPostalIcon };

if (!customElements.get('zeno-icon'))
  customElements.define('zeno-icon', ZenoIcon);
if (!customElements.get('zeno-postal-icon'))
  customElements.define('zeno-postal-icon', ZenoPostalIcon);

declare global {
  interface HTMLElementTagNameMap {
    'zeno-icon': ZenoIcon;
  }
}
