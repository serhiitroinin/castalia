import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { DIAG } from './arrow-up-right.ts';

/** arrow-up-right mirrored: tail bottom right, tip top left, same 17 shaft and 4.5 head. No solid. */
export default defineIcon({
  id: 'arrow-up-left',
  tier: 'lean',
  glyph: true,
  tags: ['diagonal', 'northwest', 'corner', 'back', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [24 - DIAG.tail[0], DIAG.tail[1]], [24 - DIAG.tip[0], DIAG.tip[1]])),
  }),
});
