import { defineIcon, dot, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { sparkle } from './camera-ai.ts';
import { pulse } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The three stars (UI units): a large one low left, a medium one top right, a small one low right. */
export const SPARKLES = {
  large: { c: [9.5, 13.5] as Vec, R: 7.5 },
  medium: { c: [18, 6] as Vec, R: 3.5 },
  small: { c: [18.75, 18] as Vec, R: 2.25 },
} as const;

/** A four-point star (camera-ai's pinched sparkle) that can take fill/knock options. */
export function star4(ctx: Ctx, c: Vec, R: number, options: Element['options'] = {}): Element {
  return path((sparkle(ctx, c, R) as Extract<Element, { kind: 'path' }>).d, options);
}

/**
 * Sparkles: three four-point stars of clearly different sizes, the large one carrying the weight, two smaller
 * ones balancing it on the right. At 16 the smallest is a dot (a star that small closes into a blob). Solid:
 * the stars fill. Motion: the stars twinkle in turn.
 */
export default defineIcon({
  id: 'sparkles',
  tier: 'standard',
  tags: ['magic', 'ai', 'shine', 'new', 'glitter', 'twinkle'],
  category: 'ai',
  solid: true,
  parts: (ctx) => {
    const { p } = ctx;
    const fill = ctx.solid ? { fill: true as const } : {};
    const { large, medium, small } = SPARKLES;
    return {
      large: part([star4(ctx, large.c, large.R, fill)], { origin: p(...large.c) }),
      medium: part([star4(ctx, medium.c, medium.R, fill)], { origin: p(...medium.c) }),
      small: part([strokeK(ctx) > 2 ? dot(p(...small.c)) : star4(ctx, small.c, small.R, fill)], {
        origin: p(...small.c),
      }),
    };
  },
  motion: { recipes: [pulse(['large', 'medium', 'small'], 'scale', 'twinkle')] },
});
