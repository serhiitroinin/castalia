import { defineIcon } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { markedLens, type Lens } from './search-plus.ts';

/**
 * The zoom loupe: search's ring grown to r 8.25, centred at (10.75, 10.75), with a short handle (to 20.25,
 * 3.4 along each axis against search's 4.8), so it reads as a lens to look through rather than a search.
 */
export const ZOOM_LENS: Lens = { c: [10.75, 10.75], r: 8.25, tip: 20.25 };
/** circle-plus's full mark (arm 4): the big lens has room for it (3.75 at 16). */
export const ZOOM_ARM = 4;

/**
 * Zoom-in: the loupe (bigger lens, short handle) holding circle-plus's full-size plus, so it stays apart from
 * search-plus (search's lens, arm 3). Motion: the plus pops on hover. No solid.
 */
export default defineIcon({
  id: 'zoom-in',
  tier: 'standard',
  tags: ['magnify', 'enlarge', 'zoom', 'bigger', 'scale up', 'plus'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'plus', ZOOM_LENS, ZOOM_ARM),
  motion: { recipes: [pop(['mark'], 'hover', 'zoom')] },
});
