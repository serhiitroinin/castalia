import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-search: mail's envelope with the corner magnifier (`_badge`'s search glyph), body and flap cut back
 * around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'mail-search',
  tier: 'standard',
  tags: ['email', 'envelope', 'find', 'lookup', 'magnifier', 'inbox'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'search'), BADGE_C),
});
