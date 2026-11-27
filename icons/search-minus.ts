import { defineIcon } from '@castalia/dsl';
import { markedLens } from './search-plus.ts';

/** Search-minus: search-plus with only the bar, so the pair swaps one stroke. No solid. */
export default defineIcon({
  id: 'search-minus',
  tier: 'lean',
  tags: ['magnifier', 'find', 'remove', 'lookup', 'search', 'minus'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'minus'),
});
