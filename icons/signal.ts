import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Cellular signal (UI units, centrelines): four upright bars like battery's level bars (round-capped strokes,
 * no boxes), 5 apart across the live area (x 4.5–19.5) on a shared floor at y 20.75, rising in equal steps
 * of about 4.2 from a 5.5 stub to an 18-tall bar that reaches the top of the live area. The stub is long
 * enough that the ink's centre stays near the canvas centre at 16.
 */
export const SIGNAL = { xs: [4.5, 9.5, 14.5, 19.5], floor: 20.75, tops: [15.25, 11, 6.75, 2.75] } as const;

/** Bar `i` (0 shortest … 3 tallest). */
export function signalBar({ p }: Ctx, i: 0 | 1 | 2 | 3) {
  return line(p(SIGNAL.xs[i], SIGNAL.tops[i]), p(SIGNAL.xs[i], SIGNAL.floor));
}

/** Signal: four ascending bars. No solid. Motion: the bars pulse in turn while searching. */
export default defineIcon({
  id: 'signal',
  tier: 'standard',
  tags: ['cellular', 'reception', 'bars', 'network', 'strength', 'connection'],
  category: 'devices',
  parts: (ctx) => ({
    'bar-low': part([signalBar(ctx, 0)]),
    'bar-mid': part([signalBar(ctx, 1)]),
    'bar-high': part([signalBar(ctx, 2)]),
    'bar-full': part([signalBar(ctx, 3)]),
  }),
  motion: { recipes: [pulse(['bar-low', 'bar-mid', 'bar-high', 'bar-full'], 'opacity', 'search')] },
});
