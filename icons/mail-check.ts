import { defineIcon } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { badgedMail, mailBadgeGlyph } from './mail-open.ts';

/**
 * Mail-check: mail's envelope with heart-check's badge check (check.ts's mark, 6 wide) over the lower-right
 * corner, body and flap cut back around it with the badge gap. Solid: the filled envelope notched along the
 * same line, the check drawn in the notch. Motion: the check draws on.
 */
export default defineIcon({
  id: 'mail-check',
  tier: 'standard',
  tags: ['email', 'envelope', 'read', 'delivered', 'done', 'verified'],
  category: 'communication',
  solid: true,
  parts: (ctx) => badgedMail(ctx, mailBadgeGlyph(ctx, 'check')),
  motion: { recipes: [drawOn(['badge'])] },
});
