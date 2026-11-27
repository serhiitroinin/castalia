import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { drawOn } from './_motion.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-check: user-plus's person with `_badge`'s corner check (the rulebook badge, bottom right), cut back
 * around it with the badge gap. A verified or approved person. Solid: head and shoulders filled, the shoulders
 * notched along the same line. Motion: the check draws on.
 */
export default defineIcon({
  id: 'user-check',
  tier: 'standard',
  tags: ['person', 'verified', 'approved', 'confirmed', 'account', 'member'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
  motion: { recipes: [drawOn(['badge'])] },
});
