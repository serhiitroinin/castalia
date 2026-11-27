import { defineIcon, part, polygon } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { axes, FRAME, PLOT, TRACE } from './chart-trend.ts';

/**
 * chart-trend's trace closed down to the x axis: a vertical edge at each end of the trace and the axis as the floor.
 * Reach-2 squircles on every corner above the floor, the floor corners square onto the axis.
 */
export default defineIcon({
  id: 'chart-area',
  tier: 'standard',
  tags: ['area chart', 'graph', 'analytics', 'statistics', 'trend', 'data'],
  category: 'data-charts',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const first = TRACE[0]!;
    const last = TRACE[TRACE.length - 1]!;
    return {
      axes: part([axes(ctx)]),
      area: part(
        [
          polygon(
            [
              p(first[0], FRAME.floor),
              ...TRACE.map(([x, y]) => [...p(x, y), s(2)] as const),
              p(last[0], FRAME.floor),
            ],
            { fill: true },
          ),
        ],
        { origin: p((PLOT.left + PLOT.right) / 2, FRAME.floor) },
      ),
    };
  },
  motion: { recipes: [pop(['area'], 'reveal', 'rise')] },
});
