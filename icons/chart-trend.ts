import { defineIcon, part, polyline, type Ctx, type ElementOptions } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

type Pt = readonly [number, number];

/**
 * The chart family's frame (UI units, centrelines): an L of axes, the y axis up the left at x 3 from y 2 and the x
 * axis along the floor at y 20.5, pulled in from the live area's left and bottom edges (the L's mass sits there) and
 * meeting in a reach-3.5 squircle corner. Every axed chart (line, area, scatter, column, stacked, horizontal bars, gantt) draws on this frame.
 */
export const FRAME = { x0: 3, y0: 2, x1: 21.5, floor: 20.5, corner: 3.5 } as const;

/**
 * The plot inside the frame: data starts two strokes (at 16) right of the y axis and stops a half unit short of
 * the x axis's end. Bars stand on the x axis; lines and dots keep to `base` and above, a 16px stroke clear of the
 * floor, so every chart's data shares one floor and one ceiling.
 */
export const PLOT = { left: 7.5, right: 21, top: 4, base: 16 } as const;

/** The L of axes. */
export function axes({ p, s }: Ctx, options: ElementOptions = {}) {
  const { x0, y0, x1, floor, corner } = FRAME;
  return polyline([p(x0, y0), [...p(x0, floor), s(corner)], p(x1, floor)], options);
}

/** The line chart's trace: up, a dip, then a long climb to the ceiling. Corners at reach 2, soft like the wave icons. */
export const TRACE: readonly Pt[] = [
  [PLOT.left, PLOT.base],
  [11.5, 10],
  [15, 13],
  [PLOT.right, PLOT.top],
];

/** A polyline through `pts` (UI units) with reach-2 squircles at the inner vertices. */
export function softPolyline({ p, s }: Ctx, pts: readonly Pt[], options: ElementOptions = {}, reach = 2) {
  return polyline(
    pts.map(([x, y], i) => (i === 0 || i === pts.length - 1 ? p(x, y) : ([...p(x, y), s(reach)] as const))),
    options,
  );
}

/**
 * Line chart: the family frame with a soft trace that rises, dips and climbs. Solid: the concept ships a solid,
 * but the drawing is open strokes only, so the solid matches the outline.
 */
export default defineIcon({
  id: 'chart-trend',
  tier: 'standard',
  tags: ['line chart', 'graph', 'analytics', 'statistics', 'trend', 'data'],
  category: 'data-charts',
  solid: true,
  parts: (ctx) => ({
    axes: part([axes(ctx)]),
    trace: part([softPolyline(ctx, TRACE)]),
  }),
  motion: { recipes: [drawOn(['trace'])] },
});
