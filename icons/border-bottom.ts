import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-bottom: the bottom edge solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-bottom',
  tier: 'standard',
  tags: ['bottom edge', 'underline', 'cells', 'table', 'spreadsheet', 'format'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'bottom'),
});
