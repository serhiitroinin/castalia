import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { DIAG_DOWN } from './arrow-down-right.ts';

const flip = ([x, y]: readonly [number, number]) => [24 - x, y] as const;

/** arrow-down-right mirrored left to right: tail (18.5, 5.5), tip (6.5, 17.5). No solid. */
export default defineIcon({
  id: 'arrow-down-left',
  tier: 'lean',
  glyph: true,
  tags: ['diagonal', 'southwest', 'corner', 'down', 'left', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, flip(DIAG_DOWN.tail), flip(DIAG_DOWN.tip))),
  }),
});
