import { defineIcon, line, part, path, polygon, polyline, transformPath, type Vec } from '@castalia/dsl';
import { is16 } from './server.ts';

/**
 * The half sandwich (UI units, centrelines), standing on its crust: the front slice a right triangle with its square
 * corner at `R` and the diagonal cut from `L` up to `T`; the cut face a band of depth `D` (along (−1, −1)) running
 * back from the cut to the far slice's edge.
 */
const R: Vec = [21.25, 21.25];
/** The cut face's depth: 4.5, and 6.75 at 16px so the filling keeps a stroke's gap each side. */
const DEPTH = { ui: 4.5, ui16: 6.75 } as const;
/** The crust's inner edge on the front slice: in by `CRUST` from the two square sides. */
const CRUST = 3;

/** The geometry for cut-face depth `D`: the band reaches the top-left padding, so the slice grows as D shrinks. */
function sandwich(D: number) {
  const L: Vec = [2.75 + D, R[1]];
  const T: Vec = [R[0], 2.75 + D];
  const back = (q: Vec, k = 1): Vec => [q[0] - D * k, q[1] - D * k];
  return { L, T, back };
}

/**
 * The filling: a wave along the middle of the cut face from the left end to the right, `n` half-waves of amplitude
 * `amp` (as cubics), in UI units.
 */
function fillingD(D: number, amp: number, n = 5): string {
  const { L, T, back } = sandwich(D);
  const a = back(L, 0.5);
  const b = back(T, 0.5);
  const u: Vec = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  const len = Math.hypot(...u);
  const nrm: Vec = [-u[1] / len, u[0] / len];
  const k = amp * 1.33;
  const at = (t: number, off: number): Vec => [a[0] + u[0] * t + nrm[0] * off, a[1] + u[1] * t + nrm[1] * off];
  let d = `M${a[0]} ${a[1]}`;
  for (let i = 0; i < n; i++) {
    const sgn = i % 2 === 0 ? 1 : -1;
    const [c1, c2, e] = [at(i + 1 / 3, sgn * k), at(i + 2 / 3, sgn * k), at(i + 1, 0)];
    d += `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${e[0]} ${e[1]}`;
  }
  return d;
}

/**
 * Sandwich: a half sandwich cut on the diagonal, standing on its crust in three-quarter view: the triangular front
 * slice with its crust's inner edge along the two square sides, and behind the cut the cut face, a band split by a
 * wavy line of filling (straight at 16px). Not a stack, so no domed bun (the old side-on stack read as a burger).
 * No solid.
 */
export default defineIcon({
  id: 'sandwich',
  tier: 'rich',
  tags: ['lunch', 'snack', 'deli', 'picnic', 'meal', 'sub'],
  category: 'food',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const D = is16(ctx) ? DEPTH.ui16 : DEPTH.ui;
    const { L, T, back } = sandwich(D);
    const amp = is16(ctx) ? 0 : stroke / s(1) > 1.6 ? 0.6 : 1;
    const c = CRUST;
    const crust: Vec[] = [
      [L[0] + c, R[1] - c],
      [R[0] - c, R[1] - c],
      [R[0] - c, T[1] + c],
    ];
    return {
      bread: part([
        polygon([
          [...p(...back(L)), s(1.2)],
          [...p(...back(T)), s(1.2)],
          [...p(...T), s(1.2)],
          [...p(...R), s(2)],
          [...p(...L), s(1.2)],
        ]),
        line(p(...L), p(...T)),
        polyline(crust.map((q, i) => (i === 1 ? [...p(...q), s(1.2)] : p(...q))), { min: 24 }),
      ], { origin: p(12, 21.25) }),
      filling: part([amp === 0 ? line(p(...back(L, 0.5)), p(...back(T, 0.5))) : path(transformPath(fillingD(D, amp), { scale: s(1) }))]),
    };
  },
});
