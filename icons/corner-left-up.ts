import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, left, then up. */
export default defineIcon({
  id: 'corner-left-up',
  tier: 'lean',
  glyph: true,
  tags: ['turn', 'bend', 'left', 'up', 'arrow', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [-1, 0], [0, -1])) }),
});
