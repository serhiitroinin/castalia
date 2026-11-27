import { defineIcon, elementGeometry, geometry as G, path, type Ctx, type Element } from '@castalia/dsl';
import { HEART, HEART16, is16 } from './heart-plus.ts';
import { bubble, bubbleMedia, bubbleSlot, type BubbleSlot } from './message.ts';

/**
 * heart's outline (the hinted one at 16) scaled into the slot, as circle-heart's `ringHeart`: circle-heart's
 * 0.56 (0.5 at 16), shrunk until its 18 × 16.1 centreline box fits the slot, its middle (12, 12.3) on the
 * slot centre.
 */
export function bubbleHeart(ctx: Ctx, slot: BubbleSlot): Element[] {
  const { s, grid } = ctx;
  const k = Math.min(is16(ctx) ? 0.5 : 0.56, (2 * slot.hy) / 16.1, (2 * slot.hx) / 18);
  const [sp] = elementGeometry(path(is16(ctx) ? HEART16 : HEART), grid);
  const [cx, cy] = slot.c;
  const small = G.mapSubpath(sp!, ([x, y]) => [s(cx + (x - 12) * k), s(cy + (y - 12.3) * k)]);
  return [path(G.subpathsToD([small]))];
}

/** Message-heart: message's bubble holding a small heart (heart's own outline, scaled). No solid. */
export default defineIcon({
  id: 'message-heart',
  tier: 'standard',
  tags: ['chat', 'comment', 'love', 'like', 'favourite', 'reaction'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(bubble(ctx), bubbleHeart(ctx, bubbleSlot(ctx))),
});
