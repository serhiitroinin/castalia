import { circle, defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';

/**
 * Circle-equal: circle-plus's ring (on the circle keyline) holding an equals sign, its bars circle-plus's arm
 * either side of the centre and 2.5 above and below it (5 apart, clear of the ink gap at 16). No solid.
 */
export default defineIcon({
  id: 'circle-equal',
  tier: 'lean',
  tags: ['equals', 'same', 'equivalent', 'match', 'result', 'math'],
  category: 'dev',
  parts: ({ p, s, hw }) => ({
    ring: part([circle(p(12, 12), s(10) - hw)]),
    mark: part([9.5, 14.5].map((y) => line(p(12 - markArm, y), p(12 + markArm, y)))),
  }),
});
