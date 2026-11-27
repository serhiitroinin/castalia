import { defineIcon, dot, part } from '@castalia/dsl';
import { axes } from './chart-trend.ts';

/**
 * Six points rising loosely across chart-trend's plot (UI units). Every pair sits at least 4.5 apart, two 16px
 * strokes, so no two dots touch at any size.
 */
const POINTS = [
  [9.5, 14.5],
  [12.5, 10],
  [15.5, 14],
  [16.5, 7],
  [20.5, 10],
  [20.5, 4.5],
] as const;

/** Scatter plot: the family frame holding a loose rising cloud of dots. No solid. */
export default defineIcon({
  id: 'chart-scatter',
  tier: 'standard',
  tags: ['scatter plot', 'scatter', 'points', 'correlation', 'analytics', 'data'],
  category: 'data-charts',
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    points: part(POINTS.map(([x, y]) => dot(ctx.p(x, y)))),
  }),
});
