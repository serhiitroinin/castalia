import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/** circle-x's x (half diagonal run markArm × 0.75 = 3), capped at the slot's half-size, on the slot centre. */
export function bubbleX(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { p } = ctx;
  const D = Math.min(markArm * 0.75, slot.r);
  return toSlot(ctx, slot, [line(p(12 - D, 12 - D), p(12 + D, 12 + D)), line(p(12 + D, 12 - D), p(12 - D, 12 + D))]);
}

/** Message-x: message's bubble holding circle-x's x. Solid: filled bubble, x cut out. */
export default defineIcon({
  id: 'message-x',
  tier: 'standard',
  tags: ['chat', 'comment', 'cancel', 'dismiss', 'clear', 'remove'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleX(ctx, bubbleSlot(ctx))),
});
