import { defineIcon, line, polyline } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';
import { legalR } from './copyright.ts';

/**
 * Registered: circle-play's ring holding a capital R as tall as copyright's C (`legalR`). circle-letter-p's P
 * (stem, cap line, squircle bowl back to the stem just above mid-height) with a straight leg from the bowl's foot
 * to the baseline. 7 wide at 20 and up (a broad R, set apart from the reference libraries' narrow one), 5.5 at 16. Solid: filled disc, the R cut out.
 */
export default defineIcon({
  id: 'registered',
  tier: 'standard',
  tags: ['registered trademark', 'brand', 'legal', 'symbol', 'r', 'trademark'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const R = legalR(ctx);
    const half = stroke / s(1) > 2 ? 2.75 : 3.5;
    const [t, b] = [12 - R, 12 + R];
    const [l, r] = [12 - half + 0.25, 12 + half + 0.25];
    const waist = t + (stroke / s(1) > 2 ? 0.62 : 0.55) * (b - t);
    const foot = l + 0.5 * (r - l);
    const { ring, mark } = ringMedia(ctx, [
      polyline([p(l, b), [...p(l, t), s(1.2)], [...p(r - 0.25, t), s(3.5)], [...p(r - 0.25, waist), s(3.5)], p(l, waist)]),
      line(p(foot, waist), p(r, b)),
    ]);
    return { ring, letter: mark };
  },
});
