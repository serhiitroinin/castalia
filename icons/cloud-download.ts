import { defineIcon, line, part, path, polyline, transformPath, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

type P = readonly [number, number];
interface Lobe {
  readonly c: P;
  readonly r: number;
}

/** Three lobes (UI units): a small one left, a tall one top, a mid one right; bottoms level at y 18. */
const LOBES: readonly [Lobe, Lobe, Lobe] = [
  { c: [7.25, 14], r: 4 },
  { c: [12, 10.25], r: 5.75 },
  { c: [17, 14], r: 4 },
];
/**
 * Per stroke (UI units): concave joins between lobes are rounded with `fillet`, so the outline is one
 * smooth curve; the arrow (x 12, y 11–21) has `wing`-long head strokes. 16px (stroke 2.25) tightens
 * the joins so the lobes still read, and shortens the wings so the cloud's ends can reach further down.
 */
const sizing = (k: number) => (k > 2 ? { fillet: 1.25, wing: 3 } : { fillet: 2.5, wing: 3.5 });
const ARROW = { top: 11, bottom: 21 } as const;

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (v: P): number => Math.hypot(v[0], v[1]);
const at = (l: Lobe, deg: number): P => [l.c[0] + l.r * Math.cos((deg * Math.PI) / 180), l.c[1] + l.r * Math.sin((deg * Math.PI) / 180)];
const angle = (l: Lobe, q: P): number => (Math.atan2(q[1] - l.c[1], q[0] - l.c[0]) * 180) / Math.PI;
const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/** Fillet circle tangent to both lobes from outside, in the notch above them; returns the two tangent points. */
function fillet(a: Lobe, b: Lobe, r: number): { ta: P; tb: P } {
  const ra = a.r + r;
  const rb = b.r + r;
  const d = len(sub(b.c, a.c));
  const x = (d * d + ra * ra - rb * rb) / (2 * d);
  const h = Math.sqrt(ra * ra - x * x);
  const u: P = [(b.c[0] - a.c[0]) / d, (b.c[1] - a.c[1]) / d];
  const base: P = [a.c[0] + u[0] * x, a.c[1] + u[1] * x];
  const f1: P = [base[0] - u[1] * h, base[1] + u[0] * h];
  const f2: P = [base[0] + u[1] * h, base[1] - u[0] * h];
  const f = f1[1] < f2[1] ? f1 : f2;
  const toward = (l: Lobe): P => {
    const v = sub(f, l.c);
    const m = len(v);
    return [l.c[0] + (v[0] / m) * l.r, l.c[1] + (v[1] / m) * l.r];
  };
  return { ta: toward(a), tb: toward(b) };
}

/** Distance from point q to segment ab. */
function segDist(q: P, a: P, b: P): number {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2)));
  return len(sub(q, [a[0] + ab[0] * t, a[1] + ab[1] * t]));
}

/** Arrow centrelines (UI units) on x 12: `down` puts the head at the bottom. Tip 0.5 past the shaft end, as on arrow-right. */
function arrowSegs(down: boolean, wing: number): { shaft: [P, P]; head: [P, P, P] } {
  const { top, bottom } = ARROW;
  const tip = down ? bottom : top;
  const back = down ? -wing : wing;
  return {
    shaft: down ? [[12, top], [12, bottom - 0.5]] : [[12, top + 0.5], [12, bottom]],
    head: [[12 - wing, tip + back], [12, tip], [12 + wing, tip + back]],
  };
}

/**
 * Cloud outline, open at the bottom. Each end runs as far round its lobe as it can while keeping one
 * stroke of ink gap (plus a quarter unit for snapping) to the arrow, so the break is fitted per size.
 */
export function cloudPath(k: number, down: boolean): string {
  const [l1, l2, l3] = LOBES;
  const { fillet: f, wing } = sizing(k);
  const j12 = fillet(l1, l2, f);
  const j23 = fillet(l2, l3, f);
  const { shaft, head } = arrowSegs(down, wing);
  const segs: [P, P][] = [shaft, [head[0], head[1]], [head[1], head[2]]];
  const clear = (q: P): boolean => segs.every(([a, b]) => segDist(q, a, b) >= 2 * k + 0.25);
  // Left end: walk clockwise from the bottom of lobe 1 until clear; right end: anticlockwise from the bottom of lobe 3.
  let a1 = 90;
  while (!clear(at(l1, a1)) && a1 < 200) a1 += 1;
  let a3 = 90;
  while (!clear(at(l3, a3)) && a3 > -20) a3 -= 1;
  const s1 = at(l1, a1);
  const e3 = at(l3, a3);
  const arcTo = (l: Lobe, from: P, to: P, sweep: 0 | 1, r = l.r): string => {
    let span = angle(l, to) - angle(l, from);
    if (sweep) span = ((span % 360) + 360) % 360;
    else span = ((-span % 360) + 360) % 360;
    return `A${n(r)} ${n(r)} 0 ${span > 180 ? 1 : 0} ${sweep} ${n(to[0])} ${n(to[1])}`;
  };
  return [
    `M${n(s1[0])} ${n(s1[1])}`,
    arcTo(l1, s1, j12.ta, 1),
    `A${f} ${f} 0 0 0 ${n(j12.tb[0])} ${n(j12.tb[1])}`,
    arcTo(l2, j12.tb, j23.ta, 1),
    `A${f} ${f} 0 0 0 ${n(j23.tb[0])} ${n(j23.tb[1])}`,
    arcTo(l3, j23.tb, e3, 1),
  ].join('');
}

/** The cloud and its arrow for one direction, shared with `cloud-upload`. */
export function cloudParts({ p, s, stroke }: Ctx, down: boolean) {
  const k = stroke / s(1);
  const { shaft, head } = arrowSegs(down, sizing(k).wing);
  return {
    cloud: part([path(transformPath(cloudPath(k, down), { scale: s(1) }))]),
    arrow: part([line(p(...shaft[0]), p(...shaft[1])), polyline(head.map((q) => p(...q)))]),
  };
}

/**
 * Cloud of three soft lobes (filleted joins, r 2.5; 1.25 at 16px) with an arrow dropping out of it. The cloud is
 * open at the bottom: its ends stop one stroke clear of the arrow head, at every size. No solid.
 */
export default defineIcon({
  id: 'cloud-download',
  tier: 'standard',
  tags: ['cloud', 'download', 'sync', 'backup', 'storage', 'arrow'],
  category: 'actions',
  parts: (ctx) => cloudParts(ctx, true),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
