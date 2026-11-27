import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-heart: user-plus's person with `_badge`'s corner heart (the rulebook badge, bottom right), cut back
 * around it with the badge gap. A favourite person, a follower. No solid.
 */
export default defineIcon({
  id: 'user-heart',
  tier: 'standard',
  tags: ['person', 'favourite', 'love', 'follower', 'like', 'account'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'heart'), badgeCentre('heart')),
});
