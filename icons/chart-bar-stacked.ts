import { defineIcon, line, part } from '@castalia/dsl';
import { BAR, COLUMN_TOPS, columnBars } from './chart-column.ts';
import { axes, PLOT } from './chart-trend.ts';

/**
 * Where each of chart-column's bars splits into two stacked segments (UI units). Each segment keeps at least the
 * 16px minimum gap (4.5 between centrelines), and the splits sit at different heights so they don't read as a
 * gridline.
 */
const SPLITS = [15.5, 11, 16] as const;

/** Stacked column chart: chart-column's frame and bars, each bar split in two. No solid. */
export default defineIcon({
  id: 'chart-bar-stacked',
  tier: 'standard',
  tags: ['stacked bar chart', 'stacked', 'bar chart', 'comparison', 'analytics', 'data'],
  category: 'data-charts',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      axes: part([axes(ctx)]),
      bars: part(columnBars(ctx, COLUMN_TOPS)),
      stacks: part(
        SPLITS.map((y, i) => {
          const x = PLOT.left + i * BAR.width;
          return line(p(x, y), p(x + BAR.width, y));
        }),
      ),
    };
  },
});

