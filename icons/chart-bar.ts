import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { BAR, skyline } from './chart-column.ts';

/**
 * Three bars of the family width rising left to right (8, 12.5, 17 tall), shoulder to shoulder on their own floor
 * and set a half unit left of centre: 4.75–18.25 across, 3.5–20.5 down. No axes: the bars alone are the chart.
 */
const FLOOR = 20.5;
const TOPS = [12.5, 8, 3.5] as const;
/** Half a unit left of centre: the tall bar on the right carries the mass. */
const X0 = 11.5 - (TOPS.length * BAR.width) / 2;

/**
 * Bar chart: rising bars sharing walls. Solid: the outline fills and the walls are cut out, so it reads as three
 * filled bars.
 */
export default defineIcon({
  id: 'chart-bar',
  tier: 'standard',
  tags: ['bar chart', 'bars', 'analytics', 'statistics', 'stats', 'data'],
  category: 'data-charts',
  solid: true,
  parts: (ctx) => ({
    bars: part(skyline(ctx, { x0: X0, floor: FLOOR, tops: TOPS, closed: true }), { origin: ctx.p(12, FLOOR) }),
  }),
  motion: { recipes: [pop(['bars'], 'reveal', 'rise')] },
});
