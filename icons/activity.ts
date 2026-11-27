import { defineIcon, part } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { softPolyline } from './chart-trend.ts';

/**
 * A heartbeat trace (UI units): flat from the left edge, one sharp spike up to 4 and down to 20, flat out to the
 * right. The two steep strokes share a slope and sit 10.8 apart.
 */
const PULSE = [
  [2, 12],
  [6, 12],
  [9, 4],
  [14.5, 20],
  [17.5, 12],
  [22, 12],
] as const;

/**
 * Activity: a pulse line. One open stroke, so the solid flag the concept carries draws the same as the outline.
 */
export default defineIcon({
  id: 'activity',
  tier: 'standard',
  tags: ['pulse', 'heartbeat', 'health', 'vitals', 'monitor', 'ekg'],
  category: 'data-charts',
  solid: true,
  parts: (ctx) => ({ pulse: part([softPolyline(ctx, PULSE, {}, 1.2)]) }),
  motion: { recipes: [drawOn(['pulse'], 'loop')] },
});
