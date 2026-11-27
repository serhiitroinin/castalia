import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-search: user-plus's person with mail-search's magnifier (book-search's, handle out to 21.5) as the corner
 * badge, the right shoulder cut back around it with the badge gap. Find a person. No solid.
 */
export default defineIcon({
  id: 'user-search',
  tier: 'standard',
  tags: ['person', 'find', 'lookup', 'magnifier', 'account', 'directory'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, magnifier(ctx, [18.25, 18.25], 21.5), [18.25, 18.25]),
});
