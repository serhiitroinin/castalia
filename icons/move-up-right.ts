import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { MOVE } from './move-up.ts';

/**
 * move-up turned 45°: the long stem corner to corner (6,18.5 to 19,5.5; placed to pass optical centre without matching lucide) with move-up's 3 head. A tail
 * stopper was tried and read as "resize", so the drawing stays a plain direction arrow. No solid.
 */
export default defineIcon({
  id: 'move-up-right',
  tier: 'lean',
  glyph: true,
  tags: ['diagonal', 'northeast', 'up right', 'move', 'drag', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [6, 18.5], [19, 5.5], MOVE.wing)),
  }),
});
