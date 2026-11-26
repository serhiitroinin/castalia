import { defineIcon } from '@castalia/dsl';
import { badgedHeart, badgeGlyph } from './heart-plus.ts';

/**
 * Heart-check: heart with check.ts's mark scaled to the badge (6 wide, the plus's width plus a touch),
 * bottom right. The heart is cut back around it with the badge gap, as heart-plus. No solid.
 */
export default defineIcon({
  id: 'heart-check',
  tier: 'standard',
  tags: ['favourited', 'liked', 'love', 'approved', 'confirmed', 'check'],
  category: 'status',
  parts: (ctx) => badgedHeart(ctx, badgeGlyph(ctx, 'check')),
});
