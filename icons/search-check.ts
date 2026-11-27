import { defineIcon } from '@castalia/dsl';
import { markedLens } from './search-plus.ts';

/** Search-check: search-plus's lens holding check.ts's mark, 6 wide (narrower at 16 so it keeps a stroke clear of the ring). No solid. */
export default defineIcon({
  id: 'search-check',
  tier: 'lean',
  tags: ['magnifier', 'find', 'found', 'verified', 'search', 'check'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'check'),
});
