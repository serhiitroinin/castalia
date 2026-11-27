import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { wiggle } from './_motion.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-edit: mail's envelope with the corner pencil (`_badge`'s edit glyph, pencil.ts's stub fitted to the
 * badge box), body and flap cut back around it with the badge gap. Compose or edit a message. No solid.
 */
export default defineIcon({
  id: 'mail-edit',
  tier: 'standard',
  tags: ['email', 'envelope', 'compose', 'write', 'pencil', 'draft'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'edit'), BADGE_C),
  motion: { recipes: [wiggle('badge')] },
});
