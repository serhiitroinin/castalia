import { defineIcon, elementGeometry, geometry as G, path, type Ctx, type Element } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';
import { HEART, HEART16, is16 } from './heart-plus.ts';

/**
 * heart's outline scaled into the ring: 0.56 at 20 and up, 0.5 at 16 (the hinted outline), so its lobes
 * clear the ring by more than a stroke. Scaled about the heart's own middle (12, 12.3) and set 0.1 up, so
 * the small heart sits on the ring's centre.
 */
export function ringHeart(ctx: Ctx): Element {
  const { s, grid } = ctx;
  const k = is16(ctx) ? 0.5 : 0.56;
  const [sp] = elementGeometry(path(is16(ctx) ? HEART16 : HEART), grid);
  const small = G.mapSubpath(sp!, ([x, y]) => [s(12 + (x - 12) * k), s(12.2 + (y - 12.3) * k)]);
  return path(G.subpathsToD([small]));
}

/** circle-play's ring holding a small heart (heart's own outline, scaled). Solid: filled disc, heart cut out. */
export default defineIcon({
  id: 'circle-heart',
  tier: 'lean',
  tags: ['favourite', 'love', 'like', 'heart', 'care', 'circle'],
  category: 'status',
  parts: (ctx) => ringMedia(ctx, [ringHeart(ctx)]),
});
