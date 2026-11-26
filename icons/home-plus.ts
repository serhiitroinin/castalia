import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { BADGE_ARM } from './heart-plus.ts';
import { badgedHome, HOME_BADGE_C } from './home.ts';

/** heart-plus's badge plus (circle-plus's mark cut to arms 2.75) on the house's corner badge. */
export function homeBadgePlus({ p }: Ctx): Element[] {
  const [x, y] = HOME_BADGE_C;
  const a = BADGE_ARM;
  return [line(p(x - a, y), p(x + a, y)), line(p(x, y - a), p(x, y + a))];
}

/**
 * Home-plus: home's house (door dropped) with the badge plus over the lower-right corner, the house cut back
 * around it with the badge gap. Solid: the filled house notched along the same line, the plus in the notch.
 */
export default defineIcon({
  id: 'home-plus',
  tier: 'standard',
  tags: ['house', 'home', 'add', 'create', 'plus', 'property'],
  category: 'navigation',
  solid: true,
  parts: (ctx) => badgedHome(ctx, homeBadgePlus(ctx)),
});
