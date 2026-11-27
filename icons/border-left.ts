import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-left: the left edge solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-left',
  tier: 'standard',
  tags: ['left edge', 'cells', 'table', 'spreadsheet', 'format', 'column'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'left'),
});
