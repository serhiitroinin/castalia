import { defineIcon, line } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { markArm } from './circle-plus.ts';
import { ringMedia } from './circle-play.ts';

/** Half an arm's diagonal run: octagon-x's 3, so the x matches circle-plus's mark by eye. */
const D = markArm * 0.75;

/** circle-play's ring holding octagon-x's x. Solid: filled disc, x cut out. Motion: ring and x draw on. */
export default defineIcon({
  id: 'circle-x',
  tier: 'lean',
  tags: ['close', 'cancel', 'dismiss', 'clear', 'error', 'remove'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return ringMedia(ctx, [line(p(12 - D, 12 - D), p(12 + D, 12 + D)), line(p(12 + D, 12 - D), p(12 - D, 12 + D))]);
  },
  motion: { recipes: [drawOn(['ring', 'mark'])] },
});
