import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-minus: user-plus with only the bar, so the pair swaps one stroke. Remove a person. Solid: head and
 * shoulders filled, the shoulders notched along the same line.
 */
export default defineIcon({
  id: 'user-minus',
  tier: 'standard',
  tags: ['person', 'remove', 'unfollow', 'subtract', 'account', 'member'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, mailBadgeGlyph(ctx, 'minus')),
});
