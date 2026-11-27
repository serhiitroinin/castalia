import { defineIcon } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot } from './message.ts';
import { bubbleHeart } from './message-heart.ts';
import { SQUARE_REACH } from './message-square.ts';

/** Message-square-heart: message-square's bubble holding message-heart's small heart. No solid. */
export default defineIcon({
  id: 'message-square-heart',
  tier: 'standard',
  tags: ['chat', 'comment', 'love', 'like', 'favourite', 'reaction'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx, SQUARE_REACH), bubbleHeart(ctx, bubbleSlot(ctx))),
});
