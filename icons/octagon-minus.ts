import { defineIcon, line } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { octagonMark } from './octagon.ts';

/**
 * The octagon holding circle-minus's bar (arms 4). The octagon's flats sit closer than the ring, so at 16px
 * the arms shorten to 3.5 to clear them by a stroke. No solid (research/concepts.json).
 */
export default defineIcon({
  id: 'octagon-minus',
  tier: 'lean',
  tags: ['remove', 'blocked', 'stop', 'minus', 'forbidden', 'halt'],
  category: 'status',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const arm = stroke / s(1) > 2 ? 3.5 : markArm;
    return octagonMark(ctx, [line(p(12 - arm, 12), p(12 + arm, 12))]);
  },
});
