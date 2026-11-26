import { arc, circle, defineIcon, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Medal centre and ring radius (centreline): the ring's ink tops out on the live edge (y 2). */
const C: Vec = [12, 7.5];
const RING = 4.75;

/**
 * Left ribbon tail (UI units): a strip about 5 wide, splayed a little outwards, from behind the ring to
 * the floor. Outer and inner side lines (top → bottom), and the swallowtail notch between the feet.
 * The tails' inner edges stay ≥ 4.5 apart (two strokes at 16) wherever they show.
 */
const OUTER: readonly [Vec, Vec] = [[5.5, 10], [4.25, 21.25]];
const INNER: readonly [Vec, Vec] = [[10.25, 10], [9.25, 21.25]];
const NOTCH: Vec = [6.75, 19.5];

/** Where the side line a→b first leaves the circle (C, R), going down. */
function exit(a: Vec, b: Vec, R: number): Vec {
  const d: Vec = [b[0] - a[0], b[1] - a[1]];
  const f: Vec = [a[0] - C[0], a[1] - C[1]];
  const A = d[0] ** 2 + d[1] ** 2;
  const B = 2 * (f[0] * d[0] + f[1] * d[1]);
  const K = f[0] ** 2 + f[1] ** 2 - R * R;
  const t = (-B + Math.sqrt(B * B - 4 * A * K)) / (2 * A);
  return [a[0] + t * d[0], a[1] + t * d[1]];
}

/**
 * One tail, tucked behind the medal: its top is an arc concentric with the ring, a gap (the badge gap,
 * or a stroke where that is wider) clear of it, so each tail is a closed ribbon end and the medal is
 * whole. 16 drops the notch (the stroke would close it).
 */
function tail(ctx: Ctx, mirror: boolean, options: { fill?: boolean } = {}): Element {
  const { p, s, stroke, grid } = ctx;
  const k = stroke / s(1);
  const R = RING + k + Math.max(grid.badge.gap, k);
  const o = exit(OUTER[0], OUTER[1], R);
  const i = exit(INNER[0], INNER[1], R);
  const a0 = Math.atan2(i[1] - C[1], i[0] - C[0]);
  const a1 = Math.atan2(o[1] - C[1], o[0] - C[0]);
  const top: Vec[] = Array.from({ length: 6 }, (_, n) => {
    const a = a0 + ((a1 - a0) * (n + 1)) / 7;
    return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)];
  });
  const feet: [number, number, number?][] = [
    [...o],
    [...OUTER[1], 1.2],
    ...(k > 2 ? [] : [[...NOTCH, 1.2] as [number, number, number]]),
    [...INNER[1], 1.2],
    [...i],
    ...top.map((q) => [...q] as [number, number]),
  ];
  const pts = mirror ? feet.map(([x, y, r]) => [24 - x, y, r] as [number, number, number?]).reverse() : feet;
  return polygon(
    pts.map(([x, y, r]) => (r ? [...p(x, y), s(r)] : p(x, y))),
    options,
  );
}

/**
 * Award: a rosette, a round medal (ring r 4.75, high in the frame) over two ribbon tails that splay
 * out to the floor and end in a swallowtail notch. The tails tuck behind the medal with a concentric
 * gap, so both stay whole. Highlight, upper left inside the ring, from 24. Solid: disc and tails fill,
 * the highlight is cut out.
 */
export default defineIcon({
  id: 'award',
  tier: 'standard',
  tags: ['medal', 'prize', 'achievement', 'rosette', 'badge', 'winner', 'ribbon'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    return {
      medal: part(
        [circle(p(...C), s(RING), { fill: true }), arc(p(...C), s(RING - 2), 200, 250, { knock: true, min: 24 })],
        { origin: p(...C) },
      ),
      tails: part([tail(ctx, false, { fill: true }), tail(ctx, true, { fill: true })]),
    };
  },
  motion: { recipes: [wiggle('medal', 'hover', 'swing')] },
});
