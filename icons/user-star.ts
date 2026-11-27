import { defineIcon, type Ctx, type Vec } from '@castalia/dsl';
import { softStar } from './shield-star.ts';
import { badgedUser, is16 } from './user-plus.ts';

/** Badge star centre (UI units): heart-plus's badge, half a unit past the rulebook's; at 16 the rulebook's own. */
const starC = (ctx: Ctx): Vec => (is16(ctx) ? [18, 18] : [18.5, 18.5]);

/**
 * shield-star's soft star at badge size: radius 3.5; at 16 its points go sharp (as shield-star) and it grows to 4,
 * so the stroke leaves it a counter.
 */
const badgeStar = (ctx: Ctx) => [softStar(ctx, starC(ctx), is16(ctx) ? 4 : 3.5)];

/**
 * User-star: user-plus's person with shield-star's soft star as the corner badge, the right shoulder cut back
 * around it with the badge gap. A featured or favourite person. No solid.
 */
export default defineIcon({
  id: 'user-star',
  tier: 'standard',
  tags: ['person', 'favourite', 'featured', 'starred', 'account', 'rating'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, badgeStar(ctx), starC(ctx)),
});
