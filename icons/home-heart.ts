import { defineIcon, geometry as G, parsePath, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { HEART } from './heart-plus.ts';
import { badgedHome } from './home.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35), as folder-heart. */
const HEART_C: Vec = [12, 12.3];
/** Badge heart centre (UI units): the rulebook badge, a quarter up since the point carries the weight down. */
const HEART_BADGE_C: Vec = [18, 17.75];

/** heart-plus's heart shrunk to the corner badge: 7.5 wide (lobes read smaller than a plus's arms). */
function badgeHeart({ p }: Ctx): Element[] {
  const f = 7.5 / 18;
  const [cx, cy] = HEART_BADGE_C;
  const sps = parsePath(HEART).map((sp) => G.mapSubpath(sp, ([x, y]) => p(cx + (x - HEART_C[0]) * f, cy + (y - HEART_C[1]) * f)));
  return [path(G.subpathsToD(sps))];
}

/**
 * Home-heart: home's house (door dropped) with heart-plus's heart as the corner badge, bottom right, the
 * house cut back around it. At 16 the stroke closes the badge into a small solid heart. No solid.
 */
export default defineIcon({
  id: 'home-heart',
  tier: 'standard',
  tags: ['house', 'home', 'favourite', 'love', 'like', 'wishlist'],
  category: 'navigation',
  parts: (ctx) => badgedHome(ctx, badgeHeart(ctx), HEART_BADGE_C),
});
