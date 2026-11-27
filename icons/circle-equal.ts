import { circle, defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { EQUAL_RATIO } from './equal.ts';

/**
 * The bars' half-gap: equal.ts's sign scaled to circle-plus's arm (bars 2 × 4 long), the gap kept at equal's
 * ratio to the bar length (7 / 15), so the two read as one sign at two sizes.
 */
const HALF_GAP = EQUAL_RATIO * markArm;

/** The half-gap at this size: HALF_GAP, opened at 16 to a stroke so the heavy bars keep a stroke of air between. */
const halfGap = (stroke: number, unit: number): number => Math.max(HALF_GAP, stroke / unit);

/**
 * Circle-equal: circle-plus's ring (on the circle keyline) holding equal.ts's sign at circle-plus's mark size: bars
 * circle-plus's arm either side of the centre, the gap scaled with them. No solid.
 */
export default defineIcon({
  id: 'circle-equal',
  tier: 'lean',
  tags: ['equals', 'same', 'equivalent', 'match', 'result', 'math'],
  category: 'dev',
  parts: ({ p, s, hw, stroke }) => ({
    ring: part([circle(p(12, 12), s(10) - hw)]),
    mark: part([12 - halfGap(stroke, s(1)), 12 + halfGap(stroke, s(1))].map((y) => line(p(12 - markArm, y), p(12 + markArm, y)))),
  }),
});
