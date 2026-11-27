import { defineIcon } from '@castalia/dsl';
import { badgedFunnel, funnelGlyph } from './filter-plus.ts';

/** Filter-x: filter-plus with circle-x's x (half run 0.75 of the arm) in the plus's place. No solid. */
export default defineIcon({
  id: 'filter-x',
  tier: 'lean',
  tags: ['funnel', 'clear filter', 'remove filter', 'reset', 'cancel', 'x'],
  category: 'actions',
  parts: (ctx) => badgedFunnel(ctx, funnelGlyph(ctx, 'x')),
});
