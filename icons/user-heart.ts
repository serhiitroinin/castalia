import { defineIcon, geometry as G, parsePath, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { HEART } from './heart-plus.ts';
import { badgedUser } from './user-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35), as folder-heart. */
const HEART_C: Vec = [12, 12.3];
/** Badge heart centre (UI units): mail-heart's, a quarter further up-left so the person's ink stays centred at 16. */
const BADGE_HEART_C: Vec = [18.25, 18.5];

/** mail-heart's badge heart (it exports none; copied): heart-plus's heart at 7 wide. */
function badgeHeart({ p }: Ctx): Element[] {
  const f = 7 / 18;
  const [cx, cy] = BADGE_HEART_C;
  const sps = parsePath(HEART).map((sp) => G.mapSubpath(sp, ([x, y]) => p(cx + (x - HEART_C[0]) * f, cy + (y - HEART_C[1]) * f)));
  return [path(G.subpathsToD(sps))];
}

/**
 * User-heart: user-plus's person with mail-heart's small heart as the corner badge, the right shoulder cut back
 * around it with the badge gap. A favourite person, a follower. No solid.
 */
export default defineIcon({
  id: 'user-heart',
  tier: 'standard',
  tags: ['person', 'favourite', 'love', 'follower', 'like', 'account'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, badgeHeart(ctx), BADGE_HEART_C),
});
