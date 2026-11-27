import { arc, defineIcon, part } from '@castalia/dsl';
import { strokeK, type P } from './cloud.ts';
import { bands, fogFloor, fogStep } from './mist.ts';
import { joinRays, sunRays, type SunSize } from './sun.ts';

/**
 * The half sun per stroke `k` (UI units), sun's construction a little larger at 24 and 20 (only its top half
 * shows); at 16 it shrinks so the top ray stays inside the live area.
 */
const hazeSun = (k: number): SunSize =>
  k > 2 ? { R: 3.5, len: 0.75 } : k > 1.6 ? { R: 4.75, len: 1.25 } : { R: 5.25, len: 1.75 };

/**
 * Haze: half a sun on the horizon, veiled by cloud-fog's two bands (4.5–15 and 9–19.5) on the fog rhythm below
 * it. The horizon is the first band of the rhythm; the sun keeps its three upper rays (the level ones would lie
 * on the horizon). No solid.
 */
export default defineIcon({
  id: 'haze',
  tier: 'standard',
  tags: ['weather', 'hazy', 'smog', 'fog', 'sun', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const step = fogStep(ctx);
    const y2 = fogFloor(ctx);
    const y1 = y2 - step;
    const yh = y1 - step;
    const size = hazeSun(strokeK(ctx));
    const c: P = [12, yh];
    return {
      sun: part([arc(p(...c), s(size.R), 180, 360), ...joinRays(sunRays(ctx, c, size, [225, 270, 315]))], {
        origin: p(...c),
      }),
      haze: part([
        bands(ctx, [
          [2.75, 21.25, yh],
          [4.5, 15, y1],
          [9, 19.5, y2],
        ]),
      ]),
    };
  },
});
