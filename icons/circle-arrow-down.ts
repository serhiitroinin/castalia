import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { ringArrow } from './circle-arrow-right.ts';

/** circle-arrow-right pointing down: same ring, same centred arrow. Solid: filled disc, arrow cut out. */
export default defineIcon({
  id: 'circle-arrow-down',
  tier: 'lean',
  tags: ['down', 'bottom', 'descend', 'scroll down', 'circle'],
  category: 'arrows',
  solid: true,
  parts: (ctx) => ringArrow(ctx, [0, 1]),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
