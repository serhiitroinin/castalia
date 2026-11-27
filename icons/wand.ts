import { defineIcon, dot, part, path, transformPath, type Ctx, type Vec } from '@castalia/dsl';
import { star4 } from './sparkles.ts';
import { wiggle } from './_motion.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The sparkles beside the wand's tip (UI units): a large four-point star and a small one (a dot at 16/20). */
const SPARK = { c: [17.5, 6.5] as Vec, R: 3.75, small: [20.25, 14] as Vec, smallR: 1.5 };

/** The level stick, x 1.4–13.4 about y 12, half-width `h` (wider at 16 so its sides keep the ink gap), ends eased at 1.2. */
const stick = (h: number): string => {
  const [t, b] = [12 - h, 12 + h];
  return `M2.6 ${t}H12.2A1.2 1.2 0 0 1 13.4 ${t + 1.2}V${b - 1.2}A1.2 1.2 0 0 1 12.2 ${b}H2.6A1.2 1.2 0 0 1 1.4 ${b - 1.2}V${t + 1.2}A1.2 1.2 0 0 1 2.6 ${t}Z`;
};

/**
 * Wand: a slim stick at 45° (drawn level, x 1.4–13.4 about y 12, ends eased at 1.2, then turned), its tip set
 * off by a band from 20 (3.65 from the end, clear of the end cap at 20), with a four-point sparkle and a small one where the tip points. Solid: the stick and
 * stars fill, the band cut out. Motion: the wand wiggles on hover.
 */
export default defineIcon({
  id: 'wand',
  tier: 'standard',
  tags: ['magic', 'wizard', 'auto fix', 'enhance', 'spell', 'trick'],
  category: 'ai',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const T = (d: string): string => transformPath(d, { rotate: -45, scale: s(1) });
    const fill = ctx.solid ? { fill: true as const } : {};
    const knock = ctx.solid ? { knock: true as const } : {};
    return {
      wand: part(
        [
          path(T(stick(strokeK(ctx) > 2 ? 2.5 : 2)), fill),
          path(T('M9.75 10V14'), { ...knock, min: 20 }),
        ],
        { origin: p(4.5, 19.5) },
      ),
      sparkle: part(
        [
          star4(ctx, SPARK.c, SPARK.R, fill),
          strokeK(ctx) > 1.6 ? dot(p(...SPARK.small)) : star4(ctx, SPARK.small, SPARK.smallR, fill),
        ],
        { origin: p(...SPARK.c) },
      ),
    };
  },
  motion: { recipes: [wiggle('wand')] },
});
