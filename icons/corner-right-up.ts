import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, right, then up. */
export default defineIcon({
  id: 'corner-right-up',
  tier: 'lean',
  glyph: true,
  tags: ['turn', 'bend', 'right', 'up', 'arrow', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [1, 0], [0, -1])) }),
});
