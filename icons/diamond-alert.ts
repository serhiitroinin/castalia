import { defineIcon } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { diamondMark } from './diamond.ts';

/**
 * The diamond holding circle-alert's exclamation (triangle-alert's stem 4.5 and dot), centred like
 * octagon-alert. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'diamond-alert',
  tier: 'lean',
  tags: ['warning', 'alert', 'danger', 'caution', 'exclamation', 'error'],
  category: 'shapes',
  parts: (ctx) => diamondMark(ctx, exclamation(ctx)),
});
