import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-search: user-plus's person with `_badge`'s corner magnifier (the rulebook badge, bottom right), cut
 * back around it with the badge gap. Find a person. No solid.
 */
export default defineIcon({
  id: 'user-search',
  tier: 'standard',
  tags: ['person', 'find', 'lookup', 'magnifier', 'account', 'directory'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
