import { defineIcon, line, polyline } from '@castalia/dsl';
import { ringLetter } from './circle-letter-h.ts';

/**
 * Circle-number: a "1" on the circle-letter cap box: binary's flagged stem, its flag long and shallow (3.75
 * across, 2.25 down at 24), the stem 1 right of centre so the flag balances it, standing on a foot as wide
 * as the H. No solid.
 */
export default defineIcon({
  id: 'circle-number',
  tier: 'lean',
  tags: ['number', 'digit', 'step', 'one', 'count', 'numeral'],
  category: 'text-editing',
  parts: (ctx) =>
    ringLetter(ctx, ({ t, b, half }) => {
      const { p } = ctx;
      const x = 13;
      const [fx, fy] = [Math.min(3.75, half + 0.5), Math.min(2.25, half - 0.5)];
      return [polyline([p(x - fx, t + fy), p(x, t), p(x, b)]), line(p(12 - half, b), p(12 + half, b))];
    }),
});
