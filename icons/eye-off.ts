import { defineIcon, line, part, path } from '@castalia/dsl';
import { almond, wingPath } from './eye.ts';
import { pop } from './_motion.ts';

/**
 * Hidden: the `eye` almond and its wing, crossed by a diagonal slash. The slash cuts the lids with
 * the rulebook badge gap, so each half keeps one pointed corner. No pupil: a dot on the slash's path
 * knotted into one blot at 16px, and the almond plus the wing already read as the eye. Two lid
 * pieces, the wing (the house corner, as on `eye`), one slash. Cuts are built here, not with
 * `badge('off')`. Outline only.
 */
export default defineIcon({
  id: 'eye-off',
  tier: 'lean',
  tags: ['hide', 'hidden', 'invisible', 'private', 'password'],
  category: 'actions',
  parts: ({ p, s, grid, hw }) => {
    const n = (v: number): number => s(v);
    const { l, rgt, k, dx } = almond;
    type V = [number, number];
    type Cubic = [V, V, V, V];
    // The almond as two cubics running clockwise: upper lid left → right, lower lid right → left.
    const lids: Cubic[] = [
      [[l, 12], [l + dx, 12 - k], [rgt - dx, 12 - k], [rgt, 12]],
      [[rgt, 12], [rgt - dx, 12 + k], [l + dx, 12 + k], [l, 12]],
    ];
    const a = 3.75;
    const b = 20.25;
    const reach = grid.badge.gap / s(1) + hw / s(1) * 2; // gap + both half-widths, UI units
    const at = (c: Cubic, t: number): V => {
      const u = 1 - t;
      const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [0, 1].map((i) => c.reduce((acc, q, j) => acc + q[i]! * w[j]!, 0)) as V;
    };
    // Distance to the slash centreline y = x (clamped to the segment).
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
          path(wingPath(s)),
        ],
        { origin: p(almond.px, 12) },
      ),
      slash: line(p(a, a), p(b, b)),
    };
  },
  motion: { recipes: [pop(['eye'])] },
});
