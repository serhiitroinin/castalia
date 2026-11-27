import { arc, defineIcon, line, part, path, transformPath, type Ctx } from '@castalia/dsl';

type Vec = readonly [number, number];

/**
 * The power symbol (UI units, centrelines): a ring of radius 8.5 about (12, 12.75), so its ink fills the
 * live area's floor, broken at the top by `gap` degrees each side of 12 o'clock, and a bar on the centre
 * line from the top of the live area to `barEnd`, a little above the ring's centre.
 */
export const POWER = { c: [12, 12.75] as Vec, r: 8.5, gap: 40, top: 2.75, barEnd: 11.25 } as const;

const rad = (deg: number): number => (deg * Math.PI) / 180;
/** Point on the ring at `deg` (0° = east, clockwise on screen). */
const onRing = (deg: number): Vec => [POWER.c[0] + POWER.r * Math.cos(rad(deg)), POWER.c[1] + POWER.r * Math.sin(rad(deg))];

/** The broken ring: from the right of the gap clockwise round to its left. */
export function powerRing({ p, s }: Ctx) {
  const { c, r, gap } = POWER;
  return arc(p(...c), s(r), -90 + gap, 270 - gap);
}

/** The bar. */
export function powerBar({ p }: Ctx) {
  return line(p(12, POWER.top), p(12, POWER.barEnd));
}

/**
 * Solid: the ring closed into one filled shape. Its outer edge is the ring; its ends turn inward along a
 * notch that keeps a stroke of air each side of the bar (walls 2 strokes off the centre line) and bottoms
 * out 2 strokes below the bar's end. Corners are squircles (reach 2
 * throughout).
 */
function solidRing({ s, stroke }: Ctx) {
  const { r, gap, barEnd } = POWER;
  const k = stroke / s(1);
  const w = 2 * k;
  const yb = barEnd + 2 * k;
  const a0 = -90 + gap; // right end
  const a1 = 270 - gap; // left end
  const R1 = onRing(a0);
  const L1 = onRing(a1);
  const L2: Vec = [12 - w, yb];
  const R2: Vec = [12 + w, yb];
  const toward = (from: Vec, to: Vec, d: number): Vec => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [from[0] + ((to[0] - from[0]) * d) / len, from[1] + ((to[1] - from[1]) * d) / len];
  };
  const H = 0.8;
  const f = (n: number) => Math.round(n * 1000) / 1000;
  const pt = (v: Vec) => `${f(v[0])} ${f(v[1])}`;
  // A squircle corner at V from a (on the incoming edge) to b (on the outgoing edge).
  const corner = (a: Vec, v: Vec, b: Vec) =>
    `C${pt([a[0] + H * (v[0] - a[0]), a[1] + H * (v[1] - a[1])])} ${pt([b[0] + H * (v[0] - b[0]), b[1] + H * (v[1] - b[1])])} ${pt(b)}`;
  const big = 2;
  const small = 2;
  const da = (big / r) * (180 / Math.PI);
  const start = onRing(a0 + da);
  const arcEnd = onRing(a1 - da);
  const d =
    `M${pt(start)}A${r} ${r} 0 1 1 ${pt(arcEnd)}` +
    corner(arcEnd, L1, toward(L1, L2, big)) +
    `L${pt(toward(L2, L1, small))}` +
    corner(toward(L2, L1, small), L2, toward(L2, R2, small)) +
    `L${pt(toward(R2, L2, small))}` +
    corner(toward(R2, L2, small), R2, toward(R2, R1, small)) +
    `L${pt(toward(R1, R2, big))}` +
    corner(toward(R1, R2, big), R1, start) +
    'Z';
  return path(transformPath(d, { scale: s(1) }), { fill: true });
}

/**
 * Power: the standard power symbol, a ring broken at the top with a bar dropping into the break. Solid: the
 * ring closes into one filled horseshoe notched round the bar; the bar stays a line.
 */
export default defineIcon({
  id: 'power',
  tier: 'standard',
  tags: ['on', 'off', 'shutdown', 'turn off', 'switch', 'button', 'standby'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    ring: part([ctx.solid ? solidRing(ctx) : powerRing(ctx)]),
    bar: part([powerBar(ctx)]),
  }),
});
