import { defineIcon, line, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The projector, side on (UI units, centrelines): a squircle body on the left, x 2.75–10.75, y 7.75–15.25,
 * reach 3.5; a lens barrel out of its right wall, two strokes long (so its mouth keeps a stroke of air to the
 * wall), y 9.25–13.75, reach 1.2; and the beam, two lines leaving the mouth corners, a gap clear of it, and
 * diverging onto a screen, a full-height line on the right edge (x 21.25, y 2.75–21.25) that runs past both
 * ends of the beam so beam and screen never close into a speaker cone. No rays above the body: those read as
 * a flash. From 24 two feet stand it on a table (below 24 they close up).
 */
export const PROJECTOR = {
  body: { l: 2.75, r: 10.75, t: 7.75, b: 15.25, reach: 3.5 },
  barrel: { t: 9.25, b: 13.75, reach: 1.2 },
  feet: { x: [5, 8.5], y: 18.25 },
  screen: { x: 21.25, t: 2.75, b: 21.25 },
  beam: { t: 4.75, b: 18.25, gap: 2 },
} as const;

/** Projector: a body with its lens forward, throwing a beam onto a screen. No solid. */
export default defineIcon({
  id: 'projector',
  tier: 'rich',
  tags: ['projection', 'presentation', 'cinema', 'movie', 'beamer', 'slideshow'],
  category: 'devices',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { body, barrel, feet, screen, beam } = PROJECTOR;
    const mouth = body.r + 2 * k;
    const ray = (y0: number, y1: number) => {
      const dx = screen.x - mouth;
      const dy = y1 - y0;
      const t0 = beam.gap / Math.hypot(dx, dy);
      return line(p(mouth + dx * t0, y0 + dy * t0), p(screen.x, y1));
    };
    return {
      body: part([
        roundedRect(...p(body.l, body.t), s(body.r - body.l), s(body.b - body.t), s(body.reach)),
        polyline([p(body.r, barrel.t), [...p(mouth, barrel.t), s(barrel.reach)], [...p(mouth, barrel.b), s(barrel.reach)], p(body.r, barrel.b)]),
      ]),
      feet: part(feet.x.map((x) => line(p(x, body.b), p(x, feet.y), { min: 24 }))),
      beam: part([ray(barrel.t, beam.t), ray(barrel.b, beam.b)]),
      screen: part([line(p(screen.x, screen.t), p(screen.x, screen.b))]),
    };
  },
});
