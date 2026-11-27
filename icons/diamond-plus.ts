import { defineIcon, line } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { diamondMark } from './diamond.ts';

/**
 * The diamond holding circle-plus's plus (arms 4). The diamond is narrower than it is tall, so at 16px the arms
 * shorten to 3.5 (as on octagon-minus) to keep the side tips clear. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'diamond-plus',
  tier: 'lean',
  tags: ['add', 'plus', 'create', 'insert', 'keyframe', 'diamond'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const arm = stroke / s(1) > 2 ? 3.5 : markArm;
    return diamondMark(ctx, [line(p(12 - arm, 12), p(12 + arm, 12)), line(p(12, 12 - arm), p(12, 12 + arm))]);
  },
});
