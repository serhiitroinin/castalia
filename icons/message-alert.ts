import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { bubble, bubbleMedia, bubbleSlot, toSlot, type BubbleSlot } from './message.ts';

/** circle-alert's exclamation: stem 4.5, dot centre 3.05 below the stem's end (7.55 end to end). */
const STEM = 4.5;
const DOT_GAP = 3.05;

/**
 * circle-alert's exclamation on the slot centre. When the slot is shorter than the mark (message at 16, 6 end
 * to end), the stem gives up the length; the dot keeps 1.4 strokes from the stem's end so the two stay apart.
 */
export function bubbleExclamation(ctx: Ctx, slot: BubbleSlot): Element[] {
  const k = ctx.stroke / ctx.s(1);
  const total = Math.min(STEM + DOT_GAP, 2 * slot.hy);
  const gap = Math.min(DOT_GAP, Math.max((total * DOT_GAP) / (STEM + DOT_GAP), 1.4 * k));
  return toSlot(ctx, slot, exclamation(ctx, ctx.s(total - gap), ctx.s(gap)));
}

/** Message-alert: message's bubble holding circle-alert's exclamation. Solid: filled bubble, mark cut out. */
export default defineIcon({
  id: 'message-alert',
  tier: 'standard',
  tags: ['chat', 'comment', 'error', 'warning', 'failed', 'exclamation'],
  category: 'communication',
  solid: true,
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleExclamation(ctx, bubbleSlot(ctx))),
});
