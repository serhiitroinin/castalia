import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/** circle-plus's plus (arms `markArm` 4), capped at the slot's half-size (3 at 16), on the slot centre. */
export function bubblePlus(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { p } = ctx;
  const a = Math.min(markArm, slot.r);
  return toSlot(ctx, slot, [line(p(12 - a, 12), p(12 + a, 12)), line(p(12, 12 - a), p(12, 12 + a))]);
}

/** Message-plus: message's bubble holding circle-plus's plus. Solid: filled bubble, plus cut out. */
export default defineIcon({
  id: 'message-plus',
  tier: 'standard',
  tags: ['chat', 'comment', 'new message', 'compose', 'create', 'add'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bubbleMedia(bubble(ctx), bubblePlus(ctx, bubbleSlot(ctx))),
});
