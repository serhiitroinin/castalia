import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-plus: mail's envelope with heart-plus's plus (arms 2.75) at the mail badge, body and flap
 * cut back around it with the badge gap. Solid: the filled envelope notched along the same line.
 */
export default defineIcon({
  id: 'mail-plus',
  tier: 'standard',
  tags: ['email', 'envelope', 'new', 'compose', 'add', 'invite'],
  category: 'communication',
  solid: true,
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'plus'), BADGE_C),
});
