import { circle, defineIcon, dot, line, part } from '@castalia/dsl';

/** The measuring circle's ink radius, as diameter's (copied so radius stands on its own). */
const INK_R = 8.5;

/**
 * Radius: the measuring circle with a centre point and one spoke out to the ring, a point at each end so it
 * reads as a measured segment (centre to edge), not a needle. The spoke runs down and right: gauge needles
 * point up, and a level spoke turns the ring into a G. The end point sits on the ring's centreline, wider than
 * the ring so it shows as a mark on it. No solid.
 */
export default defineIcon({
  id: 'radius',
  tier: 'standard',
  tags: ['measure', 'circle', 'radii', 'size', 'geometry', 'centre'],
  category: 'shapes',
  parts: (ctx) => {
    const { p, s, hw } = ctx;
    const r = s(INK_R) - hw;
    const [cx, cy] = p(12, 12);
    const d = r / Math.SQRT2;
    const end: [number, number] = [cx + d, cy + d];
    return {
      ring: part([circle([cx, cy], r)]),
      spoke: part([line([cx, cy], end), dot([cx, cy], hw + s(0.75)), dot(end, hw + s(1.25))]),
    };
  },
});
