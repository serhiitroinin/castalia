import { defineIcon, polyline } from '@castalia/dsl';
import { ringLetter } from './circle-letter-h.ts';

/**
 * Circle-letter-v: a capital V in the ring, two arms from the cap line a quarter unit wider than the H meeting
 * on the baseline at a soft point (reach 1.5, check's heel). No solid.
 */
export default defineIcon({
  id: 'circle-letter-v',
  tier: 'lean',
  tags: ['letter', 'v', 'vegan', 'volt', 'initial', 'monogram'],
  category: 'text-editing',
  parts: (ctx) =>
    ringLetter(ctx, ({ t, b, half }) => {
      const { p, s } = ctx;
      const w = half + 0.75;
      const drop = half / 7;
      return [polyline([p(12 - w, t + drop * 2), [...p(12, b + drop), s(2)], p(12 + w, t + drop * 2)])];
    }),
});
