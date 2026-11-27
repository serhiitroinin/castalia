import { defineIcon, part } from '@castalia/dsl';
import { strokeK, type P } from './cloud.ts';
import { sunBehind, type SunSize } from './sun.ts';
import { mercury, thermoShape } from './thermometer.ts';

/** The small sun (cloud-sun's size) high left, centre placed so its outer rays end on the live area. */
const SUN: P = [9.5, 9.5];
const sunSize = (k: number): SunSize =>
  k > 2 ? { R: 2.25, len: 0.75 } : k > 1.6 ? { R: 2.5, len: 1 } : { R: 2.75, len: 1.25 };

/**
 * Thermometer-sun: thermometer moved right, with a small sun high left behind it; the disc is cut back a stroke
 * clear of the tube and the rays that would touch it are dropped (`sunBehind`). No solid.
 */
export default defineIcon({
  id: 'thermometer-sun',
  tier: 'standard',
  tags: ['temperature', 'hot', 'heat', 'summer', 'weather', 'warm'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const x = 15.75;
    const tube = thermoShape(ctx, x);
    return {
      sun: sunBehind(ctx, SUN, sunSize(strokeK(ctx)), [tube]),
      thermometer: part([tube, mercury(ctx, x)], { origin: ctx.p(x, 12) }),
    };
  },
});
