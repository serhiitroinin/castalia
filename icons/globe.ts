import { circle, defineIcon, line, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Globe: a full circle (rim on the 3.75/20.25 pixel lines), one lens meridian widened to a 4.125
 * bulge so it reads as a sphere seen from the side rather than an egg, and an equator from rim to
 * rim that anchors the globe reading (the old short bar inside the lens read as a theta at 16px).
 * The lens sides sit off the pixel columns on purpose: they render softer than the rim and the
 * equator, so the crossing reads as a sphere, not a hash. The equator sits on the 11.25 pixel row
 * at UI sizes so it renders as one crisp row; Display keeps the true axis. The rim stays at 8.25
 * (not the 20 circle keyline that clock and info use) because lens plus equator already carry the
 * most ink of the round icons. No signature: a circle has no terminal or joint and nothing inside
 * reaches the top-right (rulebook, circles).
 */
const V = { R: 8.25, bulge: 4.125 } as const;

export default defineIcon({
  id: 'globe',
  tier: 'lean',
  tags: ['world', 'web', 'internet', 'language', 'earth', 'public'],
  category: 'navigation',
  parts: ({ p, s, display }) => {
    const { R, bulge } = V;
    const mr = (R * R + bulge * bulge) / (2 * bulge);
    const n = (v: number): number => s(v);
    const top = 12 - R;
    const bottom = 12 + R;
    const ey = display ? 12 : 11.25;
    // Equator ends on the rim's centreline at this row.
    const half = Math.sqrt(R * R - (ey - 12) ** 2);
    return {
      earth: circle(p(12, 12), s(R), { signature: 'none' }),
      meridian: path(
        `M${n(12)} ${n(top)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(bottom)}A${n(mr)} ${n(mr)} 0 0 1 ${n(12)} ${n(top)}Z`,
        { signature: 'none' },
      ),
      equator: line(p(12 - half, ey), p(12 + half, ey), { signature: 'none' }),
    };
  },
  motion: { recipes: [nudge('meridian', [1, 0], 'hover', 'spin')] },
});
