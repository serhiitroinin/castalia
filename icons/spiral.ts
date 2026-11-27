import { defineIcon, part, path, type Ctx } from '@castalia/dsl';

/** Turns per size: 2.5 at 20 and 24; 2 at 16, where 2.5 turns would close the gaps below one stroke. */
const turnsFor = (k: number): number => (k > 2 ? 2 : 2.5);
/** Radius (UI units) where the curl starts, so the centre is a small hook rather than a point. */
const START_R = 0.6;
/** Screen angle (degrees, 0 = east, clockwise) of the outer end: the tail finishes at 12 o'clock. */
const END_DEG = -90;

/**
 * Archimedean spiral (r grows linearly with angle) from a small curl at the centre, clockwise outward, ending at
 * 12 o'clock. Its ink runs 20 tall like the circle keyline: the end sits on the top edge and the turn below it
 * (half a pitch in) on the bottom, so outer·2 − pitch/2 = 20 − stroke. The pole moves right by a quarter pitch to
 * centre it across. Pitch ≈ 3.8 at 24 and 20, 4.7 at 16, every gap more than a stroke. Cubic Béziers fitted every
 * 30° from the curve's tangent.
 */
export function spiralPath({ p, s, stroke }: Ctx): string {
  const w = stroke / s(1);
  const turns = turnsFor(w);
  const outer = (20 - w - START_R / (2 * turns)) / (2 - 1 / (2 * turns));
  const span = turns * 2 * Math.PI;
  const b = (outer - START_R) / span;
  const pitch = 2 * Math.PI * b;
  const cx = 12 + pitch / 4;
  const cy = 2 + w / 2 + outer;
  const end = (END_DEG * Math.PI) / 180;
  const step = Math.PI / 6;
  const at = (t: number): { pt: [number, number]; d: [number, number] } => {
    const r = START_R + b * t;
    const phi = end - span + t;
    const c = Math.cos(phi), sn = Math.sin(phi);
    return { pt: [cx + r * c, cy + r * sn], d: [b * c - r * sn, b * sn + r * c] };
  };
  const f = (v: readonly [number, number]): string => p(v[0], v[1]).join(' ');
  const n = Math.ceil(span / step);
  const h = span / n;
  let prev = at(0);
  const out = [`M${f(prev.pt)}`];
  for (let i = 1; i <= n; i++) {
    const next = at(i * h);
    const c1: [number, number] = [prev.pt[0] + (prev.d[0] * h) / 3, prev.pt[1] + (prev.d[1] * h) / 3];
    const c2: [number, number] = [next.pt[0] - (next.d[0] * h) / 3, next.pt[1] - (next.d[1] * h) / 3];
    out.push(`C${f(c1)} ${f(c2)} ${f(next.pt)}`);
    prev = next;
  }
  return out.join('');
}

/** Spiral: two and a half turns out from the centre (two at 16). No solid. */
export default defineIcon({
  id: 'spiral',
  tier: 'standard',
  tags: ['swirl', 'vortex', 'hypnosis', 'twirl', 'whirl', 'dizzy'],
  category: 'communication',
  parts: (ctx) => ({ spiral: part([path(spiralPath(ctx))], { origin: ctx.p(12, 12) }) }),
});
