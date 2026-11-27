import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedHome } from './home.ts';

/** The shared corner plus (`_badge.ts`) on the house's corner badge. */
export const homeBadgePlus = (ctx: Ctx): Element[] => cornerGlyph(ctx, 'plus');

/**
 * Home-plus: home's house (door dropped) with `_badge`'s corner plus (the rulebook badge, bottom right), the house
 * cut back around it with the badge gap. Solid: the filled house notched along the same line, the plus in the notch.
 */
export default defineIcon({
  id: 'home-plus',
  tier: 'standard',
  tags: ['house', 'home', 'add', 'create', 'plus', 'property'],
  category: 'navigation',
  solid: true,
  parts: (ctx) => badgedHome(ctx, homeBadgePlus(ctx), BADGE_C),
});
