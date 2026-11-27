import { defineIcon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { scaledCheck } from './check.ts';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/**
 * circle-check's check (the `check` glyph scaled 0.55, 0.5 at 16; heel reach 1.2), shrunk further only if the
 * slot is shorter than its half-height (5.5 × scale), placed on the slot centre.
 */
export function bubbleCheck(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { p, s, stroke } = ctx;
  const k = Math.min(stroke / s(1) > 2 ? 0.5 : 0.55, slot.hy / 5.5, slot.hx / 7.5);
  const [a, b, c] = scaledCheck(k);
  return toSlot(ctx, slot, [polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)])]);
}

/** Message-check: message's bubble holding circle-check's check. No solid. */
export default defineIcon({
  id: 'message-check',
  tier: 'standard',
  tags: ['chat', 'comment', 'delivered', 'read', 'approved', 'done'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleCheck(ctx, bubbleSlot(ctx))),
});
