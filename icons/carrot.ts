import { defineIcon, line, part, path, transformPath, type Vec } from '@castalia/dsl';

/**
 * The carrot (UI units), drawn level about (12, 12) with the tip to the left, then turned −45° so the tip
 * points to the lower left: a long taper to a round shoulder (r 4.5 about x 12.75), and three fronds fanning out of
 * the crown.
 */
const BODY = 'M0.75 12C4 10.5 8.75 7.5 12.75 7.5C15.25 7.5 17.25 9.5 17.25 12C17.25 14.5 15.25 16.5 12.75 16.5C8.75 16.5 4 13.5 0.75 12Z';
const CROWN: Vec = [17.25, 12];
const FRONDS: readonly Vec[] = [[20.5, 8.25], [22.25, 12], [20.5, 15.75]];
/** The taper's upper edge (the lower is its mirror in y = 12): one cubic from the tip to the shoulder top. */
const EDGE = [[0.75, 12], [4, 10.5], [8.75, 7.5], [12.75, 7.5]] as const;
/** y of the upper edge at x (bisection on the cubic; x rises monotonically along it). */
function edgeY(x: number): number {
  const at = (t: number, i: 0 | 1): number =>
    (1 - t) ** 3 * EDGE[0][i] + 3 * (1 - t) ** 2 * t * EDGE[1][i] + 3 * (1 - t) * t * t * EDGE[2][i] + t ** 3 * EDGE[3][i];
  let [lo, hi] = [0, 1];
  for (let k = 0; k < 40; k++) {
    const m = (lo + hi) / 2;
    if (at(m, 0) < x) lo = m;
    else hi = m;
  }
  return at(lo, 1);
}
/** Ridges (from 20px): short marks 1.75 into the taper from alternate edges, [x, edge y, inner y]. */
const RIDGES = [
  [6.5, edgeY(6.5), edgeY(6.5) + 1.75],
  [10.25, 24 - edgeY(10.25), 24 - edgeY(10.25) - 1.75],
] as const;

/**
 * Carrot: a root at 45°, tip to the lower left, with three fronds at the crown and, from 20px, two ridge marks
 * on the taper. No solid.
 */
export default defineIcon({
  id: 'carrot',
  tier: 'standard',
  tags: ['vegetable', 'veggie', 'root', 'healthy', 'vegan', 'rabbit'],
  category: 'food',
  parts: ({ s }) => {
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: s(1) });
    const seg = (a: readonly number[], b: readonly number[]): string => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
    return {
      root: part([
        path(T(BODY)),
        ...RIDGES.map(([x, y0, y1]) => path(T(seg([x, y0], [x, y1])), { min: 20 })),
      ]),
      fronds: part(FRONDS.map((f) => path(T(seg(CROWN, f)))), { origin: [12, 12] }),
    };
  },
});
