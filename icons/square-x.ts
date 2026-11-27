import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { arrowBox } from './square-arrow-right.ts';

/** Half an arm's diagonal run: circle-x's (0.75 × circle-plus's arm, 3), so the x matches square-plus by eye. */
const D = markArm * 0.75;

/** square.ts's box holding circle-x's x, centred. Solid: filled box, x cut out. */
export default defineIcon({
  id: 'square-x',
  tier: 'lean',
  tags: ['close', 'cancel', 'dismiss', 'clear', 'remove', 'square'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return {
      box: arrowBox(ctx),
      mark: part(
        [
          line(p(12 - D, 12 - D), p(12 + D, 12 + D), { knock: true }),
          line(p(12 + D, 12 - D), p(12 - D, 12 + D), { knock: true }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
