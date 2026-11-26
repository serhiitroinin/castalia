import { defineIcon, line } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { octagonMark } from './octagon.ts';

/** Half an arm's diagonal run: 3, so each x arm (4.2) matches circle-plus's arm of 4 by eye. */
const D = markArm * 0.75;

/**
 * The octagon holding an x: x's two round-ended arms, shortened to circle-plus's mark size so the x sits
 * as large as the minus and exclamation in its siblings. Solid: filled octagon, x cut out.
 */
export default defineIcon({
  id: 'octagon-x',
  tier: 'lean',
  tags: ['cancel', 'stop', 'close', 'error', 'abort', 'deny'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return octagonMark(ctx, [line(p(12 - D, 12 - D), p(12 + D, 12 + D)), line(p(12 + D, 12 - D), p(12 - D, 12 + D))]);
  },
});
