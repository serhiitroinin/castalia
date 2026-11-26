import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * arrow-right turned 180°: tail at 20.5, tip at 5 on y 12, 4.5 wings. Like arrow-right it sits 1 unit
 * off centre, away from the head. A direction glyph: no solid.
 */
export default defineIcon({
  id: 'arrow-left',
  tier: 'lean',
  glyph: true,
  tags: ['back', 'previous', 'return', 'go back', 'west', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, [20.5, 12], [5, 12])),
  }),
  motion: { recipes: [nudge('arrow', [-1, 0])] },
});
