import { defineIcon, part } from '@castalia/dsl';
import { digitOne } from './number.ts';
import { arrowBox } from './square-arrow-right.ts';
import { strokeK } from './type.ts';

/**
 * Square-number: square.ts's box (3–21, reach 5) holding number's "1" (flagged stem plus foot), on the cap box
 * circle-number uses at 24 (7–17) and kept two strokes of centreline off the box at 20 and 16 (7.5–16.5,
 * 7.75–16.25). Stem half a unit right of centre, as on number, since the flag carries ink left. No solid.
 */
export default defineIcon({
  id: 'square-number',
  tier: 'lean',
  tags: ['number', 'digit', 'numeral', 'step', 'count', 'one'],
  category: 'text-editing',
  parts: (ctx) => {
    const k = strokeK(ctx);
    const [t, b, flag, foot]: [number, number, [number, number], number] =
      k > 2 ? [7.75, 16.25, [2.75, 2], 6] : k > 1.6 ? [7.5, 16.5, [3, 2.25], 6.5] : [7, 17, [3.25, 2.5], 7];
    return { box: arrowBox(ctx), digit: part(digitOne(ctx, 12.5, t, b, flag, foot)) };
  },
});
