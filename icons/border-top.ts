import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-top: the top edge solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-top',
  tier: 'standard',
  tags: ['top edge', 'cells', 'table', 'spreadsheet', 'format', 'above'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'top'),
});
