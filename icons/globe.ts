import { circle, defineIcon, line, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Globe: full circle, one lens meridian, the equator. Rim (3.75/20.25) and the meridian's widest points (8.25/15.75) sit on the 16px pixel grid; the smaller globe keeps ink density near its neighbours. The equator meets the rim on the right. */
export default defineIcon({
  id: 'globe',
  tier: 'lean',
  tags: ['world', 'web', 'internet', 'language', 'earth', 'public'],
  category: 'navigation',
  parts: ({ p, s }) => {
    const R = 8.25;
    const bulge = 3.75;
    const mr = (R * R + bulge * bulge) / (2 * bulge);
    const n = (v: number): number => s(v);
    const top = 12 - R;
    const bottom = 12 + R;
    return {
      earth: circle(p(12, 12), s(R)),
      meridian: path(
        `M${n(12)} ${n(top)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(bottom)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(top)}Z`,
        { gap: { at: p(16, 12), mode: 'cross' } },
      ),
      equator: line(p(12 - R, 12), p(12 + R, 12), {
        gap: { at: p(12 + R, 12), mode: 'meet', priority: 1 },
      }),
    };
  },
  motion: { recipes: [nudge('meridian', [1, 0], 'hover', 'spin')] },
});
