import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-outer: the frame solid (square.ts box), the middle cross dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-outer',
  tier: 'standard',
  tags: ['outside', 'outline', 'frame', 'cells', 'table', 'spreadsheet'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'top', 'right', 'bottom', 'left'),
});
