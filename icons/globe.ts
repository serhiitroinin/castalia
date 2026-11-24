import { circle, defineIcon, line, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Globe: a full circle (rim on the 3.75/20.25 pixel lines), one lens meridian whose sides sit on
 * the 8.25/15.75 pixel columns, and a short equator inside the lens: rim to rim it cut the body into
 * a hash at 16px, and lens + bar inside a round body already reads as a globe. No signature: a
 * circle has no terminal or joint and nothing inside reaches the top-right (rulebook, circles).
 */
const V = { R: 8.25, bulge: 3.75 } as const;

export default defineIcon({
  id: 'globe',
  tier: 'lean',
  tags: ['world', 'web', 'internet', 'language', 'earth', 'public'],
  category: 'navigation',
  parts: ({ p, s }) => {
    const { R, bulge } = V;
    const mr = (R * R + bulge * bulge) / (2 * bulge);
    const n = (v: number): number => s(v);
    const top = 12 - R;
    const bottom = 12 + R;
    return {
      earth: circle(p(12, 12), s(R), { signature: 'none' }),
      meridian: path(
        `M${n(12)} ${n(top)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(bottom)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(top)}Z`,
        { signature: 'none' },
      ),
      equator: line(p(12 - bulge, 12), p(12 + bulge, 12), { signature: 'none' }),
    };
  },
  motion: { recipes: [nudge('meridian', [1, 0], 'hover', 'spin')] },
});
