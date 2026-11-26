import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { boxedArrow } from './square-arrow-right.ts';

/** square-arrow-right pointing left: same box, same centred arrow. Solid: filled box, arrow cut out. */
export default defineIcon({
  id: 'square-arrow-left',
  tier: 'lean',
  tags: ['back', 'previous', 'left', 'square', 'button', 'west'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => boxedArrow(ctx, [-1, 0]),
  motion: { recipes: [nudge('arrow', [-1, 0])] },
});
