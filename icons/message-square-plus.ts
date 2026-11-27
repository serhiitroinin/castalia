import { defineIcon } from '@castalia/dsl';
import { bubble, bubbleMedia, bubbleSlot } from './message.ts';
import { bubblePlus } from './message-plus.ts';
import { SQUARE_REACH } from './message-square.ts';

/** Message-square-plus: message-square's bubble holding message-plus's plus. Solid: filled bubble, plus cut out. */
export default defineIcon({
  id: 'message-square-plus',
  tier: 'standard',
  tags: ['chat', 'comment', 'new message', 'compose', 'create', 'add'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bubbleMedia(bubble(ctx, SQUARE_REACH), bubblePlus(ctx, bubbleSlot(ctx))),
});
