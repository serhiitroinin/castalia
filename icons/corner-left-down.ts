import { defineIcon, part } from '@castalia/dsl';
import { cornerArrow } from './corner-down-left.ts';

/** corner-down-left's bent arrow, left, then down. */
export default defineIcon({
  id: 'corner-left-down',
  tier: 'lean',
  glyph: true,
  tags: ['turn', 'bend', 'left', 'down', 'arrow', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [-1, 0], [0, 1])) }),
});
