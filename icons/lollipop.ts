import { circle, defineIcon, line, part, path, type Ctx } from '@castalia/dsl';

/** The sweet (UI units, centrelines): a disc r 8 about (13.25, 10.75); the stick leaves its rim at 135° (lower left). */
const C = [13.25, 10.75] as const;
const R = 8;
const STICK_END = [2.75, 21.25] as const;
/** Where the spiral meets the rim (screen degrees, 0 = east, clockwise): upper right, away from the stick. */
const END_DEG = -45;
const START_R = 0.5;

/**
 * The swirl: an Archimedean spiral from a small curl at the centre, clockwise outward, running into the rim at
 * END_DEG. Its pitch is at least two strokes (so every gap holds a stroke) and at least 3.75 (about two turns at
 * 20 and 24, one and a half at 16). Cubic Béziers fitted every 30° from the curve's tangent, as spiral.ts.
 */
function swirlD({ p, s, stroke }: Ctx): string {
  const k = stroke / s(1);
  const pitch = Math.max(2 * k + 0.1, 3.75);
  const span = ((R - START_R) / pitch) * 2 * Math.PI;
  const b = (R - START_R) / span;
  const end = (END_DEG * Math.PI) / 180;
  const at = (t: number) => {
    const r = START_R + b * t;
    const phi = end - span + t;
    const c = Math.cos(phi);
    const sn = Math.sin(phi);
    return { pt: [C[0] + r * c, C[1] + r * sn] as const, d: [b * c - r * sn, b * sn + r * c] as const };
  };
  const f = (v: readonly [number, number]): string => p(v[0], v[1]).join(' ');
  const n = Math.ceil(span / (Math.PI / 6));
  const h = span / n;
  let prev = at(0);
  const out = [`M${f(prev.pt)}`];
  for (let i = 1; i <= n; i++) {
    const next = at(i * h);
    const c1 = [prev.pt[0] + (prev.d[0] * h) / 3, prev.pt[1] + (prev.d[1] * h) / 3] as const;
    const c2 = [next.pt[0] - (next.d[0] * h) / 3, next.pt[1] - (next.d[1] * h) / 3] as const;
    out.push(`C${f(c1)} ${f(c2)} ${f(next.pt)}`);
    prev = next;
  }
  return out.join('');
}

/**
 * Lollipop: a round sweet with a swirl running out into its rim, on a stick leaving to the lower left. No solid.
 */
export default defineIcon({
  id: 'lollipop',
  tier: 'standard',
  tags: ['lolly', 'sucker', 'candy', 'sweet', 'sugar', 'swirl'],
  category: 'food',
  parts: (ctx) => {
    const { p, s } = ctx;
    const a = (135 * Math.PI) / 180;
    return {
      sweet: part([circle(p(...C), s(R)), path(swirlD(ctx))], { origin: p(...C) }),
      stick: part([line(p(C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)), p(...STICK_END))]),
    };
  },
});
