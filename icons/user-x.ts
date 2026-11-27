import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-x: user-plus's person with `_badge`'s corner x (the rulebook badge, bottom right), cut back around it
 * with the badge gap. Remove or block a person. Solid: head and shoulders filled, the shoulders notched along
 * the same line.
 */
export default defineIcon({
  id: 'user-x',
  tier: 'standard',
  tags: ['person', 'remove', 'block', 'cancel', 'account', 'unfollow'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'x'), badgeCentre('x')),
});
