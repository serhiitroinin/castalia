import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * arrow-up mirrored: tail at 3.5, tip at 19 on x 12, 4.5 wings, 1 unit off centre away from the
 * head as on arrow-right. A direction glyph: no solid.
 */
export default defineIcon({
  id: 'arrow-down',
  tier: 'lean',
  glyph: true,
  tags: ['down', 'downward', 'south', 'descend', 'bottom', 'lower', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [12, 3.5], [12, 19])),
  }),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
