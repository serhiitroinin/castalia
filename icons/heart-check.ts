import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedHeart } from './heart-plus.ts';

/**
 * Heart-check: heart with the shared corner check (`_badge.ts`, 6 wide),
 * bottom right. The heart is cut back around it with the badge gap, as heart-plus. No solid.
 */
export default defineIcon({
  id: 'heart-check',
  tier: 'standard',
  tags: ['favourited', 'liked', 'love', 'approved', 'confirmed', 'check'],
  category: 'status',
  parts: (ctx) => badgedHeart(ctx, cornerGlyph(ctx, 'check')),
});
