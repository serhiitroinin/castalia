import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-right: the right edge solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-right',
  tier: 'standard',
  tags: ['right edge', 'cells', 'table', 'spreadsheet', 'format', 'column'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'right'),
});
