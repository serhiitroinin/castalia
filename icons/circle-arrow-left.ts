import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { ringArrow } from './circle-arrow-right.ts';

/** circle-arrow-right pointing left: same ring, same centred arrow. Solid: filled disc, arrow cut out. */
export default defineIcon({
  id: 'circle-arrow-left',
  tier: 'lean',
  tags: ['back', 'previous', 'return', 'left', 'circle'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => ringArrow(ctx, [-1, 0]),
  motion: { recipes: [nudge('arrow', [-1, 0])] },
});
