import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The horseshoe (UI units, centrelines), drawn opening upward and then tipped `tilt`° clockwise round `about` so the
 * poles point up to the right: two arms from the pole faces at `top` down to `bend`, joined by a half ring round
 * (12, `bend`), outer radius `outer`, inner `inner`. The pole caps are the arms' top `cap` units, split off by a
 * stroke across each arm. Pole-face corners use the small-joint reach.
 */
export const MAGNET = {
  top: 4.25,
  bend: 11.75,
  outer: 7.75,
  inner: 2.75,
  cap: 4.75,
  reach: 1.2,
  tilt: 45,
  about: [9, 11] as [number, number],
} as const;

/** One squircle corner (reach `r`, handles 0.8 of the way in) from `a` round vertex `v`, as path data. */
function corner(a: readonly [number, number], v: readonly [number, number], b: readonly [number, number]): string {
  const k = 0.8;
  const c1 = [a[0] + (v[0] - a[0]) * k, a[1] + (v[1] - a[1]) * k];
  const c2 = [b[0] + (v[0] - b[0]) * k, b[1] + (v[1] - b[1]) * k];
  return `L${a[0]} ${a[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
}

/** The upright horseshoe outline as one closed path (UI units), before the tilt. */
export function horseshoeD(): string {
  const { top, bend, outer: R, inner: r, reach: q } = MAGNET;
  const [ol, il, ir, or] = [12 - R, 12 - r, 12 + r, 12 + R];
  return (
    `M${ol} ${bend}` +
    corner([ol, top + q], [ol, top], [ol + q, top]) +
    corner([il - q, top], [il, top], [il, top + q]) +
    `L${il} ${bend}A${r} ${r} 0 0 0 ${ir} ${bend}` +
    corner([ir, top + q], [ir, top], [ir + q, top]) +
    corner([or - q, top], [or, top], [or, top + q]) +
    `L${or} ${bend}A${R} ${R} 0 0 1 ${ol} ${bend}Z`
  );
}

/**
 * Magnet: a horseshoe tipped 45° so its poles point up to the right, a pole cap split off the top of each arm.
 * Solid: the horseshoe fills and the two cap seams are cut out.
 */
export default defineIcon({
  id: 'magnet',
  tier: 'standard',
  tags: ['magnetic', 'attract', 'horseshoe', 'physics', 'snap', 'pull'],
  category: 'science',
  solid: true,
  parts: ({ s, solid }) => {
    const { top, outer: R, inner: r, cap, tilt, about } = MAGNET;
    // In the solid the seams run a unit past the outline so the cut goes clean through.
    const e = solid ? 1 : 0;
    const y = top + cap;
    const T = (d: string, o: { fill?: boolean; knock?: boolean }) =>
      path(transformPath(d, { rotate: tilt, about, scale: s(1) }), o);
    return {
      magnet: part([
        T(horseshoeD(), { fill: true }),
        T(`M${12 - R - e} ${y}H${12 - r + e}`, { knock: true }),
        T(`M${12 + r - e} ${y}H${12 + R + e}`, { knock: true }),
      ]),
    };
  },
});
