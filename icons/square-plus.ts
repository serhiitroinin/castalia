import { defineIcon, line, part } from '@castalia/dsl';
import { markArm } from './circle-plus.ts';
import { arrowBox } from './square-arrow-right.ts';

/**
 * square.ts's box (3–21, reach 5) holding circle-plus's plus (arms `markArm`, 4), centred, so it clears the box by
 * well over a stroke at 16px. Solid: filled box, plus cut out.
 */
export default defineIcon({
  id: 'square-plus',
  tier: 'lean',
  tags: ['add', 'plus', 'create', 'new', 'insert', 'square'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    return {
      box: arrowBox(ctx),
      mark: part(
        [
          line(p(12 - markArm, 12), p(12 + markArm, 12), { knock: true }),
          line(p(12, 12 - markArm), p(12, 12 + markArm), { knock: true }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
});
