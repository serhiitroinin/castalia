import { defineIcon, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Inner vertices at half the tip radius, as on star. */
const INNER = 0.5;

/** The two stars (UI units): centre and tip radius. A large one low left, a small one top right. */
export const STARS = {
  large: { c: [9.75, 14.25] as Vec, R: 7.5 },
  small: { c: [18.25, 5.75] as Vec, R: 3.75 },
} as const;

/**
 * A soft five-point star, top tip up, about `c` with tip radius `R` (star's proportions): tips eased at reach
 * 2 (1.5 on the small star and at 16, where the stroke already rounds them), inner corners at 1.5 (1.2 small).
 */
export function fivePointStar(ctx: Ctx, c: Vec, R: number, options: Element['options'] = {}): Element {
  const { p, s, stroke } = ctx;
  const small = R < 5;
  const tip = small || stroke / s(1) > 2 ? 1.5 : 2;
  const inner = small ? 1.2 : 1.5;
  return polygon(
    Array.from({ length: 10 }, (_, i) => {
      const t = (i * Math.PI) / 5;
      const r = i % 2 ? INNER * R : R;
      return [...p(c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)), s(i % 2 ? inner : tip)] as [number, number, number];
    }),
    options,
  );
}

/**
 * Stars: two five-point stars, a large one low left and a small one up right (sparkles is the four-point
 * family). Solid: both fill.
 */
export default defineIcon({
  id: 'stars',
  tier: 'standard',
  tags: ['night', 'sky', 'rating', 'favourites', 'space', 'starry'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => {
    const fill = ctx.solid ? { fill: true as const } : {};
    const { large, small } = STARS;
    return {
      stars: part([fivePointStar(ctx, large.c, large.R, fill), fivePointStar(ctx, small.c, small.R, fill)], {
        origin: ctx.p(12, 12),
      }),
    };
  },
});
