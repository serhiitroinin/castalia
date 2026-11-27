import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedHeart } from './heart-plus.ts';

/**
 * Heart-minus: heart-plus with only the horizontal arm, so the pair swaps one stroke. The heart is cut
 * back around the minus with the badge gap. Solid: the filled heart is notched along the same line.
 */
export default defineIcon({
  id: 'heart-minus',
  tier: 'standard',
  tags: ['unfavourite', 'unlike', 'love', 'favorite', 'remove', 'minus'],
  category: 'status',
  solid: true,
  parts: (ctx) => badgedHeart(ctx, cornerGlyph(ctx, 'minus')),
});
