import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { bubbleMedia, toSlot, type BubbleSlot } from './message.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/**
 * message-x's x (half diagonal run markArm × 0.75 = 3), capped so its ends stay inside the round slot: they
 * sit on the diagonals, so the cap is r / √2 rather than r.
 */
export function roundX(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { p } = ctx;
  const D = Math.min(markArm * 0.75, slot.round ? slot.r / Math.SQRT2 + 0.25 : slot.r);
  return toSlot(ctx, slot, [line(p(12 - D, 12 - D), p(12 + D, 12 + D)), line(p(12 + D, 12 - D), p(12 - D, 12 + D))]);
}

/** Message-circle-x: message-circle's round bubble holding message-x's x. No solid. */
export default defineIcon({
  id: 'message-circle-x',
  tier: 'standard',
  tags: ['chat', 'comment', 'cancel', 'dismiss', 'clear', 'remove'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), roundX(ctx, roundBubbleSlot(ctx))),
});
