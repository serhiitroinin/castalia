import { defineIcon } from '@castalia/dsl';
import { bubbleMedia } from './message.ts';
import { bubbleCheck } from './message-check.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/** Message-circle-check: message-circle's round bubble holding message-check's check. No solid. */
export default defineIcon({
  id: 'message-circle-check',
  tier: 'standard',
  tags: ['chat', 'comment', 'delivered', 'read', 'approved', 'done'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), bubbleCheck(ctx, roundBubbleSlot(ctx))),
});
