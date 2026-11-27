import { defineIcon } from '@castalia/dsl';
import { badgedMail, mailBadgeGlyph } from './mail-open.ts';

/** Mail-minus: mail-plus with only the bar, so the pair swaps one stroke. No solid. */
export default defineIcon({
  id: 'mail-minus',
  tier: 'standard',
  tags: ['email', 'envelope', 'remove', 'delete', 'subtract', 'minus'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, mailBadgeGlyph(ctx, 'minus')),
});
