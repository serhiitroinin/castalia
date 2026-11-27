import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { softPolyline } from './chart-trend.ts';
import { heartOutline, is16 } from './heart-plus.ts';

/**
 * The trace (UI units): flat in from the left edge, a short rise, a dip and one tall spike, flat out to the
 * right edge. It runs right through the heart at its widest, so the heart's sides are cut back round it.
 */
const TRACE = [
  [2.25, 10.5],
  [8, 10.5],
  [10.25, 15.25],
  [13.25, 7.75],
  [15.25, 10.5],
  [21.75, 10.5],
] as const;
/** 16: the same beat, shallower and a little lower, so its peaks stay clear of the heavier heart. */
const TRACE16 = [
  [2.25, 11],
  [8, 11],
  [10.25, 15],
  [13.25, 8.75],
  [15.25, 11],
  [21.75, 11],
] as const;

/**
 * Heart-pulse: heart's outline (heart-plus's `heartOutline`, the hinted heart at 16) with a heartbeat trace
 * running across it edge to edge. The heart is cut back where the trace's flat runs cross its sides (camera's `clearOf`),
 * with half a stroke of ink gap (tighter than the badge gap, so the heart keeps its sides), so the trace reads as passing through. No highlight: the trace takes its place. No solid. Motion: the trace
 * draws itself on a loop, as activity.
 */
export default defineIcon({
  id: 'heart-pulse',
  tier: 'standard',
  tags: ['heartbeat', 'heart rate', 'pulse', 'cardio', 'vitals', 'health'],
  category: 'health',
  parts: (ctx: Ctx) => {
    const pts = is16(ctx) ? TRACE16 : TRACE;
    const trace: Element = softPolyline(ctx, pts, {}, 1.2);
    // Only the flat runs cut the heart: the spike stays inside it.
    const { p } = ctx;
    const at = (i: number) => {
      const [x, y] = pts[i]!;
      return p(x, y);
    };
    const flats = [line(at(0), at(1)), line(at(4), at(5))];
    return {
      heart: part(clearOf(ctx, [heartOutline(ctx)], flats, ctx.stroke / 2), { origin: p(12, 12) }),
      pulse: part([trace]),
    };
  },
  motion: { recipes: [drawOn(['pulse'], 'loop')] },
});
