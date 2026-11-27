import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedHome } from './home.ts';

/**
 * Home-heart: home's house (door dropped) with `_badge`'s corner heart (the rulebook badge, bottom right), cut
 * back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'home-heart',
  tier: 'standard',
  tags: ['house', 'home', 'favourite', 'love', 'like', 'wishlist'],
  category: 'navigation',
  parts: (ctx) => badgedHome(ctx, cornerGlyph(ctx, 'heart'), badgeCentre('heart')),
});
