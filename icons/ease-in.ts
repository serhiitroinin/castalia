import { circle, defineIcon, dot, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { GRID } from './border-all.ts';

/** An easing curve's character: slow start (`in`), slow end (`out`), or both (`in-out`). */
export type Ease = 'in' | 'out' | 'in-out';

const { lo, hi, mid, pitch } = GRID;
const W = hi - lo;

/**
 * The cubic's two control points, normalised (x along time, y along progress, from the start). `out` is `in`
 * with time and progress swapped, so the pair mirror each other across the diagonal: ease-in hugs the bottom and
 * climbs late, ease-out climbs at once and levels off along the top.
 */
const CTRL: Record<Ease, readonly [Vec, Vec]> = {
  in: [[0.65, 0.08], [1, 1]],
  out: [[0.08, 0.65], [1, 1]],
  'in-out': [[0.7, 0], [0.3, 1]],
};

/** A normalised point in the frame (UI units): start at the bottom-left corner, end at the top-right. */
const at = ([u, v]: Vec): Vec => [lo + u * W, hi - v * W];

const bez = (a: Vec, b: Vec, c: Vec, d: Vec, t: number): Vec => {
  const m = 1 - t;
  const w = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t] as const;
  return [w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0], w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1]];
};

/**
 * The easing graph (UI units, centrelines): border-all's 3–21 cell square as a light frame of lattice dots
 * (every 4.5), and the timing curve from its bottom-left corner (start) to its top-right corner (end). Frame dots
 * that come within a stroke of ink of the curve (or the handle) drop, so the curve reads against the free
 * corners of the frame. `control` adds the bezier handle: a straight line from the start along the first control
 * point's tangent to a control-point knob (a ring from 20, a dot at 16). Shared by ease-in, ease-out, ease-in-out and the
 * -control-point variants.
 */
export function easeParts(ctx: Ctx, ease: Ease, { control = false } = {}) {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const A = at([0, 0]);
  const B = at([1, 1]);
  const [c1, c2] = CTRL[ease].map(at) as [Vec, Vec];
  const curve = path(transformPath(`M${A[0]} ${A[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${B[0]} ${B[1]}`, { scale: s(1) }));

  // Centrelines the frame keeps clear of: the curve sampled, and the handle.
  const guard: { q: Vec; r: number }[] = [];
  for (let i = 0; i <= 80; i++) guard.push({ q: bez(A, c1, c2, B, i / 80), r: k / 2 });

  const handle: Element[] = [];
  if (control) {
    // The knob: a ring from 20 (a handle's end, as in a vector editor), a dot at 16 where its counter would close.
    const dr = k > 2 ? 1.75 : 2;
    const dir: Vec = [(c1[0] - A[0]) / Math.hypot(c1[0] - A[0], c1[1] - A[1]), (c1[1] - A[1]) / Math.hypot(c1[0] - A[0], c1[1] - A[1])];
    const end: Vec = [c1[0] - dir[0] * (k > 2 ? 0 : dr), c1[1] - dir[1] * (k > 2 ? 0 : dr)];
    handle.push(line(p(...A), p(...end)), k > 2 ? dot(p(...c1), s(dr)) : circle(p(...c1), s(dr)));
    for (let i = 0; i <= 40; i++) guard.push({ q: [A[0] + ((end[0] - A[0]) * i) / 40, A[1] + ((end[1] - A[1]) * i) / 40], r: k / 2 });
    guard.push({ q: c1, r: dr + (k > 2 ? 0 : k / 2) });
  }

  const ticks = [lo, lo + pitch, mid, hi - pitch, hi];
  const seen = new Set<string>();
  const dots: Vec[] = [];
  for (const t of ticks) {
    for (const q of [[t, lo], [hi, t], [t, hi], [lo, t]] as Vec[]) {
      const key = q.join();
      if (seen.has(key)) continue;
      seen.add(key);
      if (guard.some((g) => Math.hypot(q[0] - g.q[0], q[1] - g.q[1]) < g.r + k / 2 + k)) continue;
      dots.push(q);
    }
  }
  const frame = path(transformPath(dots.map(([x, y]) => `M${x} ${y}h0`).join(''), { scale: s(1) }));
  return {
    frame: part([frame]),
    curve: part([curve]),
    ...(control ? { handle: part(handle) } : {}),
  };
}

/** Ease-in: the timing curve that starts slow along the bottom and climbs late, in a dotted frame. No solid. */
export default defineIcon({
  id: 'ease-in',
  tier: 'standard',
  tags: ['easing', 'animation', 'timing', 'curve', 'accelerate', 'motion'],
  category: 'design',
  parts: (ctx) => easeParts(ctx, 'in'),
});
