import { defineIcon, part } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { BAR, COLUMN_TOPS, skyline } from './chart-column.ts';
import { FRAME } from './chart-trend.ts';

/**
 * chart-column's three bars (same width, same heights) lifted off the axes and centred: the skyline closes along
 * its own floor at 20, so the tallest bar's top lands at 4.
 */
const FLOOR = 20;
const X0 = 12 - (COLUMN_TOPS.length * BAR.width) / 2;
const TOPS = COLUMN_TOPS.map((t) => t + FLOOR - FRAME.floor);

/** Column chart without axes: chart-column's bars standing on their own floor. No solid. */
export default defineIcon({
  id: 'chart-no-axes-column',
  tier: 'standard',
  tags: ['column chart', 'bar chart', 'bars', 'analytics', 'statistics', 'data'],
  category: 'data-charts',
  parts: (ctx) => ({
    bars: part(skyline(ctx, { x0: X0, floor: FLOOR, tops: TOPS, closed: true }), { origin: ctx.p(12, FLOOR) }),
  }),
  motion: { recipes: [pop(['bars'], 'reveal', 'rise')] },
});
