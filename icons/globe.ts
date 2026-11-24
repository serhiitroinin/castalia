import { circle, defineIcon, line, path } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Globe: a full circle (r 7.5), one lens meridian (bulge 4.125, the same 0.55 of the radius that
 * reads as a sphere seen from the side, not an egg or a single bar at 16px; wider and the lens
 * hugs the rim and fuses with it), and an equator from rim to rim that anchors the globe reading
 * (a short bar inside the lens read as a theta at 16px). The rim is 0.75 smaller than before
 * because rim plus lens plus equator carry the most ink of the round icons: at 8.25 the globe was
 * 1.9x its golden neighbours' density. The equator sits on the 11.25 pixel row at UI sizes so it
 * renders as one crisp row; Display keeps the true axis. No signature: a circle has no terminal or
 * joint and nothing inside reaches the top-right (rulebook, circles).
 */
const V = { R: 7.5, bulge: 4.125 } as const;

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
