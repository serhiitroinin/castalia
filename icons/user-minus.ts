import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-minus: user-plus's person with `_badge`'s corner minus (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Remove a person. Solid: head and shoulders filled, the shoulders notched along
 * the same line.
 */
export default defineIcon({
  id: 'user-minus',
  tier: 'standard',
  tags: ['person', 'remove', 'unfollow', 'subtract', 'account', 'member'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'minus'), badgeCentre('minus')),
});
