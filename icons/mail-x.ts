import { defineIcon } from '@castalia/dsl';
import { badgedMail, mailBadgeGlyph } from './mail-open.ts';

/**
 * Mail-x: mail's envelope with the x at the mail badge (heart-plus's plus turned 45°), body and flap cut back around it
 * with the badge gap. Solid: the filled envelope notched along the same line, the x drawn in the notch.
 */
export default defineIcon({
  id: 'mail-x',
  tier: 'standard',
  tags: ['email', 'envelope', 'cancel', 'delete', 'failed', 'discard'],
  category: 'communication',
  solid: true,
  parts: (ctx) => badgedMail(ctx, mailBadgeGlyph(ctx, 'x')),
});
