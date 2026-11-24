import { defineIcon, dot, line, part, path } from '@castalia/dsl';
import { almond } from './eye.ts';
import { pop } from './_motion.ts';

/**
 * Hidden: the `eye` almond, crossed by a diagonal slash on the 16px pixel diagonal (3.75 → 20.25)
 * through the almond centre (12, 12). The almond keeps the `eye` lid height (k 7, crests on the
 * rows 6.75 / 17.25) but is about 9% wider (corners 3 / 21, handles 3.75), so the struck-out eye
 * reads at full size beside the slash; the mitred right corner still clears the live area. The
 * slash cuts the lids with exactly the rulebook badge gap (1.5, one pixel at 16px), so the almond
 * stays one continuous outline broken only where the slash crosses; the outer corner is the house
 * corner (the compiler mitres it, as in `eye`). The pupil stays: a dot (r 1.5, two pixels square at
 * 16px) at the centre, and the slash breaks around it with the same minimum gap, so it reads as an
 * eye being struck out rather than two brackets. A smaller pupil blurs to a grey pixel at 16px, and
 * a tighter slash break would merge with it. The two lid arcs share one path to stay inside the
 * lean budget. Cuts are built here, not with `badge('off')`. Outline only.
 */
const off = { a: 3.75, b: 20.25, pupil: 1.5, k: 7, l: 3, rgt: 21, dx: 3.75 } as const;

export default defineIcon({
  id: 'eye-off',
  tier: 'lean',
  tags: ['hide', 'hidden', 'invisible', 'private', 'password'],
  category: 'actions',
  parts: ({ p, s, grid, hw }) => {
    const n = (v: number): number => s(v);
    const { cy } = almond;
    const { k, l, rgt, dx } = off;
    type V = [number, number];
    type Cubic = [V, V, V, V];
    // The almond as two cubics running clockwise: upper lid left → right, lower lid right → left.
    const lids: Cubic[] = [
      [[l, cy], [l + dx, cy - k], [rgt - dx, cy - k], [rgt, cy]],
      [[rgt, cy], [rgt - dx, cy + k], [l + dx, cy + k], [l, cy]],
    ];
    // The slash: y = x on the 16px pixel diagonal (3.75 → 20.25), through the almond centre.
    const cx = (l + rgt) / 2;
    const { a, b } = off;
    // Slash end offset (per axis) so its round cap clears the pupil by the badge gap.
    const cut = (off.pupil + grid.badge.gap / s(1) + hw / s(1)) / Math.SQRT2;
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
          // Both lid arcs in one path: one element, two subpaths.
          path(`M${pt(right[0])}${C(right)}${C(rightLow)}M${pt(leftLow[0])}${C(leftLow)}${C(left)}`),
        ],
        { origin: p(cx, cy) },
      ),
      pupil: part([dot(p(cx, cy), s(off.pupil))]),
      // The slash breaks around the pupil (ink gap 1.5 each side), so the dot stays a clean dot.
      slash: part([line(p(a, a), p(cx - cut, cy - cut)), line(p(cx + cut, cy + cut), p(b, b))]),
    };
  },
  motion: { recipes: [pop(['eye'])] },
});
