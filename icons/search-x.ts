import { defineIcon } from '@castalia/dsl';
import { markedLens } from './search-plus.ts';

/** Search-x: search-plus's lens holding circle-x's x at the same arm (half run 2.25; less at 16). No solid. */
export default defineIcon({
  id: 'search-x',
  tier: 'lean',
  tags: ['magnifier', 'find', 'clear search', 'no results', 'search', 'cancel'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'x'),
});
