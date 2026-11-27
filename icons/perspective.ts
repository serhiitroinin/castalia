import { defineIcon, line, part, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { SOLID_REACH } from './cube.ts';

/**
 * Perspective: a floor grid running back to a vanishing point on the horizon. The horizon spans the top and the
 * vanishing point sits in its middle. The floor's near edge closes the bottom; its sides run on past the tiles
 * towards the vanishing point and stop a clear gap short of the horizon, so the far end stays open (no frame).
 * From 24 the tiles are two rows of four, the far row shallower; at 16 and 20 one row of two.
 * Near corners at the solids' reach 2.
 */
export function perspectiveElements(ctx: Ctx): Element[] {
  const { p, s, stroke } = ctx;
  const w = stroke / s(1); // 2.25 at 16, 1.8 at 20, 1.5 at 24
  const near1 = w > 2 ? 15.25 : 16.25; // first row behind the near edge
  const vy = 4; // horizon, with the vanishing point at (12, vy)
  const near = 20;
  const nh = 9.5; // half the near edge
  const top = vy + 3.5; // where the sides stop
  const far = w > 1.6 ? near1 : 13; // far end of the tiles
  // x of the ray through the near edge at 12 - k·nh, at height y.
  const xAt = (y: number, k = 1) => 12 - (k * nh * (y - vy)) / (near - vy);
  const v = ([x, y]: Vec, r = 0) => [...p(x, y), s(r)] as [number, number, number];
  const ray = (k: number, min?: 16 | 20 | 24) => line(p(xAt(far, k), far), p(12 - k * nh, near), min ? { min } : {});
  const cross = (y: number, min?: 16 | 20 | 24) => line(p(xAt(y), y), p(24 - xAt(y), y), min ? { min } : {});
  return [
    line(p(2.5, vy), p(21.5, vy)),
    polyline([v([xAt(top), top]), v([12 - nh, near], SOLID_REACH), v([12 + nh, near], SOLID_REACH), v([24 - xAt(top), top])]),
    ray(0),
    ray(0.5, 24),
    ray(-0.5, 24),
    cross(near1),
    cross(13, 24),
  ];
}

/** Perspective: a floor grid receding to a vanishing point on the horizon. No solid. */
export default defineIcon({
  id: 'perspective',
  tier: 'standard',
  tags: ['3d', 'depth', 'skew', 'distort', 'vanishing point', 'horizon'],
  category: 'shapes',
  parts: (ctx) => ({ plane: part(perspectiveElements(ctx)) }),
});
