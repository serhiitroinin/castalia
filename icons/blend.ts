import { circle, defineIcon, line, part, path, type Ctx } from '@castalia/dsl';

/** Two equal discs r 6.5, offset 6.5 on each axis so they overlap by about a third. */
const R = 6.5;
const A = 8.75;
const B = 24 - A;
/** Half the distance between the centres: the lens's half-width is R minus this. */
const HALF = ((B - A) * Math.SQRT2) / 2;

/**
 * The shared lens, inked solid. Its tips are the points where the rings cross (B A and A B, so pixel
 * snapping sees the rings' own anchors and keeps them round); its two arcs bow out 0.75 stroke each
 * side, so its stroke meets the rings' ink, and its long axis is drawn through it to close the core.
 */
function overlap({ p, s, stroke }: Ctx) {
  const sag = (0.75 * stroke) / s(1);
  const ri = (HALF * HALF + sag * sag) / (2 * sag);
  const f = (n: number): string => String(Math.round(n * 1000) / 1000);
  const [x1, y1] = p(B, A);
  const [x2, y2] = p(A, B);
  const r = f(s(ri));
  return [
    path(`M${f(x1)} ${f(y1)}A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)}Z`),
    line([x1, y1], [x2, y2]),
  ];
}

/**
 * Blend: two overlapping circles on the diagonal, the lens where they meet inked solid, as a Venn
 * or multiply blend: the overlap is the mix. No solid.
 */
export default defineIcon({
  id: 'blend',
  tier: 'standard',
  tags: ['mix', 'overlay', 'blend mode', 'multiply', 'intersect', 'overlap'],
  category: 'media',
  parts: (ctx) => ({
    back: part([circle(ctx.p(A, A), ctx.s(R))]),
    front: part([circle(ctx.p(B, B), ctx.s(R))]),
    overlap: part(overlap(ctx)),
  }),
});
