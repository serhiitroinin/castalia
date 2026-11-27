import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-vertical: the middle vertical rule solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-vertical',
  tier: 'standard',
  tags: ['vertical', 'columns', 'divider', 'cells', 'table', 'spreadsheet'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'v'),
});
