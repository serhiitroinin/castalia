import { defineIcon, line, part, path } from '@castalia/dsl';
import { almond } from './eye.ts';
import { pop } from './_motion.ts';

/**
 * Hidden: the `eye` almond (same lids, k and crest rows 5.25 / 17.25) crossed by a diagonal slash
 * through its middle. The slash cuts the lids with the rulebook badge gap, so the eye splits into
 * two long arcs, each keeping one pointed corner. The almond is 17.25 wide, not 16: the eye's wing
 * would turn into a hook next to the cut lower lid, so eye-off drops it and spends that room on
 * longer lid arcs (the footprint matches `eye`'s almond plus wing). Without the wing the
 * outer corner itself is the house corner: the compiler mitres it, the same sharp point the solid
 * eye shows. No pupil: any dot on the slash's path knots into one blot at 16px. Cuts are built
 * here, not with `badge('off')`. Outline only.
 */
const off = { l: 3, rgt: 20.25, a: 3.75, b: 20.25 } as const;

export default defineIcon({
  id: 'eye-off',
  tier: 'lean',
  tags: ['hide', 'hidden', 'invisible', 'private', 'password'],
  category: 'actions',
  parts: ({ p, s, grid, hw }) => {
    const n = (v: number): number => s(v);
    const { dx, k, cy } = almond;
    const { l, rgt } = off;
    type V = [number, number];
    type Cubic = [V, V, V, V];
    // The almond as two cubics running clockwise: upper lid left → right, lower lid right → left.
    const lids: Cubic[] = [
      [[l, cy], [l + dx, cy - k], [rgt - dx, cy - k], [rgt, cy]],
      [[rgt, cy], [rgt - dx, cy + k], [l + dx, cy + k], [l, cy]],
    ];
    // The slash: y = x, corner to corner on the 16px pixel diagonal (3.75 → 20.25). It passes
    // within half a unit of the almond centre (11.625, 11.25).
    const cx = (l + rgt) / 2;
    const { a, b } = off;
    const reach = grid.badge.gap / s(1) + hw / s(1) * 2; // gap + both half-widths, UI units
    const at = (c: Cubic, t: number): V => {
      const u = 1 - t;
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [0, 1].map((i) => c.reduce((acc, q, j) => acc + q[i]! * w[j]!, 0)) as V;
    };
    // Distance to the slash centreline (clamped to the segment).
    const dist = ([x, y]: V): number => {
      const t = Math.min(b, Math.max(a, (x + y) / 2));
      return Math.hypot(x - t, y - t);
    };
    // Parameter where the lid leaves / enters the knockout band, refined by bisection.
    const edge = (c: Cubic, lo: number, hi: number): number => {
      const outLo = dist(at(c, lo)) >= reach;
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2;
        if (dist(at(c, m)) >= reach === outLo) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    const closest = (c: Cubic): number => {
      let best = 0;
      for (let i = 0; i <= 400; i++) if (dist(at(c, i / 400)) < dist(at(c, best))) best = i / 400;
      return best;
    };
    const split = (c: Cubic, t0: number, t1: number): Cubic => {
      const lerp = (p0: V, p1: V, t: number): V => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
      const head = (q: Cubic, t: number): Cubic => {
        const ab = lerp(q[0], q[1], t), bc = lerp(q[1], q[2], t), cd = lerp(q[2], q[3], t);
        const abc = lerp(ab, bc, t), bcd = lerp(bc, cd, t);
        return [q[0], ab, abc, lerp(abc, bcd, t)];
      };
      const tail = (q: Cubic, t: number): Cubic => {
        const r = head([q[3], q[2], q[1], q[0]], 1 - t);
        return [r[3], r[2], r[1], r[0]];
      };
      const c1 = tail(c, t0);
      return head(c1, (t1 - t0) / (1 - t0));
    };
    const [up, lo] = lids as [Cubic, Cubic];
    const cu = closest(up);
    const cl = closest(lo);
    const u0 = edge(up, 0, cu);
    const u1 = edge(up, cu, 1);
    const l0 = edge(lo, 0, cl);
    const l1 = edge(lo, cl, 1);
    const pt = (q: V): string => `${n(q[0])} ${n(q[1])}`;
    const C = (q: Cubic): string => `C${pt(q[1])} ${pt(q[2])} ${pt(q[3])}`;
    const right = split(up, u1, 1);
    const rightLow = split(lo, 0, l0);
    const leftLow = split(lo, l1, 1);
    const left = split(up, 0, u0);
    return {
      eye: part(
        [
          path(`M${pt(right[0])}${C(right)}${C(rightLow)}`),
          path(`M${pt(leftLow[0])}${C(leftLow)}${C(left)}`),
        ],
        { origin: p(cx, cy) },
      ),
      slash: line(p(a, a), p(b, b)),
    };
  },
  motion: { recipes: [pop(['eye'])] },
});
