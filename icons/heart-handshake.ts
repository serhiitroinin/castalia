import { defineIcon, elementGeometry, geometry as G, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { heartOutline, is16 } from './heart-plus.ts';

/** Where the arm leaves through the heart's right side (UI y), and the clasp's corners (UI units). */
const ARM_Y = 12.25;
const CLASP: readonly Vec[] = [
  [8.5, 10.5],
  [10, 13.25],
  [13.75, 10.75],
];

/**
 * Heart-handshake: the heart with a hand reaching in from the notch. The arm drops down-left, turns
 * under (the clasp) and runs out to the heart's right side, joining the outline. One finger of the other
 * hand runs from the middle of the arm square onto the lower-right outline, so it meets it at a junction
 * rather than hovering a gap away (a second finger fills the narrowing wedge at every size).
 * No highlight: the clasp takes its place.
 */
export default defineIcon({
  id: 'heart-handshake',
  tier: 'standard',
  tags: ['charity', 'care', 'support', 'donation', 'kindness', 'trust', 'volunteer'],
  category: 'status',
  parts: (ctx: Ctx) => {
    const { p, s, grid } = ctx;
    const [sp] = elementGeometry(heartOutline(ctx), grid);
    const L = G.subpathLength(sp!);
    // The outline's right side at the arm's height.
    const y = p(0, ARM_Y)[1];
    let edge: Vec = [0, Infinity];
    for (let d = 0; d <= L; d += 0.02) {
      const q = G.subpathPointAt(sp!, d);
      if (q[0] > p(12, 0)[0] && Math.abs(q[1] - y) < Math.abs(edge[1] - y)) edge = q;
    }
    const notch = is16(ctx) ? p(12, 7) : p(12, 6.8);
    const turn = p(...CLASP[2]!);
    const arm = polyline([notch, [...p(...CLASP[0]!), s(1.5)], [...p(...CLASP[1]!), s(1.5)], [...turn, s(1.2)], edge]);
    // A finger leaves the arm at fraction t of its outer run and lands square on the outline.
    const finger = (t: number): Element => {
      const a = G.lerp(turn, edge, t);
      const { d } = G.nearestOnSubpath(sp!, G.add(a, [0, s(3)]));
      return line(a, G.subpathPointAt(sp!, d));
    };
    return {
      heart: part([heartOutline(ctx)], { origin: p(12, 12) }),
      hands: part([arm, finger(0.5)]),
    };
  },
});
