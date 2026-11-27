import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedMail } from './mail-open.ts';

/**
 * Mail-heart: mail's envelope with the corner heart (`_badge`'s heart glyph, heart.ts's outline 6 wide), body
 * and flap cut back around it with the badge gap. A love letter, a favourite message. At 16 the stroke closes
 * the heart into a small solid heart. No solid.
 */
export default defineIcon({
  id: 'mail-heart',
  tier: 'standard',
  tags: ['email', 'envelope', 'love', 'favourite', 'like', 'valentine'],
  category: 'communication',
  parts: (ctx) => badgedMail(ctx, cornerGlyph(ctx, 'heart'), BADGE_C),
});
