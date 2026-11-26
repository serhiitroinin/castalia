import { defineIcon, line, part, path, roundedRect, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Battery geometry (centrelines, UI units). 20 and 24 share one drawing: a landscape squircle body
 * x 2.75–18.75, y 6.25–17.75 (reach 3.5) and a rounded terminal nub on the right reaching 21.25, so the
 * ink spans the 20-wide keyline. At 16 the heavier stroke needs room for three level bars a stroke apart,
 * so the body widens to x 2.625–20.625 (everything on the 16px snap grid) and the nub shortens.
 * `cx` is the body's centre, where inner marks (bolt, exclamation, plus) sit.
 */
export function batteryGeom({ stroke, s }: Ctx) {
  const small = stroke / s(1) > 2;
  return small
    ? { small, l: 2.625, r: 20.625, t: 5.625, b: 18.375, reach: 3.5, nub: { d: 1.5, y0: 10.125, y1: 13.875 }, cx: 11.625, cy: 12 }
    : { small, l: 2.75, r: 18.75, t: 6.25, b: 17.75, reach: 3.5, nub: { d: 2.5, y0: 10.25, y1: 13.75 }, cx: 10.75, cy: 12 };
}

/**
 * The battery's level bars (fill from the left): three upright strokes evenly spaced across the body,
 * a stroke clear of the walls and of each other at every size. Cut out in the solid.
 */
export function levelBars(ctx: Ctx, n: 0 | 1 | 2 | 3): Element[] {
  const { p } = ctx;
  const g = batteryGeom(ctx);
  const [xs, y0, y1] = g.small ? [[7.125, 11.625, 16.125], 9.375, 14.625] : [[6.75, 10.75, 14.75], 9.25, 14.75];
  return (xs as number[]).slice(0, n).map((x) => line(p(x, y0), p(x, y1), { knock: true }));
}

/**
 * The shared battery: the squircle body (filled in the solid) and the terminal nub, a soft D on the
 * right wall with no straight run (two squircle corners meeting at mid-height), so it never runs parallel
 * to the wall. The nub
 * stays a line in the solid. Every battery-* icon draws this body unchanged.
 */
export function batteryBody(ctx: Ctx) {
  const { p, s } = ctx;
  const { l, r, t, b, reach, nub } = batteryGeom(ctx);
  const h = nub.y1 - nub.y0;
  const ry = h / 2;
  const rx = nub.d;
  const x = r + nub.d;
  const k = 0.2; // squircle handles run 0.8 of the way to the corner
  const mid = (nub.y0 + nub.y1) / 2;
  const d =
    `M${r} ${nub.y0}` +
    `C${x - k * rx} ${nub.y0} ${x} ${nub.y0 + k * ry} ${x} ${mid}` +
    `C${x} ${nub.y1 - k * ry} ${x - k * rx} ${nub.y1} ${r} ${nub.y1}`;
  return {
    body: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true })]),
    nub: part([path(transformPath(d, { scale: s(1) }))]),
  };
}

/** Battery (full): the body with all three level bars. Solid: filled body, bars cut out. Motion: the bars pop on a state change. */
export default defineIcon({
  id: 'battery',
  tier: 'standard',
  tags: ['power', 'charge', 'energy', 'full', 'level', 'device'],
  category: 'devices',
  solid: true,
  parts: (ctx) => ({
    ...batteryBody(ctx),
    level: part(levelBars(ctx, 3)),
  }),
  motion: { recipes: [pop(['level'], 'state', 'charge')] },
});
