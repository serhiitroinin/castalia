import { arc, circle, defineIcon, line, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Magnifier: an overshooting lens sized so the drawn rim (after ×1.04) lands exactly on the
 * 3.75/17.25 pixel centres, so it renders round, not elliptical, at 16px. The 45° handle starts at
 * the rim's outer ink edge, not inside the ring, so the junction stays a clean tangent instead of a
 * dark knot at 16px, and runs out to 20.5 so it projects a clear step beyond the ring. Its outer
 * end is the squared signature terminal. A short glint arc inside the lens (upper left, one clear
 * 1.5 ink gap from the rim) is the family's inner detail: it reads as glass and keeps the lens
 * from being a bare ring. Solid: filled lens, no glint.
 */
// R is the drawn rim radius after the ×1.04 overshoot, so the rim lands on pixel centres.
const V = { c: 10.5, R: 6.75, end: 20.5, glint: 3.5, from: 195, to: 255 } as const;

export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, solid, hw }) => {
    const { c, R } = V;
    // Handle starts where the rim's ink ends, along the 45° axis.
    const k = Math.SQRT1_2;
    const start = c + (R + hw / s(1)) * k;
    return {
      lens: part([
        circle(p(c, c), s(R / 1.04), { overshoot: true, fill: true }),
        line(p(start, start), p(V.end, V.end), { signature: p(V.end, V.end) }),
        ...(solid ? [] : [arc(p(c, c), s(V.glint), V.from, V.to, { signature: 'none' })]),
      ]),
    };
  },
  motion: { recipes: [nudge('lens', [-0.7, -0.7], 'hover', 'scan')] },
});
