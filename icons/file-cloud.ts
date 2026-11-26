import { defineIcon, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { markedFile, placeOnSheet, strokeK } from './file-check.ts';

type P = readonly [number, number];
interface Lobe {
  readonly c: P;
  readonly r: number;
}

/** cloud-download's three lobes (UI units, bottoms level at y 18) and its fillets (2.5; 1.25 at 16). */
const LOBES: readonly [Lobe, Lobe, Lobe] = [
  { c: [7.25, 14], r: 4 },
  { c: [12, 10.25], r: 5.75 },
  { c: [17, 14], r: 4 },
];
const filletR = (k: number) => (k > 2 ? 1.25 : 2.5);
/** The closed cloud's box centre (x 3.25–20.75, y 4.5–18). */
const BOX_C: P = [12, 11.25];

const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const len = (v: P): number => Math.hypot(v[0], v[1]);

/** cloud-download's fillet: circle tangent to both lobes from outside, in the notch; its two tangent points. */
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

const n = (x: number): string => String(Math.round(x * 1000) / 1000);

/**
 * cloud-download's cloud closed along its flat floor (y 18, from the left lobe's bottom to the right's),
 * its box centred on `c` at scale `f`. UI units.
 */
function cloudD(k: number, c: Vec, f: number): string {
  const [l1, l2, l3] = LOBES;
  const fr = filletR(k);
  const j12 = fillet(l1, l2, fr);
  const j23 = fillet(l2, l3, fr);
  const q = ([x, y]: P): string => `${n(c[0] + (x - BOX_C[0]) * f)} ${n(c[1] + (y - BOX_C[1]) * f)}`;
  const A = (r: number, large: 0 | 1, sweep: 0 | 1, to: P) => `A${n(r * f)} ${n(r * f)} 0 ${large} ${sweep} ${q(to)}`;
  const b1: P = [l1.c[0], l1.c[1] + l1.r];
  const b3: P = [l3.c[0], l3.c[1] + l3.r];
  return [`M${q(b1)}`, A(l1.r, 0, 1, j12.ta), A(fr, 0, 0, j12.tb), A(l2.r, 0, 1, j23.ta), A(fr, 0, 0, j23.tb), A(l3.r, 0, 1, b3), 'Z'].join('');
}

const cloud = (ctx: Ctx, c: Vec, f: number): Element[] => [path(transformPath(cloudD(strokeK(ctx), c, f), { scale: ctx.s(1) }))];

/**
 * File-cloud: the sheet with cloud-download's three-lobed cloud, closed along a flat floor, shrunk onto it
 * as large as the room under the fold allows. Cloud-stored or synced document. No solid.
 */
export default defineIcon({
  id: 'file-cloud',
  tier: 'standard',
  tags: ['document', 'cloud', 'online', 'synced', 'storage', 'backup'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => cloud(ctx, q, g), { enough: 0.6, top: 8, left: 9 });
    return markedFile(ctx, cloud(ctx, c, f), c);
  },
});
