import { defineIcon } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { thumbsHand } from './thumbs-up.ts';

/** thumbs-up mirrored top to bottom: dislike, reject. Solid: filled, the cuff seam cut out. */
export default defineIcon({
  id: 'thumbs-down',
  tier: 'standard',
  tags: ['dislike', 'reject', 'downvote', 'bad', 'feedback', 'hand'],
  category: 'status',
  solid: true,
  parts: (ctx) => thumbsHand(ctx, true),
  motion: { recipes: [pop(['hand'], 'state', 'dislike')] },
});
