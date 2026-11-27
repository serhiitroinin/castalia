import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-horizontal: the middle horizontal rule solid, the rest of the grid dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-horizontal',
  tier: 'standard',
  tags: ['horizontal', 'rows', 'divider', 'cells', 'table', 'spreadsheet'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'h'),
});
