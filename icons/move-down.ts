import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { MOVE } from './move-up.ts';

/** move-up mirrored: the long stem with a 3 head, tip at 20.5. No solid. */
export default defineIcon({
  id: 'move-down',
  tier: 'lean',
  glyph: true,
  tags: ['down', 'downward', 'south', 'lower', 'scroll down', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [12, 24 - MOVE.tail], [12, 24 - MOVE.tip], MOVE.wing)),
  }),
});
