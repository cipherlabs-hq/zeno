// Registers <zeno-postal-icon>. Safe to import more than once.
import { ZenoPostalIcon } from './zeno-postal-icon.js';

export { ZenoPostalIcon };

if (!customElements.get('zeno-postal-icon'))
  customElements.define('zeno-postal-icon', ZenoPostalIcon);
