import { arc, defineIcon, part } from '@castalia/dsl';
import { behindCloud, cloudShape, FRONT, lobesAt, strokeK } from './cloud.ts';
import { joinRays, sunRays, type SunSize } from './sun.ts';

/** The sun (UI units): centre, with the family rule for the rays (`sun.ts`: from two strokes off the disc). */
const SUN = [10.5, 10.75] as const;
const sunFor = (k: number): SunSize =>
  k > 2 ? { R: 2.5, len: 0.75 } : k > 1.6 ? { R: 2.75, len: 1.25 } : { R: 3, len: 1.5 };

/**
 * Cloud-sun: a small sun high left, partly hidden behind the front cloud (three quarters size, low right). The
 * disc is cut back a stroke clear of the cloud; of its eight rays, the ones the cloud would touch are dropped.
 *
 */
export default defineIcon({
  id: 'cloud-sun',
  tier: 'standard',
  tags: ['weather', 'partly cloudy', 'sunny', 'fair', 'daytime', 'forecast'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const size = sunFor(k);
    const rays = sunRays(ctx, SUN, size);
    const kept = behindCloud(ctx, [arc(p(...SUN), s(size.R), 0, 360)], FRONT, rays);
    const { lobes } = lobesAt(FRONT, k);
    return {
      // The disc (kept last by behindCloud), then all rays as one path (one element, inside the detail budget).
      sun: part([...kept.slice(-1), ...joinRays(kept.slice(0, -1))], { origin: p(...SUN) }),
      cloud: part([cloudShape(ctx, FRONT)], { origin: p(...lobes[1].c) }),
    };
  },
});
