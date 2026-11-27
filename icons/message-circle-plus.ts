import { defineIcon } from '@castalia/dsl';
import { bubbleMedia } from './message.ts';
import { bubblePlus } from './message-plus.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/** Message-circle-plus: message-circle's round bubble holding message-plus's plus. No solid. */
export default defineIcon({
  id: 'message-circle-plus',
  tier: 'standard',
  tags: ['chat', 'comment', 'new message', 'compose', 'create', 'add'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), bubblePlus(ctx, roundBubbleSlot(ctx))),
});
