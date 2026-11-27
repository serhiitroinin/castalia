import { defineIcon, line, part } from '@castalia/dsl';
import { axes } from './chart-trend.ts';

/**
 * Three task bars stepping down and to the right across chart-trend's plot, each starting before the last one ends
 * (UI units: rows 4.5 apart, two 16px strokes).
 */
const TASKS = [
  [7.5, 12.5, 6],
  [10.5, 16.5, 10.5],
  [14.5, 20.5, 15],
] as const;

/** Gantt chart: the family frame with overlapping task bars on a staircase. No solid. */
export default defineIcon({
  id: 'chart-gantt',
  tier: 'standard',
  tags: ['gantt chart', 'timeline', 'roadmap', 'schedule', 'planning', 'project'],
  category: 'data-charts',
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    tasks: part(TASKS.map(([a, b, y]) => line(ctx.p(a, y), ctx.p(b, y)))),
  }),
});
