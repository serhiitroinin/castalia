import { defineIcon, part, type Ctx, type Element } from '@castalia/dsl';
import { POLY_REACH, regularPolygon, tipInset } from './hexagon.ts';

/**
 * The pentagon: regular, point up, every corner at the hexagon's reach. Ink 19.5 tall, as wide as the hexagon is
 * tall plus a little (about 19.6). Optically centred like the triangle: the midpoint of its centroid (the circle
 * centre) and its box centre lands on the canvas centre, so the point rides a touch high.
 */
export function pentagonShape(ctx: Ctx): Element {
  const hw = ctx.hw / ctx.s(1);
  const ink = 19.5;
  // Centreline height: apex tip rounded in, base flat.
  const R = (ink - 2 * hw + tipInset(POLY_REACH, 108)) / (1 + Math.cos(Math.PI / 5));
  const cy = 12 + (R * (1 - Math.cos(Math.PI / 5))) / 4;
  return regularPolygon(ctx, 5, 12, cy, R);
}

/** Pentagon: the plain five-sided shape, point up. No solid. */
export default defineIcon({
  id: 'pentagon',
  tier: 'lean',
  tags: ['shape', 'polygon', 'geometry', 'five sided', 'pentagonal'],
  category: 'shapes',
  parts: (ctx) => ({ pentagon: part([pentagonShape(ctx)]) }),
});
