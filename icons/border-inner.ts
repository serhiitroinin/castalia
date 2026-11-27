import { defineIcon } from '@castalia/dsl';
import { borderParts } from './border-all.ts';

/** Border-inner: the middle cross solid, the frame dotted: border-all's cell grid. No solid. */
export default defineIcon({
  id: 'border-inner',
  tier: 'standard',
  tags: ['inside', 'cross', 'cells', 'grid', 'table', 'spreadsheet'],
  category: 'text-editing',
  parts: (ctx) => borderParts(ctx, 'h', 'v'),
});
