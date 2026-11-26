import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { slide } from './transition-right.ts';

/** transition-right mirrored: a slide moving left with motion trails behind it. */
export default defineIcon({
  id: 'transition-left',
  tier: 'standard',
  tags: ['transition', 'slide', 'animation', 'move', 'effect', 'left'],
  category: 'arrows',
  parts: (ctx) => slide(ctx, -1),
  motion: { recipes: [nudge('slide', [-1, 0])] },
});
