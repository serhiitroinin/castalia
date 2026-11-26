import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * The diagonal arrow, tail bottom left to tip top right (UI units). 17 long (arrow-right is 15.5): a
 * thin diagonal reads small, so it's drawn a little larger. Shifted 0.5 towards the tail, as
 * arrow-right sits off centre away from its head. `arrow-up-left` mirrors it.
 */
export const DIAG = { tail: [5.5, 18.5], tip: [17.5, 6.5] } as const;

/** arrow-right's shaft and 4.5 head turned 45°: the head's arms run flat and upright. No solid. */
export default defineIcon({
  id: 'arrow-up-right',
  tier: 'lean',
  glyph: true,
  tags: ['diagonal', 'northeast', 'external', 'open', 'outward', 'trend', 'direction'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(arrowBetween(ctx, DIAG.tail, DIAG.tip)),
  }),
  motion: { recipes: [nudge('arrow', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
