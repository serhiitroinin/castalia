import { circle, defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * Needle half-length (centre to tip) and half-width, per stroke `k` (UI units). The tips keep a full stroke of
 * air to circle-plus's ring: 6 long at 20 and 24, 4.25 at 16 where the ring and stroke both close in.
 */
const needle = (k: number): { len: number; half: number } => (k > 2 ? { len: 4.25, half: 1.25 } : { len: 6, half: 3 });

/**
 * Compass: circle-plus's ring with a diamond needle across it, pointing north-east, soft tips (reach 1.2).
 * From 24 a line across the needle's waist splits it into its two halves. Solid: filled disc, needle cut out.
 * Motion: the needle wavers on hover.
 */
export default defineIcon({
  id: 'compass',
  tier: 'rich',
  tags: ['explore', 'navigation', 'direction', 'discover', 'north', 'travel'],
  category: 'navigation',
  solid: true,
  parts: ({ p, s, hw, stroke }: Ctx) => {
    const { len, half } = needle(stroke / s(1));
    const u = Math.SQRT1_2;
    // Along the needle (towards north-east) and across it.
    const at = (a: number, c: number) => p(12 + a * u + c * u, 12 - a * u + c * u);
    const R = s(1.2);
    return {
      ring: part([circle(p(12, 12), s(10) - hw, { fill: true })]),
      needle: part(
        [
          polygon([[...at(len, 0), R], [...at(0, half), R], [...at(-len, 0), R], [...at(0, -half), R]], { knock: true }),
          line(at(0, -half), at(0, half), { knock: true, min: 24 }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: { recipes: [wiggle('needle')] },
});
