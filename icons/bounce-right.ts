import { circle, defineIcon, elementGeometry, geometry as G, part, path, transformPath, type Ctx, type Subpath, type Vec } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The bounce, moving right (UI units, centrelines; each arc a parabola drawn as a quadratic). The ball drops from
 * the top left (apex at 2.75, 2.75) and lands at x 6.5; one hop (peak 7) takes it to x 13.5 and a lower one
 * (peak 11.5) runs into the ball, which sits on its landing point at the lower right (centre 19.25, 18, r 2.75).
 * The landings share one height (`LAND`) but no floor is drawn. At 16 the trail thins to a few dashes and the ball
 * outweighs it, so the whole drawing moves up 1.75 and back 1.5 to keep its optical centre.
 */
const LAND = 18;
const DROP = { apex: [2.75, 2.75] as Vec, land: 6.5 };
const HOPS: readonly (readonly [number, number, number])[] = [
  [6.5, 13.5, 7],
  [13.5, 19.25, 11.5],
];
const BALL: Vec = [19.25, LAND];
const BALL_R = 2.75;

/**
 * An open subpath cut into evenly spaced dashes about `dash` long with a centreline gap of `gap` between them, and
 * a full gap left open at each end, so two arcs never meet in a point at a landing.
 */
function dashes(sp: Subpath, dash: number, gap: number): Subpath[] {
  const L = G.subpathLength(sp);
  const n = Math.max(1, Math.round((L - gap) / (dash + gap)));
  const d = Math.max((L - (n + 1) * gap) / n, 0.01);
  return Array.from({ length: n }, (_, i) => G.sliceSubpath(sp, gap + i * (d + gap), gap + i * (d + gap) + d));
}

/**
 * One bounce: the dashed trail and the ball, mirrored about x 12 when `dir` is -1. The trail is one dashed path,
 * each arc dashed on its own; the last arc stops a stroke of ink short of the ball. Shared by bounce-right and
 * bounce-left.
 */
export function bounceParts(ctx: Ctx, dir: 1 | -1) {
  const { p, s, stroke, grid } = ctx;
  const k = strokeK(ctx);
  const [dx, dy] = k > 2 ? [-1.5, -1.75] : [0, 0];
  const X = (x: number): number => (dir === 1 ? x + dx : 24 - x - dx);
  const Y = (y: number): number => y + dy;
  const pt = (x: number, y: number): string => `${X(x)} ${Y(y)}`;
  const [ax, ay] = DROP.apex;
  const arcs = [
    `M${pt(ax, ay)}Q${pt((ax + DROP.land) / 2, ay)} ${pt(DROP.land, LAND)}`,
    ...HOPS.map(([a, b, peak]) => `M${pt(a, LAND)}Q${pt((a + b) / 2, LAND - 2 * (LAND - peak))} ${pt(b, LAND)}`),
  ];
  const ball = p(X(BALL[0]), Y(BALL[1]));
  const clear = s(BALL_R) + 2 * stroke;
  const nearBall = (q: Vec): boolean => G.dist(q, ball) < clear;
  const dash = s(k > 2 ? 2 : 1.25);
  const trail = arcs.flatMap((d) =>
    elementGeometry(path(transformPath(d, { scale: s(1) })), grid)
      .flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, nearBall)))
      .filter((sp) => G.subpathLength(sp) > stroke)
      .flatMap((sp) => dashes(sp, dash, 2 * stroke)),
  );
  return {
    trail: part([path(G.subpathsToD(trail))]),
    ball: part([circle(ball, s(BALL_R))], { origin: ball }),
  };
}

/** Bounce-right: a ball that has bounced to the right, its dashed trail shrinking hops. No solid. */
export default defineIcon({
  id: 'bounce-right',
  tier: 'standard',
  tags: ['bounce', 'ball', 'rebound', 'animation', 'trajectory', 'right'],
  category: 'design',
  parts: (ctx) => bounceParts(ctx, 1),
});
