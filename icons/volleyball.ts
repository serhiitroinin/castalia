import { defineIcon, geometry as G, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { BALL_C, ballR, ballRing } from './ball-tennis.ts';

/** The three panel seams leave the centre toward these rim angles (degrees, 0 = east, clockwise), each bowing the same way. */
const SPOKES = [-90, 30, 150] as const;
const BOW = 2.75;
/** The second seam of each panel: its leading seam turned this far round the centre, starting part way out. */
const EXTRA = { turn: 42, from: 0.4 } as const;

/** The circular arc from `a` to `b` (UI units) bowing `bow` to the right of travel (SVG sweep 0): its centre and radius. */
function arcOf(a: Vec, b: Vec, bow: number): { o: Vec; r: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const r = (L * L) / 4 / (2 * bow) + bow / 2;
  const m: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const u: Vec = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  // Left of travel on screen (y down) is (u.y, -u.x): the centre sits there, opposite the bow.
  const d = r - bow;
  return { o: [m[0] + u[1] * d, m[1] - u[0] * d], r };
}

/**
 * One seam (path data, ink out): the arc from the centre `c` to the rim point `b` bowing `bow`, rotated `turn`
 * degrees about `c` and started `from` (0..1 of the way along it, by angle) instead of at the centre.
 */
function seamD({ s }: Ctx, c: Vec, b: Vec, bow: number, turn = 0, from = 0): string {
  const f = G.fmt;
  const { o, r } = arcOf(c, b, bow);
  const a0 = Math.atan2(c[1] - o[1], c[0] - o[0]);
  let a1 = Math.atan2(b[1] - o[1], b[0] - o[0]);
  // The arc runs counterclockwise on screen (sweep 0) from c to b.
  while (a1 > a0) a1 -= 2 * Math.PI;
  const as = a0 + (a1 - a0) * from;
  const t = (turn * Math.PI) / 180;
  const rot = ([x, y]: Vec): Vec => [
    c[0] + (x - c[0]) * Math.cos(t) - (y - c[1]) * Math.sin(t),
    c[1] + (x - c[0]) * Math.sin(t) + (y - c[1]) * Math.cos(t),
  ];
  const p0 = rot([o[0] + r * Math.cos(as), o[1] + r * Math.sin(as)]);
  const p1 = rot(b);
  return `M${f(s(p0[0]))} ${f(s(p0[1]))}A${f(s(r))} ${f(s(r))} 0 0 0 ${f(s(p1[0]))} ${f(s(p1[1]))}`;
}

/**
 * Volleyball: the shared ball ring split into three curved panels by seams that leave the centre and sweep out to the
 * rim 120° apart, all bowing the same way, a pinwheel. From 20 each panel also carries a second seam parallel to its
 * leading edge. No solid.
 */
export default defineIcon({
  id: 'volleyball',
  tier: 'rich',
  tags: ['volleyball', 'ball', 'sport', 'beach', 'net', 'game'],
  category: 'sports',
  parts: (ctx) => {
    const R = ballR(ctx);
    const c = BALL_C;
    const at = (deg: number, r: number): Vec => [
      c[0] + r * Math.cos((deg * Math.PI) / 180),
      c[1] + r * Math.sin((deg * Math.PI) / 180),
    ];
    const main = SPOKES.map((d) => seamD(ctx, c, at(d, R), BOW)).join('');
    const extra = SPOKES.map((d) => seamD(ctx, c, at(d, R), BOW, EXTRA.turn, EXTRA.from)).join('');
    return {
      ball: part([ballRing(ctx), path(main), path(extra, { min: 20 })]),
    };
  },
});
