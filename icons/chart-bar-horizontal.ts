import { defineIcon, part } from '@castalia/dsl';
import { COLUMN_TOPS, skyline } from './chart-column.ts';
import { axes, FRAME, PLOT } from './chart-trend.ts';

/**
 * chart-column turned on its side: its bars reflected across the frame's diagonal, so the x axis maps onto the y
 * axis and the bars grow right from it. Same width, same lengths; the rows run medium, long, short from the bottom.
 */
const K = FRAME.x0 + FRAME.floor;
const transpose = ([x, y]: readonly [number, number]) => [K - y, K - x] as const;

/** Horizontal bar chart on the family frame. No solid. */
export default defineIcon({
  id: 'chart-bar-horizontal',
  tier: 'standard',
  tags: ['horizontal bar chart', 'bar chart', 'bars', 'ranking', 'analytics', 'data'],
  category: 'data-charts',
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    bars: part(skyline(ctx, { x0: PLOT.left, floor: FRAME.floor, tops: COLUMN_TOPS, map: transpose })),
  }),
});
