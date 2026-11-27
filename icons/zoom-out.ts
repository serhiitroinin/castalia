import { defineIcon } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { markedLens } from './search-plus.ts';
import { ZOOM_ARM, ZOOM_LENS } from './zoom-in.ts';

/** Zoom-out: zoom-in with only the bar, so the pair swaps one stroke. Motion: the bar pops on hover. No solid. */
export default defineIcon({
  id: 'zoom-out',
  tier: 'standard',
  tags: ['shrink', 'reduce', 'zoom', 'smaller', 'scale down', 'minus'],
  category: 'actions',
  parts: (ctx) => markedLens(ctx, 'minus', ZOOM_LENS, ZOOM_ARM),
  motion: { recipes: [pop(['mark'], 'hover', 'zoom')] },
});
