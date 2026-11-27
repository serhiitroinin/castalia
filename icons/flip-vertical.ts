import { defineIcon } from '@castalia/dsl';
import { flipParts } from './flip-horizontal.ts';

/**
 * Flip-vertical: flip-horizontal turned a quarter. The dashed mirror axis runs level across the middle, one right
 * triangle above it and its reflection below, upright edges facing the axis, points out to the left. No solid.
 */
export default defineIcon({
  id: 'flip-vertical',
  tier: 'standard',
  tags: ['mirror', 'reflect', 'flip', 'symmetry', 'transform', 'vertical'],
  category: 'design',
  parts: (ctx) => flipParts(ctx, true),
});
