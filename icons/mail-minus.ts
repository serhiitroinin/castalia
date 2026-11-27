import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedMail } from './mail-open.ts';

/** Mail-minus: mail-plus with only the bar, so the pair swaps one stroke. No solid. */
export default defineIcon({
  id: 'mail-minus',
  tier: 'standard',
  tags: ['email', 'envelope', 'remove', 'delete', 'subtract', 'minus'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'minus'), BADGE_C),
});
