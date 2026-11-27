import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';
import { strokeK } from './home.ts';

/**
 * The P per drawing (UI units, centrelines): stem at `x` from cap line `t` to baseline `b`, the bowl out to `bowl`
 * and back to the stem at `waist`. On square-f's cap boxes (7–17, 7.5–16.5 at 20 and 16) so it keeps two strokes
 * off the box.
 */
function pBox(ctx: Ctx) {
  const k = strokeK(ctx);
  return k > 1.6
    ? { x: 9.25, t: 7.5, b: 16.5, bowl: 15.25, waist: 12.5 }
    : { x: 9, t: 6.5, b: 17.5, bowl: 15.75, waist: 12.5 };
}

/**
 * Parking: square.ts's box (3–21, reach 5) holding a stroked capital P, the road-sign mark. The bowl is a squircle
 * box (nested reach 3.5), the stem's top corner a joint (1.2), as on square-f and letter-b. No solid.
 */
export default defineIcon({
  id: 'parking',
  tier: 'standard',
  tags: ['car park', 'parking lot', 'garage', 'park', 'sign', 'p'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { x, t, b, bowl, waist } = pBox(ctx);
    return {
      box: arrowBox(ctx),
      letter: part([
        polyline([p(x, b), [...p(x, t), s(1.2)], [...p(bowl, t), s(3.5)], [...p(bowl, waist), s(3.5)], p(x, waist)]),
      ]),
    };
  },
});
