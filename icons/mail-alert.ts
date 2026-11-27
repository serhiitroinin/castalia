import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-alert: mail's envelope with the corner exclamation (`_badge`'s alert glyph, standing at the badge box's
 * right side), body and flap cut back around it with the badge gap. Solid: the filled envelope notched along
 * the same line.
 */
export default defineIcon({
  id: 'mail-alert',
  tier: 'standard',
  tags: ['email', 'envelope', 'warning', 'error', 'exclamation', 'important'],
  category: 'communication',
  solid: true,
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
