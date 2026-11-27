import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { wiggle } from './_motion.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-edit: user-plus's person with `_badge`'s corner pencil (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Edit a profile. No solid.
 */
export default defineIcon({
  id: 'user-edit',
  tier: 'standard',
  tags: ['person', 'profile', 'pencil', 'modify', 'account', 'update'],
  category: 'people',
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'edit'), badgeCentre('edit')),
  motion: { recipes: [wiggle('badge')] },
});
