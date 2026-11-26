import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, right, then down. */
export default defineIcon({
  id: 'corner-right-down',
  tier: 'lean',
  glyph: true,
  tags: ['turn', 'bend', 'right', 'down', 'arrow', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [1, 0], [0, 1])) }),
});
