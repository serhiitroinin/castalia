import { defineIcon } from '@castalia/dsl';
import { bubbleMedia } from './message.ts';
import { bubbleExclamation } from './message-alert.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/** Message-circle-alert: message-circle's round bubble holding message-alert's exclamation. No solid. */
export default defineIcon({
  id: 'message-circle-alert',
  tier: 'standard',
  tags: ['chat', 'comment', 'error', 'warning', 'failed', 'exclamation'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), bubbleExclamation(ctx, roundBubbleSlot(ctx))),
});
