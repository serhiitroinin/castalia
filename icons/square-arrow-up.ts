import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { boxedArrow } from './square-arrow-right.ts';

/** square-arrow-right pointing up: same box, same centred arrow. Solid: filled box, arrow cut out. */
export default defineIcon({
  id: 'square-arrow-up',
  tier: 'lean',
  tags: ['up', 'top', 'ascend', 'square', 'button', 'north'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => boxedArrow(ctx, [0, -1]),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
