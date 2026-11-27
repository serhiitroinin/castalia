import { defineIcon, elementGeometry, geometry as G, path, type Ctx, type Element } from '@castalia/dsl';
import { HEART, HEART16, is16 } from './heart-plus.ts';
import { bubbleMedia, type BubbleSlot } from './message.ts';
import { roundBubble, roundBubbleSlot } from './message-circle.ts';

/**
 * circle-heart's small heart (heart's own outline, scaled about its middle (12, 12.3)) on the round slot
 * centre: 0.5 at 24, 0.46 at 20, 0.44 at 16 (the hinted outline), so the lobes clear the bubble by a stroke.
 */
export function roundHeart(ctx: Ctx, slot: BubbleSlot): Element {
  const { s, grid, stroke } = ctx;
  const k = stroke / s(1);
  const f = k > 2 ? 0.44 : k > 1.6 ? 0.46 : 0.5;
  const [cx, cy] = slot.c;
  const [sp] = elementGeometry(path(is16(ctx) ? HEART16 : HEART), grid);
  const small = G.mapSubpath(sp!, ([x, y]) => [s(cx + (x - 12) * f), s(cy - 0.1 + (y - 12.3) * f)]);
  return path(G.subpathsToD([small]));
}

/** Message-circle-heart: message-circle's round bubble holding circle-heart's small heart. No solid. */
export default defineIcon({
  id: 'message-circle-heart',
  tier: 'standard',
  tags: ['chat', 'comment', 'like', 'love', 'favourite', 'reaction'],
  category: 'communication',
  parts: (ctx) => bubbleMedia(roundBubble(ctx), [roundHeart(ctx, roundBubbleSlot(ctx))]),
});
