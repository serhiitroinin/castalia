import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { DIAG } from './arrow-up-right.ts';

/** arrow-up-right's tail and tip flipped top to bottom: tail (5.5, 5.5), tip (17.5, 17.5). */
export const DIAG_DOWN = {
  tail: [DIAG.tail[0], 24 - DIAG.tail[1]],
  tip: [DIAG.tip[0], 24 - DIAG.tip[1]],
} as const;

/** arrow-up-right mirrored: arrow-right's shaft and 4.5 head turned 45° down. No solid. */
export default defineIcon({
  id: 'arrow-down-right',
  tier: 'lean',
  glyph: true,
  tags: ['diagonal', 'southeast', 'corner', 'down', 'right', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, DIAG_DOWN.tail, DIAG_DOWN.tip)),
  }),
});
