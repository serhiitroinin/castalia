import { badge, defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { linkU } from './link.ts';

/**
 * Link off: the two links of `link` pulled apart along the diagonal (each 0.75 further out, the bar
 * gone), with the `off` slash running through the gap. The slash crosses the chain's axis at right
 * angles, so it reads as the break itself; the compiler knocks the links back around it. No solid.
 */
export default defineIcon({
  id: 'link-off',
  tier: 'lean',
  tags: ['unlink', 'chain', 'broken', 'disconnect', 'hyperlink', 'url'],
  category: 'actions',
  parts: (ctx) => ({
    upper: part([linkU(ctx, -1, 0.75)]),
    lower: part([linkU(ctx, 1, 0.75)]),
    off: badge('off'),
  }),
  motion: { recipes: [nudge('upper', [Math.SQRT1_2, -Math.SQRT1_2], 'hover', 'tug')] },
});
