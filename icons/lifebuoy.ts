import { circle, defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';

/** Inner ring radius (UI units, centreline): the hole, a little under half the outer so the bands read. */
const INNER = 4.25;

/**
 * The four bands across the ring at the diagonals (UI units), each running from just inside the inner ring's
 * centreline to just inside the outer one's (`tuck`), so they join both without their caps showing past the rings.
 */
function bands({ p, s }: Ctx, outer: number, options: Element['options'] = {}, tuck = 0.75): Element[] {
  return [45, 135, 225, 315].map((deg) => {
    const [ux, uy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    const [a, b] = [INNER + tuck, outer / s(1) - tuck];
    return line(p(12 + a * ux, 12 + a * uy), p(12 + b * ux, 12 + b * uy), options);
  });
}

/**
 * Lifebuoy: a ring buoy. circle-plus's ring (ink on the circle keyline) round an inner ring (r 4.25), joined by
 * four bands on the diagonals. Solid: the ring fills with the hole cut out, the bands cut through it, so it
 * reads as the striped buoy.
 */
export default defineIcon({
  id: 'lifebuoy',
  tier: 'standard',
  tags: ['lifebuoy', 'help', 'support', 'rescue', 'lifesaver', 'safety'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p, s, hw, solid } = ctx;
    const outer = s(10) - hw;
    if (solid) {
      return {
        ring: part([circle(p(12, 12), outer, { fill: true }), circle(p(12, 12), s(INNER) + hw, { hole: true })], {
          origin: p(12, 12),
        }),
        bands: part(bands(ctx, outer, { knock: true }, -1), { origin: p(12, 12) }),
      };
    }
    return {
      ring: part([circle(p(12, 12), outer), circle(p(12, 12), s(INNER))], { origin: p(12, 12) }),
      bands: part(bands(ctx, outer), { origin: p(12, 12) }),
    };
  },
});
