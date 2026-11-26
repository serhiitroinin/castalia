import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * The move family: a long stem with a small cap of a head. The stem runs the live area (tip 3.5, tail
 * 21.5, against arrow-up's 5–20.5) and the head shrinks to 3 wings, so it reads as a thin pointer
 * rather than arrow-up. `move-down` and `move-up-right` share it.
 */
export const MOVE = { tip: 3.5, tail: 21.5, wing: 3 } as const;

/** Long thin arrow up. A direction glyph: no solid. */
export default defineIcon({
  id: 'move-up',
  tier: 'lean',
  glyph: true,
  tags: ['up', 'upward', 'north', 'raise', 'scroll up', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [12, MOVE.tail], [12, MOVE.tip], MOVE.wing)),
  }),
});
