import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-x: user-plus's person with the mail badge's x (heart-plus's plus turned 45°) at the corner, the right
 * shoulder cut back around it with the badge gap. Remove or block a person. Solid: head and shoulders filled, the
 * shoulders notched along the same line.
 */
export default defineIcon({
  id: 'user-x',
  tier: 'standard',
  tags: ['person', 'remove', 'block', 'cancel', 'account', 'unfollow'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, mailBadgeGlyph(ctx, 'x')),
});
