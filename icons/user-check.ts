import { defineIcon } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-check: user-plus's person with the mail badge's check (check.ts's mark at the plus's width) at the corner,
 * the right shoulder cut back around it with the badge gap. A verified or approved person. Solid: head and
 * shoulders filled, the shoulders notched along the same line. Motion: the check draws on.
 */
export default defineIcon({
  id: 'user-check',
  tier: 'standard',
  tags: ['person', 'verified', 'approved', 'confirmed', 'account', 'member'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, mailBadgeGlyph(ctx, 'check')),
  motion: { recipes: [drawOn(['badge'])] },
});
