import { defineIcon, polyline } from '@castalia/dsl';
import { ringLetter } from './circle-letter-h.ts';

/**
 * Circle-letter-p: a capital P in the ring, built as letter-b's upper bowl: one stroke up the stem, along the
 * cap line, down the bowl (a squircle box, reach 3.5 clamped to fit) and back to the stem at 60% of the cap
 * height. Shifted half a unit right: the open lower right carries no ink. No solid.
 */
export default defineIcon({
  id: 'circle-letter-p',
  tier: 'lean',
  tags: ['letter', 'p', 'parking', 'initial', 'monogram', 'alphabet'],
  category: 'text-editing',
  parts: (ctx) =>
    ringLetter(ctx, ({ t, b, half }) => {
      const { p, s } = ctx;
      const [l, r] = [12 - half + 0.5, 12 + half + 0.5];
      const waist = t + 0.6 * (b - t);
      return [
        polyline([p(l, b), [...p(l, t), s(1.2)], [...p(r, t), s(3.5)], [...p(r, waist), s(3.5)], p(l, waist)]),
      ];
    }),
});
