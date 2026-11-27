import { arc, circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { ellipseArc, hwUi, SQUASH } from './cube.ts';

/**
 * The sphere: a ring on the circle keyline (circle-plus's, ink 20) and its equator in the solids' view, the front
 * half of an ellipse at the shared squash (ry = r / 2), the back half hidden and omitted as on every solid.
 * From 20 the house highlight, a short arc upper left, says the ball is round rather than a bowl.
 */
export function sphereElements(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const r = 10 - hwUi(ctx);
  return [
    circle(p(12, 12), s(r)),
    path(ellipseArc(ctx, 12, 12, r, r * SQUASH, 0, 180)),
    arc(p(12, 12), s(r - 3.5), 200, 245, { min: 20 }),
  ];
}

/** Sphere: a ball with its equator, back half hidden. No solid. */
export default defineIcon({
  id: 'sphere',
  tier: 'standard',
  tags: ['3d', 'ball', 'orb', 'shape', 'geometry', 'round'],
  category: 'shapes',
  parts: (ctx) => ({ sphere: part(sphereElements(ctx)) }),
});
