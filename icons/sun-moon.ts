import { defineIcon, part } from '@castalia/dsl';
import { strokeK, type P } from './cloud.ts';
import { crescentAt, crescentShape } from './moon.ts';
import { sunBehind, type SunSize } from './sun.ts';

/** The crescent low left (moon's, at 1.25×), its bite opening to the upper right. */
const MOON_C = crescentAt([10, 13.5], 1.25);
/** The small sun at the bite's upper edge, per stroke `k`: its outer rays end on the live area's top and right. */
const sunSize = (k: number): SunSize =>
  k > 2 ? { R: 2, len: 0.75 } : k > 1.6 ? { R: 2.25, len: 0.75 } : { R: 2.25, len: 1 };
const sunAt = (k: number, { R, len }: SunSize): P => {
  const ext = R + 2 * k + len;
  return [22 - ext, 2 + ext];
};

/**
 * Sun-moon: day and night together. The family crescent low left and, nestled in its bite, a small sun whose
 * rays that would come near the crescent are dropped (`sunBehind`), so the pair reads as one mark. No solid.
 */
export default defineIcon({
  id: 'sun-moon',
  tier: 'standard',
  tags: ['day and night', 'theme', 'dark mode', 'light mode', 'appearance', 'auto'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const k = strokeK(ctx);
    const size = sunSize(k);
    const moon = crescentShape(ctx, MOON_C);
    return {
      moon: part([moon], { origin: ctx.p(...MOON_C.c) }),
      sun: sunBehind(ctx, sunAt(k, size), size, [moon]),
    };
  },
});
