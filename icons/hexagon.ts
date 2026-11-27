import { defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/** Squircle reach at every corner: the triangle's 3.5, so the polygon family rounds alike. */
export const POLY_REACH = 3.5;

/** How far a squircle tip of reach `r` on a corner of interior angle `deg` sits inside its vertex. */
export const tipInset = (r: number, deg: number): number => 0.2 * r * 2 * Math.cos(((deg / 2) * Math.PI) / 180);

/**
 * A regular polygon of `n` sides centred on (cx, cy) (UI units), corner radius `R` to the vertices, first vertex
 * at `start` degrees (0 = up, clockwise), every corner at `reach`. Solid: filled.
 */
export function regularPolygon({ p, s }: Pick<Ctx, 'p' | 's'>, n: number, cx: number, cy: number, R: number, start = 0, reach = POLY_REACH): Element {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 * i) / n) * Math.PI) / 180;
    return [...p(cx + R * Math.sin(a), cy - R * Math.cos(a)), s(reach)] as [number, number, number];
  });
  return polygon(pts, { fill: true });
}

/** Where the hexagon's side tips put their ink, from the canvas edge: diamond's tips (1.9). */
const TIP_INK = 1.9;

/**
 * The hexagon: regular, flat top and bottom, tips left and right, so it stays clear of the cube's upright
 * outline. The tips' ink lands where diamond's do (1.9 from the edge, about 20.2 across) and the flats sit
 * 18.4 apart, between the triangle's 18.5 base and the 18 square: three soft shapes of one weight.
 */
export function hexagonShape(ctx: Ctx): Element {
  const hw = ctx.hw / ctx.s(1);
  const R = 12 - TIP_INK - hw + tipInset(POLY_REACH, 120);
  return regularPolygon(ctx, 6, 12, 12, R, 30);
}

/** Hexagon: the plain six-sided shape, flat top. Solid: filled. */
export default defineIcon({
  id: 'hexagon',
  tier: 'lean',
  tags: ['shape', 'polygon', 'geometry', 'six sided', 'honeycomb'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ hexagon: part([hexagonShape(ctx)]) }),
});
