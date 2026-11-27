import { defineIcon, part, polygon, type Ctx, type ElementOptions, type Vec } from '@castalia/dsl';

/**
 * The family triangle (UI units, centrelines), pointing up: base 18.5 wide at y 18.75, apex at y 2.5, so it
 * stands 16.25 tall (0.88 of its width, a touch taller than equilateral to make up for the rounded apex).
 * Corners take the inner reach 3.5: soft but still pointed at 16px, unlike triangle-alert's blob trigon.
 * Optical centre: a triangle's ink centroid sits a third up from its base, below its bbox centre, so the shape
 * rides high (bbox centre 10.6) and the midpoint of the two lands on the canvas centre (12, 12), the pivot
 * that triangle-up / down / left / right turn about.
 */
export const TRIANGLE = { half: 9.25, apex: 2.5, base: 18.75, reach: 3.5 } as const;

/** The pivot every rotation turns about: the triangle's optical centre. */
export const TRIANGLE_PIVOT: Vec = [12, 12];

/**
 * The triangle's three vertices (UI units), apex first, clockwise, turned `rotate` degrees clockwise about the
 * pivot and scaled `k` about it.
 */
export function trianglePoints(rotate = 0, k = 1): Vec[] {
  const { half, apex, base } = TRIANGLE;
  const [cx, cy] = TRIANGLE_PIVOT;
  const a = (rotate * Math.PI) / 180;
  const turn = ([x, y]: Vec): Vec => {
    const dx = (x - cx) * k;
    const dy = (y - cy) * k;
    const r = (n: number): number => Math.round(n * 1000) / 1000;
    return [r(cx + dx * Math.cos(a) - dy * Math.sin(a)), r(cy + dx * Math.sin(a) + dy * Math.cos(a))];
  };
  return [turn([12, apex]), turn([12 + half, base]), turn([12 - half, base])];
}

/** The triangle as one squircle polygon (`reach` from the ladder; 3.5 at full size). */
export function triangleShape(ctx: Pick<Ctx, 'p' | 's'>, rotate = 0, k = 1, reach: number = TRIANGLE.reach, options: ElementOptions = {}) {
  const { p, s } = ctx;
  return polygon(
    trianglePoints(rotate, k).map(([x, y]) => [...p(x, y), s(reach)] as [number, number, number]),
    options,
  );
}

/**
 * Caret scale for the direction set (triangle-up / down / left / right): the same triangle at 0.65 (12 wide,
 * 10.6 deep) with reach 2, so the corners keep the full triangle's proportion of round. Small enough to read as
 * a dropdown caret beside text, not the shape itself, and clearly not play's 16-across media triangle.
 */
export const CARET = { k: 0.65, reach: 2 } as const;

/** The triangle as one part, filled in the solid: full size (`triangle`) or caret size (the direction set). */
export const triangleParts = (ctx: Ctx, rotate: number, caret = false) => ({
  triangle: part(
    [triangleShape(ctx, rotate, caret ? CARET.k : 1, caret ? CARET.reach : TRIANGLE.reach, { fill: true })],
    { origin: ctx.p(...TRIANGLE_PIVOT) },
  ),
});

/** Triangle: the plain shape, apex up, optically centred. Solid: filled. */
export default defineIcon({
  id: 'triangle',
  tier: 'lean',
  tags: ['shape', 'delta', 'geometry', 'polygon', 'pyramid', 'triangular'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => triangleParts(ctx, 0),
});
